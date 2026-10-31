import os
from pypdf import PdfReader
from llm.groq_client import ask_llama


def get_pdf_source(pdf_path):
    if not pdf_path:
        return ""

    resolved_path = pdf_path
    if not os.path.exists(resolved_path):
        # Fallback to local data/Medical data directory
        filename = os.path.basename(pdf_path)
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        candidate = os.path.join(base_dir, "data", "Medical data", filename)
        if os.path.exists(candidate):
            resolved_path = candidate
        else:
            return ""

    try:
        reader = PdfReader(resolved_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""

        marker = "Source"
        index = text.lower().rfind(marker.lower())
        if index == -1:
            return ""

        source = text[index + len(marker):].strip()
        return source
    except Exception as e:
        print(f"Warning: Could not extract PDF source citation from {resolved_path}: {e}")
        return ""


def generate_medical_answer(
    user_question,
    disease,
    retrieved_chunks
):

    # Keep only chunks belonging to the winning disease/PDF
    disease_chunks = []

    for chunk in retrieved_chunks:

        source = chunk["metadata"].get(
            "source",
            ""
        )

        if disease.lower() in source.lower():

            disease_chunks.append(chunk)


    # Get citation directly from winning PDF

    citation = ""

    if disease_chunks:

        pdf_path = disease_chunks[0]["metadata"].get(
            "source",
            ""
        )

        if pdf_path:
            citation = get_pdf_source(pdf_path)


    # Build context for Llama

    context = ""

    for index, chunk in enumerate(
        disease_chunks,
        start=1
    ):

        context += (
            f"\nEvidence {index}:\n"
            f"{chunk.get('content', '')}\n"
        )


    if not context.strip():

        return (
            "I could not find enough reliable information "
            "in the medical knowledge base to answer your question."
        )


    prompt = f"""
You are a medical information assistant.

You must answer the user's question using ONLY the
medical evidence provided below.

You are NOT diagnosing the user.

The retrieval system identified the following condition
as the best matching medical topic:

{disease}

However, do not state that the user definitely has this
condition. Explain the information carefully and avoid
making a definitive diagnosis.

USER QUESTION:
{user_question}

MEDICAL EVIDENCE:
{context}

INSTRUCTIONS:

1. Answer the user's question directly.
2. Use ONLY the provided medical evidence.
3. Never invent medical facts.
4. Never state that the user definitely has the condition.
5. Explain that the symptoms may be associated with the identified condition, but other medical conditions can cause similar symptoms.
6. Organize your response into short paragraphs.
7. Use simple, patient-friendly language.
8. If appropriate, mention possible treatment or management options that are supported by the provided evidence.
9. If the symptoms could require urgent medical evaluation according to the evidence, clearly advise the user to seek medical attention.
10. If the evidence does not answer part of the question, explicitly say so.
11. Keep the answer informative but concise (approximately 200–350 words).

Return ONLY the final answer.
"""

    response = ask_llama(
        prompt,
        temperature=0.4,
        max_tokens=500
    )


    if not response:

        return (
            "I could not generate an answer from "
            "the available medical information."
        )


    # Add source after the LLM answer

    final_answer = response.strip()

    if citation:

        final_answer += (
            f"\n\nSource: {citation}"
        )

    return final_answer
