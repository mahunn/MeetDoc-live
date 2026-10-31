import re
import shutil
import os

from langchain_core.documents import Document
from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_chroma import Chroma


# PATHS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_DATA_PATH = os.path.join(BASE_DIR, "data", "Medical data")
if not os.path.exists(DEFAULT_DATA_PATH):
    DEFAULT_DATA_PATH = os.path.abspath(os.path.join(BASE_DIR, "..", "data", "Medical data"))

DATA_PATH = os.getenv("DATA_PATH", DEFAULT_DATA_PATH)
CHROMA_PATH = os.getenv("CHROMA_PATH", os.path.join(BASE_DIR, "chroma_db"))


# LOAD PDF FILES


def load_documents():

    loader = PyPDFDirectoryLoader(DATA_PATH)

    documents = loader.load()

    print(f"Loaded {len(documents)} PDF pages")

    return documents



# MEDICAL HEADINGS


HEADINGS = [

    "Overview",

    "Symptoms",
    "Signs",

    "Treatment",

    "Source"
]



# SPLIT DOCUMENTS


def split_documents(documents):

    splitter = RecursiveCharacterTextSplitter(

        chunk_size=700,
        chunk_overlap=150,

        separators=[
            "\n\n",
            "\n",
            ". ",
            "; ",
            ", ",
            " ",
            ""
        ]
    )

    chunks = []

    pattern = r"(?im)^(" + "|".join(re.escape(h) for h in HEADINGS) + r")\s*$"

    for document in documents:

        text = document.page_content.strip()

        matches = list(re.finditer(pattern, text))

        # ------------------------------------------
        # No headings -> normal chunking
        # ------------------------------------------

        if not matches:

            chunks.extend(splitter.split_documents([document]))
            continue

        # ------------------------------------------
        # Split by headings
        # ------------------------------------------

        for i, match in enumerate(matches):

            start = match.start()

            if i + 1 < len(matches):
                end = matches[i + 1].start()
            else:
                end = len(text)

            section = text[start:end].strip()

            section_doc = Document(
                page_content=section,
                metadata=document.metadata
            )

            chunks.extend(splitter.split_documents([section_doc]))

    print(f"Created {len(chunks)} text chunks")

    return chunks


# EMBEDDING MODEL


def get_embedding_model():

    return HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )


# CREATE VECTOR DATABASE


def create_vector_database(chunks):

    if os.path.exists(CHROMA_PATH):
        shutil.rmtree(CHROMA_PATH)

    embeddings = get_embedding_model()

    Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=CHROMA_PATH
    )

    print("Vector database created successfully!")



# MAIN


def main():

    documents = load_documents()

    chunks = split_documents(documents)

    create_vector_database(chunks)


if __name__ == "__main__":
    main()
