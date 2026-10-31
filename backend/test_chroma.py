from retrieval.chroma_search import search_chroma


results = search_chroma(
"Who won the FIFA World Cup?"
)


for result in results:

    print("----------------")
    print("Distance:", result["distance"])
    print("Source:", result["metadata"])
    print(result["content"][:200])