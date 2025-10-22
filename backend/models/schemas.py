from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class DocumentUpload(BaseModel):
    filename: str
    file_path: str
    status: str = "uploaded"
    chunk_count: int = 0

class DocumentResponse(BaseModel):
    id: int
    filename: str
    file_path: str
    upload_date: datetime
    status: str
    chunk_count: int

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    sources: Optional[List[Dict[str, Any]]] = None
    timestamp: Optional[datetime] = None

class ChatRequest(BaseModel):
    message: str
    session_id: str
    top_k: int = 5

class ChatResponse(BaseModel):
    message: str
    sources: List[Dict[str, Any]]
    session_id: str

class SourceInfo(BaseModel):
    source: str
    distance: float
    snippet: str

class ProcessingStatus(BaseModel):
    status: str
    message: str
    documents_processed: int
    chunks_created: int
