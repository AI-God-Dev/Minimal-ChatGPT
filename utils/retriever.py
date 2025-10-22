import os
from typing import List, Tuple

import chromadb
from chromadb.config import Settings


class ChromaRetriever:
	"""Thin wrapper around ChromaDB for persistent similarity search."""

	def __init__(
		self,
		persist_dir: str = "data/processed/chroma",
		collection_name: str = "pdf_chunks",
	):
		self.persist_dir = persist_dir
		os.makedirs(self.persist_dir, exist_ok=True)
		self.client = chromadb.PersistentClient(path=self.persist_dir, settings=Settings(anonymized_telemetry=False))
		self.collection = self.client.get_or_create_collection(name=collection_name, metadata={"hnsw:space": "cosine"})

	def add_texts(self, documents: List[str], embeddings: List[List[float]], metadatas: List[dict]) -> None:
		ids = [f"doc-{i}-{len(d)}" for i, d in enumerate(documents)]
		self.collection.add(ids=ids, documents=documents, embeddings=embeddings, metadatas=metadatas)

	def query(self, query_text: str, query_embedding: List[float], top_k: int = 5) -> List[Tuple[str, dict, float]]:
		res = self.collection.query(query_embeddings=[query_embedding], n_results=top_k, include=["metadatas", "documents", "distances"])
		docs = res.get("documents", [[]])[0]
		metas = res.get("metadatas", [[]])[0]
		dists = res.get("distances", [[]])[0]
		return list(zip(docs, metas, dists))


