from typing import List, Dict, Any
import json

from utils.embedder import EmbeddingsGenerator
from utils.retriever import ChromaRetriever
from utils.llm import LLMClient
from models.database import get_or_create_session, save_message, get_chat_history

class ChatService:
    def __init__(self):
        self.embedder = EmbeddingsGenerator()
        self.retriever = ChromaRetriever()
        self.llm = LLMClient()
    
    async def process_message(self, message: str, session_id: str, top_k: int = 5) -> Dict[str, Any]:
        """Process a chat message and return response"""
        try:
            # Ensure session exists
            get_or_create_session(session_id)
            
            # Save user message
            save_message(session_id, "user", message)
            
            # Generate query embedding
            query_embedding = self.embedder.embed_texts([message])[0]
            
            # Retrieve relevant chunks
            results = self.retriever.query(message, query_embedding, top_k=top_k)
            
            if not results:
                response = "I don't have any relevant information to answer your question. Please upload some PDFs first."
                sources = []
            else:
                # Prepare context and sources
                context_chunks = [doc for doc, _meta, _dist in results]
                sources = [
                    {
                        "source": meta.get("source", "Unknown"),
                        "distance": float(dist),
                        "snippet": doc[:400] + ("..." if len(doc) > 400 else "")
                    }
                    for doc, meta, dist in results
                ]
                
                # Generate response using LLM
                response = self.llm.answer(message, context_chunks)
            
            # Save assistant response
            save_message(session_id, "assistant", response, json.dumps(sources))
            
            return {
                "message": response,
                "sources": sources,
                "session_id": session_id
            }
            
        except Exception as e:
            error_response = f"I encountered an error: {str(e)}"
            save_message(session_id, "assistant", error_response)
            return {
                "message": error_response,
                "sources": [],
                "session_id": session_id
            }
    
    def get_chat_history(self, session_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get chat history for a session"""
        get_or_create_session(session_id)
        history = get_chat_history(session_id, limit)
        
        # Parse sources JSON for each message
        for message in history:
            if message.get("sources"):
                try:
                    message["sources"] = json.loads(message["sources"])
                except json.JSONDecodeError:
                    message["sources"] = []
            else:
                message["sources"] = []
        
        return history
    
    def clear_chat_history(self, session_id: str) -> Dict[str, str]:
        """Clear chat history for a session"""
        try:
            with get_db_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("DELETE FROM messages WHERE session_id = ?", (session_id,))
                conn.commit()
            return {"status": "success", "message": "Chat history cleared"}
        except Exception as e:
            return {"status": "error", "message": f"Error clearing chat: {str(e)}"}
