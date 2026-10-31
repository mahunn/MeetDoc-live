import re

from llm.groq_client import ask_llama


def check_knowledge_relevance(
        user_question,
        retrieved_chunks
):
    """
    Checks whether retrieved medical knowledge is relevant
    to the user's question using direct matching + LLM.
    """

    if not retrieved_chunks:
        return "NOT_RELEVANT"

    question = user_question.lower().strip()

    # Extract important words from the question
    stop_words = {
        "i", "have", "has", "had", "a", "an", "the",
        "am", "is", "are", "my", "me", "with", "and",
        "do", "does", "did", "what", "why", "how",
        "can", "could", "should", "tell", "about"
    }

    question_words = set(
        word for word in re.findall(r"[a-zA-Z]+", question)
        if word not in stop_words
    )

    # Check direct matches in retrieved evidence
    direct_matches = []

    for chunk in retrieved_chunks[:5]:

        content = chunk.get(
            "content",
            ""
        ).lower()

        source = chunk["metadata"].get(
            "source",
            ""
        ).lower()

        matched_words = [
            word for word in question_words
            if len(word) > 2 and word in content
        ]

        if matched_words:
            direct_matches.append({
                "source": source,
                "matched_words": matched_words,
                "content": content
            })

    # If the user's actual words appear in medical evidence,
    # this is strong evidence of relevance.
    if direct_matches:

        # Ignore rare disease list-only matches
        only_rare_list = all(
            "rare diseases big list" in item["source"]
            for item in direct_matches
        )

        if not only_rare_list:

            return "RELEVANT"

    # Build context for LLM fallback
    context = ""

    for index, chunk in enumerate(retrieved_chunks[:5], start=1):

        source = chunk["metadata"].get(
            "source",
            "Unknown"
        )

        content = chunk.get(
            "content",
            ""
        )

        context += (
            f"\nEvidence {index}\n"
            f"Source: {source}\n"
            f"Content: {content[:1000]}\n"
        )

    if not context.strip():
        return "NOT_RELEVANT"

    prompt = f"""
You are a medical knowledge relevance classifier.

Determine whether the retrieved evidence is medically
relevant to the user's question.

Do not diagnose the user.

USER QUESTION:
{user_question}

RETRIEVED EVIDENCE:
{context}

Return RELEVANT if:

- The evidence directly discusses the disease or condition
  mentioned by the user.
- OR the evidence directly discusses the symptom mentioned
  by the user.
- OR the evidence discusses a medical condition that can
  directly explain or cause that symptom.

Return NOT_RELEVANT if:

- The evidence is about a completely unrelated condition.
- The evidence is about a different virus or disease.
- The user's disease name appears only in a list.
- The evidence only shares a vague or unrelated word.

Examples:

Question: I have chest pain
Evidence: Heart attack can cause chest pain.
Answer: RELEVANT

Question: I have chest pain
Evidence: Acid reflux can cause burning chest pain.
Answer: RELEVANT

Question: I have Malibu virus
Evidence: Information about Avian Influenza.
Answer: NOT_RELEVANT

Question: I have Arrhinia
Evidence: Arrhinia appears only in a rare disease list.
Answer: NOT_RELEVANT

Question: What are the symptoms of Arrhinia?
Evidence: Medical information explaining Arrhinia symptoms.
Answer: RELEVANT

Return ONLY:

RELEVANT

or

NOT_RELEVANT
"""

    response = ask_llama(
        prompt,
        temperature=0.0,
        max_tokens=10
    )

    if not response:
        return "NOT_RELEVANT"

    result = response.strip().upper()

    if "NOT_RELEVANT" in result:
        return "NOT_RELEVANT"

    if "RELEVANT" in result:
        return "RELEVANT"

    return "NOT_RELEVANT"