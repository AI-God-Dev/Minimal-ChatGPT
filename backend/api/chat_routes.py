from fastapi import APIRouter, HTTPException
from typing import List
import uuid

from services.chat_service import ChatService
from models.schemas import ChatRequest, ChatResponse, ChatMessage

router = APIRouter()
chat_service = ChatService()

@router.post("/message", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    """Send a message and get AI response"""
    try:
        result = await chat_service.process_message(
            request.message, 
            request.session_id, 
            request.top_k
        )
        return ChatResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing message: {str(e)}")

@router.get("/history/{session_id}", response_model=List[ChatMessage])
async def get_chat_history(session_id: str, limit: int = 50):
    """Get chat history for a session"""
    try:
        history = chat_service.get_chat_history(session_id, limit)
        return [ChatMessage(**msg) for msg in history]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving chat history: {str(e)}")

@router.delete("/history/{session_id}")
async def clear_chat_history(session_id: str):
    """Clear chat history for a session"""
    try:
        result = chat_service.clear_chat_history(session_id)
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["message"])
        return {"message": result["message"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing chat history: {str(e)}")

@router.post("/session")
async def create_session():
    """Create a new chat session"""
    session_id = str(uuid.uuid4())
    return {"session_id": session_id}
