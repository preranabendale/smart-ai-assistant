# 🤖 Smart AI Assistant with PDF Chatbot

An AI-powered chatbot that allows users to interact with an AI assistant, upload PDF documents, and ask questions based on their uploaded content using Large Language Models (LLM) and Retrieval-Augmented Generation (RAG).

## 🚀 Features

- AI-powered chat using Google Gemini.
- Upload and process PDF documents.
- Ask questions based on uploaded PDF content.
- Retrieval-Augmented Generation (RAG).
- Text embeddings using Sentence Transformers.
- Vector storage using ChromaDB.
- Chat history management.
- Responsive user interface.
- Dark and Light theme support.

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Python
- FastAPI
- REST API

### AI & Machine Learning
- Google Gemini API
- Large Language Models (LLM)
- Retrieval-Augmented Generation (RAG)
- Sentence Transformers
- Embeddings

### Database & Tools
- ChromaDB
- Git
- GitHub
- VS Code

## 📂 Project Structure

```text
smart-ai-assistant/
│
├── frontend/
│   └── src/
│
├── backend/
│   └── python-ai/
│
├── uploads/
│   └── .gitkeep
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/preranabendale/smart-ai-assistant.git
```

### 2. Frontend Setup

```bash
cd smart-ai-assistant/frontend
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd smart-ai-assistant/backend/python-ai
pip install -r requirements.txt
py -m uvicorn main:app --reload
```

### 4. Environment Variables

Create a `.env` file inside `backend/python-ai` and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Never upload your actual API key to GitHub.

## 🧠 How It Works

1. User uploads a PDF document.
2. The backend extracts text from the PDF.
3. Text is divided into smaller chunks.
4. Sentence Transformers generate embeddings.
5. Embeddings are stored in ChromaDB.
6. When the user asks a question, relevant information is retrieved.
7. Gemini generates an answer using the retrieved context.

## 🎯 Project Goal

The goal of this project is to build an intelligent AI assistant that combines conversational AI with document-based question answering using LLM and RAG technologies.

## 👩‍💻 Developer

**Prerana Bendale**

- GitHub: https://github.com/preranabendale

