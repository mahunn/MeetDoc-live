from retrieval.chroma_search import search_chroma
from llm.knowledge_relevance import check_knowledge_relevance


test_questions = [

    "I have chest pain",

    "I have Malibu virus",

    "I have Arrhinia"

]


for question in test_questions:

    print("\n" + "=" * 80)

    print("USER QUESTION:")

    print(question)


    # Retrieve medical information
    results = search_chroma(
        question,
        top_k=5
    )


    print("\n" + "-" * 80)

    print("RETRIEVED EVIDENCE:")

    for i, chunk in enumerate(results):

        source = chunk["metadata"].get(
            "source",
            "Unknown"
        )

        print(f"\nResult {i + 1}")

        print("Source:")

        print(source)

        print("\nContent:")

        print(chunk["content"][:700])


    # LLM relevance check
    relevance = check_knowledge_relevance(
        user_question=question,
        retrieved_chunks=results
    )


    print("\n" + "-" * 80)

    print("KNOWLEDGE RELEVANCE:")

    if relevance:

        print("RELEVANT")

    else:

        print("NOT_RELEVANT")