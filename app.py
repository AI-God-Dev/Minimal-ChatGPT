import os
from pathlib import Path
from typing import List

import streamlit as st

from utils.pdf_loader import extract_text_from_pdf, chunk_text
from utils.embedder import EmbeddingsGenerator
from utils.retriever import ChromaRetriever
from utils.llm import LLMClient


BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"
UPLOADS_DIR = DATA_DIR / "uploads"
PROCESSED_DIR = DATA_DIR / "processed"
CHROMA_DIR = PROCESSED_DIR / "chroma"

for d in [UPLOADS_DIR, CHROMA_DIR]:
	d.mkdir(parents=True, exist_ok=True)


st.set_page_config(page_title="Mini ChatGPT PDF", page_icon="📄", layout="wide")

# Minimal custom styling for a cleaner chat look
st.markdown(
	"""
	<style>
		.main .block-container {padding-top: 2rem; padding-bottom: 2rem;}
		div.stChatMessage {border-radius: 12px;}
		div.stChatMessage[data-testid="stChatMessageUser"] {background: #eef3ff;}
		div.stChatMessage[data-testid="stChatMessageAssistant"] {background: #f7f7f7;}
		div[data-testid=\"stSidebar\"] .stButton>button {width: 100%;}
	</style>
	""",
	unsafe_allow_html=True,
)

st.title("📄 Mini ChatGPT over PDF(s)")


@st.cache_resource(show_spinner=False)
def get_embedder() -> EmbeddingsGenerator:
	provider = st.secrets.get("EMBEDDINGS_PROVIDER", os.getenv("EMBEDDINGS_PROVIDER", "openai"))
	model = st.secrets.get("OPENAI_EMBEDDING_MODEL", os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small"))
	return EmbeddingsGenerator(provider=provider, openai_model=model)


@st.cache_resource(show_spinner=False)
def get_retriever() -> ChromaRetriever:
	return ChromaRetriever(persist_dir=str(CHROMA_DIR))


@st.cache_resource(show_spinner=False)
def get_llm() -> LLMClient:
	chat_model = st.secrets.get("OPENAI_CHAT_MODEL", os.getenv("OPENAI_CHAT_MODEL", "gpt-3.5-turbo"))
	return LLMClient(model=chat_model)


with st.sidebar:
	st.header("Upload PDFs")
	uploaded_files = st.file_uploader("Choose PDF(s)", type=["pdf"], accept_multiple_files=True)
	chunk_size = st.slider("Chunk size (chars)", 500, 4000, 1800, step=100)
	overlap = st.slider("Chunk overlap (chars)", 0, 1000, 200, step=50)
	col_a, col_b = st.columns(2)
	with col_a:
		process_clicked = st.button("Process PDFs")
	with col_b:
		reset_chat_clicked = st.button("Reset Chat")

	with st.expander("Data & Files"):
		st.caption("Indexed store: `data/processed/chroma`")
		if st.button("Clear Index", key="clear_index"):
			try:
				retriever = get_retriever()
				retriever.client.delete_collection(retriever.collection.name)
				st.success("Cleared vector index. Re-process PDFs to rebuild.")
			except Exception as e:
				st.error(f"Failed to clear index: {e}")
		st.caption("Uploaded files:")
		files = sorted([p.name for p in UPLOADS_DIR.glob("*.pdf")])
		if files:
			st.write("\n".join([f"- {f}" for f in files]))
		else:
			st.write("(none)")

	if process_clicked and uploaded_files:
		texts: List[str] = []
		metas: List[dict] = []
		for uf in uploaded_files:
			pdf_path = UPLOADS_DIR / uf.name
			with open(pdf_path, "wb") as f:
				f.write(uf.getbuffer())
			text = extract_text_from_pdf(str(pdf_path))
			chunks = chunk_text(text, max_chars=chunk_size, overlap_chars=overlap)
			texts.extend(chunks)
			metas.extend([{"source": uf.name}] * len(chunks))

		with st.spinner("Embedding and indexing..."):
			embedder = get_embedder()
			vectors = embedder.embed_texts(texts)
			retriever = get_retriever()
			retriever.add_texts(texts, vectors, metas)
		st.success(f"Indexed {len(texts)} chunks from {len(uploaded_files)} file(s).")

	if reset_chat_clicked:
		st.session_state.pop("messages", None)


top_k = st.slider("Top k", 1, 10, 5, key="top_k_slider")

if "messages" not in st.session_state:
	st.session_state.messages = []

for msg in st.session_state.messages:
	with st.chat_message(msg["role"]):
		st.markdown(msg["content"])
		if msg.get("sources"):
			with st.expander("Sources"):
				for i, s in enumerate(msg["sources"], 1):
					st.markdown(f"- {i}. {s['source']} (distance={s['distance']:.4f})")
					st.caption(s["snippet"]) 

if prompt := st.chat_input("Ask a question about your PDFs..."):
	st.session_state.messages.append({"role": "user", "content": prompt})
	with st.chat_message("user"):
		st.markdown(prompt)

	with st.chat_message("assistant"):
		with st.spinner("Retrieving and answering..."):
			embedder = get_embedder()
			query_vec = embedder.embed_texts([prompt])[0]
			retriever = get_retriever()
			results = retriever.query(prompt, query_vec, top_k=top_k)
			context_chunks = [doc for doc, _meta, _dist in results]
			sources_meta = [
				{
					"source": meta.get("source", ""),
					"distance": float(dist),
					"snippet": (doc[:400] + ("..." if len(doc) > 400 else "")),
				}
				for (doc, meta, dist) in results
			]
			llm = get_llm()
			answer = llm.answer(prompt, context_chunks)
			st.markdown(answer)
			if sources_meta:
				with st.expander("Sources"):
					for i, s in enumerate(sources_meta, 1):
						st.markdown(f"- {i}. {s['source']} (distance={s['distance']:.4f})")
						st.caption(s["snippet"]) 
			st.session_state.messages.append({"role": "assistant", "content": answer, "sources": sources_meta})


