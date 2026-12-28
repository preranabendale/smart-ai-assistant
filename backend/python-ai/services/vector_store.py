import chromadb
import os
import uuid

# Database folder location
DB_PATH = os.path.join(
    os.path.dirname(__file__),
    "../chroma_db"
)

# Create persistent ChromaDB client
client = chromadb.PersistentClient(path=DB_PATH)

# Create collection
collection = client.get_or_create_collection(
    name="pdf_documents"
)


def store_chunks(chunks, embeddings, filename):

    ids = [
        str(uuid.uuid4())
        for _ in chunks
    ]

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings.tolist(),
        metadatas=[
            {
                "filename": filename,
                "chunk_index": i
            }
            for i in range(len(chunks))
        ]
    )

    return len(chunks)