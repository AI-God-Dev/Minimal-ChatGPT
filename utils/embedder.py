import os
from typing import Iterable, List, Optional

import numpy as np
from dotenv import load_dotenv


class EmbeddingsGenerator:
	"""Generate vector embeddings using OpenAI or sentence-transformers fallback."""

	def __init__(
		self,
		provider: str = "openai",
		openai_model: str = "text-embedding-3-small",
		sentence_model: str = "all-MiniLM-L6-v2",
	):
		load_dotenv()
		self.provider = provider
		self.openai_model = openai_model
		self.sentence_model_name = sentence_model
		self._openai_client = None
		self._sentence_model = None

	def _ensure_openai(self) -> None:
		if self._openai_client is not None:
			return
		from openai import OpenAI
		api_key = os.getenv("OPENAI_API_KEY")
		if not api_key:
			raise RuntimeError("OPENAI_API_KEY not set")
		self._openai_client = OpenAI(api_key=api_key)

	def _ensure_sentence(self) -> None:
		if self._sentence_model is not None:
			return
		from sentence_transformers import SentenceTransformer
		self._sentence_model = SentenceTransformer(self.sentence_model_name)

	def embed_texts(self, texts: Iterable[str]) -> List[List[float]]:
		texts_list = [t if t is not None else "" for t in texts]
		if not texts_list:
			return []

		if self.provider == "openai":
			self._ensure_openai()
			resp = self._openai_client.embeddings.create(
				model=self.openai_model,
				input=texts_list,
			)
			return [d.embedding for d in resp.data]

		if self.provider == "sentence":
			self._ensure_sentence()
			emb = self._sentence_model.encode(texts_list, convert_to_numpy=True, normalize_embeddings=True)
			return emb.astype(np.float32).tolist()

		raise ValueError(f"Unknown provider: {self.provider}")


