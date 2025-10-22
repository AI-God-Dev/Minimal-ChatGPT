import os
import uuid
from pathlib import Path
from typing import List, Dict, Any
import asyncio
from concurrent.futures import ThreadPoolExecutor

from utils.pdf_loader import extract_text_from_pdf, chunk_text
from utils.embedder import EmbeddingsGenerator
from utils.retriever import ChromaRetriever
from models.database import get_db_connection

class PDFService:
    def __init__(self):
        self.uploads_dir = Path("data/uploads")
        self.uploads_dir.mkdir(parents=True, exist_ok=True)
        self.embedder = EmbeddingsGenerator()
        self.retriever = ChromaRetriever()
        self.executor = ThreadPoolExecutor(max_workers=4)
    
    async def process_pdf(self, file: bytes, filename: str, chunk_size: int = 1800, overlap: int = 200) -> Dict[str, Any]:
        """Process uploaded PDF file"""
        try:
            # Save file
            file_path = self.uploads_dir / filename
            with open(file_path, "wb") as f:
                f.write(file)
            
            # Extract text in thread pool
            loop = asyncio.get_event_loop()
            text = await loop.run_in_executor(
                self.executor, 
                extract_text_from_pdf, 
                str(file_path)
            )
            
            if not text.strip():
                return {
                    "status": "error",
                    "message": "No text found in PDF",
                    "chunks_created": 0
                }
            
            # Chunk text
            chunks = chunk_text(text, max_chars=chunk_size, overlap_chars=overlap)
            
            # Generate embeddings
            embeddings = self.embedder.embed_texts(chunks)
            
            # Prepare metadata
            metadatas = [{"source": filename, "chunk_id": i} for i in range(len(chunks))]
            
            # Store in vector database
            self.retriever.add_texts(chunks, embeddings, metadatas)
            
            # Save to database
            with get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "INSERT INTO documents (filename, file_path, status, chunk_count) VALUES (?, ?, ?, ?)",
                    (filename, str(file_path), "processed", len(chunks))
                )
                conn.commit()
            
            return {
                "status": "success",
                "message": f"Processed {filename} successfully",
                "chunks_created": len(chunks),
                "filename": filename
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": f"Error processing PDF: {str(e)}",
                "chunks_created": 0
            }
    
    async def process_multiple_pdfs(self, files: List[bytes], filenames: List[str], chunk_size: int = 1800, overlap: int = 200) -> Dict[str, Any]:
        """Process multiple PDF files concurrently"""
        tasks = [
            self.process_pdf(file, filename, chunk_size, overlap)
            for file, filename in zip(files, filenames)
        ]
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        successful = 0
        total_chunks = 0
        errors = []
        
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                errors.append(f"Error processing {filenames[i]}: {str(result)}")
            elif result["status"] == "success":
                successful += 1
                total_chunks += result["chunks_created"]
            else:
                errors.append(f"Error processing {filenames[i]}: {result['message']}")
        
        return {
            "status": "completed",
            "message": f"Processed {successful}/{len(files)} files successfully",
            "documents_processed": successful,
            "chunks_created": total_chunks,
            "errors": errors
        }
    
    def get_documents(self) -> List[Dict[str, Any]]:
        """Get list of processed documents"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM documents ORDER BY upload_date DESC")
            return [dict(row) for row in cursor.fetchall()]
    
    def clear_index(self) -> Dict[str, str]:
        """Clear the vector index"""
        try:
            self.retriever.client.delete_collection(self.retriever.collection.name)
            return {"status": "success", "message": "Index cleared successfully"}
        except Exception as e:
            return {"status": "error", "message": f"Error clearing index: {str(e)}"}
