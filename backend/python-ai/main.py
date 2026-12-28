
import os

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.gemini_service import (
    generate_response,
    generate_pdf_answer
)

from services.pdf_service import process_pdf
from services.embedding_service import generate_embeddings
from services.vector_store import store_chunks
from services.search_service import search_relevant_chunks


app = FastAPI()


# React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Upload folder path
UPLOAD_FOLDER = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../uploads")
)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# Request Models
class ChatRequest(BaseModel):
    message: str


class PDFQuestionRequest(BaseModel):
    question: str
    filename: str


# Home API
@app.get("/")
def home():
    return {
        "message": "Smart AI Assistant is running!"
    }


# Normal AI Chat API
@app.post("/chat")
def chat(request: ChatRequest):

    answer = generate_response(request.message)

    return {
        "question": request.message,
        "answer": answer
    }


# PDF Upload API
@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    file_path = os.path.join(
        UPLOAD_FOLDER,
        file.filename
    )

    content = await file.read()

    with open(file_path, "wb") as pdf_file:
        pdf_file.write(content)

    # Step 1: Extract PDF text and create chunks
    chunks = process_pdf(file_path)

    if not chunks:
        raise HTTPException(
            status_code=400,
            detail="No readable text found in PDF"
        )

    # Step 2: Generate embeddings
    embeddings = generate_embeddings(chunks)

    # Step 3: Store chunks in ChromaDB
    total_stored = store_chunks(
        chunks,
        embeddings,
        file.filename
    )

    return {
        "message": "PDF successfully stored in ChromaDB!",
        "filename": file.filename,
        "total_chunks": len(chunks),
        "total_embeddings": len(embeddings),
        "total_stored": total_stored,
        "vector_dimensions": embeddings.shape[1]
    }


# PDF Question Answer API (RAG)
@app.post("/ask-pdf")
def ask_pdf(request: PDFQuestionRequest):

    question = request.question.strip()
    filename = request.filename.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question"
        )

    if not filename:
        raise HTTPException(
            status_code=400,
            detail="Please provide a PDF filename"
        )

    # Step 1: Search only selected PDF
    relevant_chunks = search_relevant_chunks(
        question,
        filename
    )

    if not relevant_chunks:
        return {
            "question": question,
            "filename": filename,
            "answer": "No relevant information found in this PDF.",
            "sources": []
        }

    # Step 2: Combine relevant chunks
    context = "\n\n".join(relevant_chunks)

    # Step 3: Generate answer using Gemini
    answer = generate_pdf_answer(
        question,
        context
    )

    return {
        "question": question,
        "filename": filename,
        "answer": answer,
        "sources": relevant_chunks
    }
