import os
from typing import List

from dotenv import load_dotenv


SYSTEM_PROMPT = (
	"You are a helpful assistant that answers based on the given context. "
	"Only answer using the context. If not found, say 'I don't know.'"
)


class LLMClient:
	"""Wrapper around OpenAI Chat Completions for grounded QA."""

	def __init__(self, model: str = "gpt-3.5-turbo"):
		load_dotenv()
		from openai import OpenAI
		api_key = os.getenv("OPENAI_API_KEY")
		if not api_key:
			raise RuntimeError("OPENAI_API_KEY not set")
		self.client = OpenAI(api_key=api_key)
		self.model = model

	def answer(self, question: str, context_chunks: List[str], max_tokens: int = 400) -> str:
		context = "\n\n".join(context_chunks)
		messages = [
			{"role": "system", "content": SYSTEM_PROMPT},
			{"role": "user", "content": f"Context:\n{context}\n\nQuestion:\n{question}"},
		]
		resp = self.client.chat.completions.create(model=self.model, messages=messages, temperature=0.0, max_tokens=max_tokens)
		return resp.choices[0].message.content.strip()


