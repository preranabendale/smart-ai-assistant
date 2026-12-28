
from services.embedding_service import generate_embeddings
from services.vector_store import collection


def search_relevant_chunks(question, filename, n_results=3):

    total_documents = collection.count()

    if total_documents == 0:
        return []

    question_embedding = generate_embeddings([question])[0]

    results = collection.query(
        query_embeddings=[question_embedding.tolist()],
        n_results=min(n_results, total_documents),
        where={"filename": filename}
    )

    documents = results.get("documents", [[]])

    if not documents or not documents[0]:
        return []

    return documents[0]
