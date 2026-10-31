from langchain_chroma import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings


# PATH

CHROMA_PATH = "../chroma_db"


# LOAD EMBEDDING MODEL

def get_embedding_model():

    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )

    return embeddings


# LOAD VECTOR DATABASE

def load_vector_database():

    embeddings = get_embedding_model()

    vector_database = Chroma(
        persist_directory=CHROMA_PATH,
        embedding_function=embeddings
    )

    return vector_database


# SEARCH DATABASE

def search_database(vector_database, question):

    results = vector_database.similarity_search_with_score(
        question,
        k=5
    )

    return results


# DISPLAY RESULTS

def display_results(results):

    print("\n")
    print("=" * 80)
    print("SEARCH RESULTS")
    print("=" * 80)

    for i, (document, score) in enumerate(results, start=1):

        print("\n")
        print("-" * 80)
        print(f"Result {i}")
        print("-" * 80)

        print(f"\nSimilarity Score : {score:.4f}")

        print(f"\nSource File :")
        print(document.metadata.get("source"))

        print(f"\nPage :")
        print(document.metadata.get("page_label"))

        print("\nRetrieved Text:\n")
        print(document.page_content)


# MAIN

def main():

    vector_database = load_vector_database()

    while True:

        print("\n")
        question = input("Ask a medical question (type 'exit' to quit): ")

        if question.lower() == "exit":
            break

        results = search_database(vector_database, question)

        display_results(results)


if __name__ == "__main__":
    main()
'''
0.10 excellent

0.20 very good

0.30 acceptable

0.45 weak

0.60 unrelated
'''