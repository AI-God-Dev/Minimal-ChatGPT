from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import uvicorn
import os
from pathlib import Path

from api.pdf_routes import router as pdf_router
from api.chat_routes import router as chat_router
from models.database import init_db

app = FastAPI(
    title="Mini ChatGPT PDF API",
    description="Professional PDF chatbot with vector search",
    version="1.0.0"
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(pdf_router, prefix="/api/pdf", tags=["pdf"])
app.include_router(chat_router, prefix="/api/chat", tags=["chat"])

# Serve static files for production
if os.path.exists("frontend/build"):
    app.mount("/static", StaticFiles(directory="frontend/build/static"), name="static")
    
    @app.get("/", response_class=HTMLResponse)
    async def serve_frontend():
        with open("frontend/build/index.html", "r") as f:
            return HTMLResponse(content=f.read())

@app.on_event("startup")
async def startup_event():
    """Initialize database and services on startup"""
    init_db()

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "Mini ChatGPT PDF API is running"}

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
