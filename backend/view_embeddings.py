from langchain_chroma import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

# PATH

CHROMA_PATH = "../chroma_db"

# LOAD EMBEDDING MODEL

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

# LOAD VECTOR DATABASE

db = Chroma(
    persist_directory=CHROMA_PATH,
    embedding_function=embeddings
)

# GET ALL STORED DATA

collection = db._collection

results = collection.get(
    include=["documents", "embeddings", "metadatas"]
)

print("=" * 80)
print("VECTOR DATABASE INFORMATION")
print("=" * 80)

print(f"\nTotal Chunks Stored: {len(results['documents'])}")

print("\n")

# DISPLAY FIRST 5 CHUNKS

num_to_show = min(5, len(results["documents"]))

for i in range(num_to_show):

    print("=" * 80)
    print(f"CHUNK {i + 1}")
    print("=" * 80)

    print("\nDocument Text:\n")
    print(results["documents"][i])

    embedding = results["embeddings"][i]

    print("\nEmbedding Dimension:")
    print(len(embedding))

    print("\nFirst 20 Embedding Values:")

    for value in embedding[:20]:
        print(f"{value:.6f}")

    print("\nMetadata:")
    print(results["metadatas"][i])

    print("\n")