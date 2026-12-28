from pypdf import PdfReader
from services.chunk_service import split_text_into_chunks


def extract_text_from_pdf(file_path):

    reader = PdfReader(file_path)

    extracted_text = ""

    for page in reader.pages:

        text = page.extract_text()

        if text:
            extracted_text += text + "\n"

    return extracted_text


def process_pdf(file_path):

    # Step 1: Extract text
    text = extract_text_from_pdf(file_path)

    # Step 2: Split text into chunks
    chunks = split_text_into_chunks(text)

    return chunks