
from google import genai
from config import GEMINI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY)


# Normal Chat Response
def generate_response(user_message):

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=user_message
    )

    return response.text


# PDF Based AI Response (RAG)
def generate_pdf_answer(question, context):

    prompt = f"""
    You are a helpful AI assistant.

    Answer the user's question using the PDF information
    provided below.

    PDF CONTEXT:
    {context}

    USER QUESTION:
    {question}

    Instructions:
    1. Answer using the PDF context.
    2. Do not make up information.
    3. If the answer is not available in the PDF,
       clearly say that the information was not found in the PDF.
    4. Explain in simple and clear language.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    return response.text
