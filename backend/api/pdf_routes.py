from fastapi import APIRouter, HTTPException, UploadFile, File, Form, BackgroundTasks
from typing import List
import uuid

from services.pdf_service import PDFService
from models.schemas import DocumentResponse, ProcessingStatus

router = APIRouter()
pdf_service = PDFService()

@router.post("/upload", response_model=ProcessingStatus)
async def upload_pdf(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    chunk_size: int = Form(1800),
    overlap: int = Form(200)
):
    """Upload and process a single PDF file"""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    try:
        file_content = await file.read()
        result = await pdf_service.process_pdf(file_content, file.filename, chunk_size, overlap)
        
        return ProcessingStatus(
            status=result["status"],
            message=result["message"],
            documents_processed=1 if result["status"] == "success" else 0,
            chunks_created=result["chunks_created"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")

@router.post("/upload-multiple", response_model=ProcessingStatus)
async def upload_multiple_pdfs(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    chunk_size: int = Form(1800),
    overlap: int = Form(200)
):
    """Upload and process multiple PDF files"""
    pdf_files = [f for f in files if f.filename.endswith('.pdf')]
    
    if not pdf_files:
        raise HTTPException(status_code=400, detail="No PDF files provided")
    
    try:
        file_contents = []
        filenames = []
        
        for file in pdf_files:
            content = await file.read()
            file_contents.append(content)
            filenames.append(file.filename)
        
        result = await pdf_service.process_multiple_pdfs(file_contents, filenames, chunk_size, overlap)
        
        return ProcessingStatus(
            status=result["status"],
            message=result["message"],
            documents_processed=result["documents_processed"],
            chunks_created=result["chunks_created"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing PDFs: {str(e)}")

@router.get("/documents", response_model=List[DocumentResponse])
async def get_documents():
    """Get list of processed documents"""
    try:
        documents = pdf_service.get_documents()
        return [DocumentResponse(**doc) for doc in documents]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving documents: {str(e)}")

@router.delete("/clear-index")
async def clear_index():
    """Clear the vector index"""
    try:
        result = pdf_service.clear_index()
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["message"])
        return {"message": result["message"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing index: {str(e)}")
