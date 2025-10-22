import os
from typing import List

import fitz  # PyMuPDF


def extract_text_from_pdf(pdf_path: str) -> str:
	"""Extract text from a PDF using PyMuPDF.

	Args:
		pdf_path: Path to the PDF file.

	Returns:
		All extracted text as a single string.
	"""
	if not os.path.isfile(pdf_path):
		raise FileNotFoundError(f"PDF not found: {pdf_path}")

	doc = fitz.open(pdf_path)
	try:
		texts: List[str] = []
		for page in doc:
			# Extract text with layout preservation
			texts.append(page.get_text("text"))
		return "\n".join(texts)
	finally:
		doc.close()


def chunk_text(
	text: str,
	max_chars: int = 2000,
	overlap_chars: int = 200,
) -> List[str]:
	"""Split text into overlapping chunks by characters.

	This approach is simple and model-agnostic. For token-aware chunking, integrate
	`tiktoken` later.

	Args:
		text: Full text to split.
		max_chars: Desired chunk size in characters.
		overlap_chars: Overlap between consecutive chunks to preserve context.

	Returns:
		List of text chunks.
	"""
	text = text.strip()
	if not text:
		return []
	if overlap_chars >= max_chars:
		raise ValueError("overlap_chars must be less than max_chars")

	chunks: List[str] = []
	start = 0
	end = len(text)
	while start < end:
		chunk_end = min(start + max_chars, end)
		chunk = text[start:chunk_end]
		chunks.append(chunk)
		if chunk_end == end:
			break
		start = chunk_end - overlap_chars

	return chunks


