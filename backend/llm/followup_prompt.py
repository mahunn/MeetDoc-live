def build_followup_prompt(
        user_question,
        candidate_diseases,
        retrieved_chunks,
        known_symptoms,
        conversation_history
):
    """
    Builds the prompt that will be sent to Llama 3
    for generating a single follow-up question.

    The LLM does not diagnose.
    It only helps reduce uncertainty between
    retrieved candidate diseases.
    """

    # CANDIDATE DISEASE LIST

    disease_list = "\n".join(
        f"- {d['disease']}"
        for d in candidate_diseases[:3]
    )

    # RETRIEVED EVIDENCE

    context = ""

    for chunk in retrieved_chunks[:8]:
        source = chunk["metadata"].get(
            "source",
            "Unknown"
        )

        context += (
            f"\nSource: {source}\n"
            f"{chunk['content'][:500]}\n"
        )

    if not context:
        context = (
            "No retrieved evidence available."
        )

    # KNOWN SYMPTOMS

    symptoms = ""

    if known_symptoms:
        for symptom, value in known_symptoms.items():
            symptoms += (
                f"{symptom}: {value}\n"
            )
    else:
        symptoms = (
            "No confirmed symptoms yet."
        )

    # CONVERSATION HISTORY

    history = ""

    if conversation_history:
        for item in conversation_history:
            question = item.get(
                "question",
                ""
            )

            answer = item.get(
                "answer",
                ""
            )

            history += (
                f"Question: {question}\n"
                f"Answer: {answer}\n\n"
            )
    else:
        history = (
            "No follow-up questions have been asked yet."
        )

    # FINAL PROMPT

    prompt = f"""
You are assisting a medical retrieval system.

Your role is NOT to diagnose the patient.

The retrieval system has already narrowed down
possible conditions. Your only task is to generate
the most useful follow-up question to collect more
information from the user.

Your objective:

Ask the ONE question that would reduce the uncertainty
between the possible conditions as much as possible.

--------------------------------

Original user question:

{user_question}

Possible conditions:

{disease_list}

Known symptoms:

{symptoms}

Previous follow-up questions and answers:

{history}

Retrieved medical evidence:

{context}

--------------------------------

Instructions:

1. Ask exactly ONE question.
2. Do NOT provide a diagnosis.
3. Do NOT mention possible disease names.
4. Do NOT explain your reasoning.
5. Do NOT ask multiple questions in one sentence.
6. Base the question only on the provided evidence.
7. Do not invent symptoms or medical information.
8. If no single symptom clearly separates the conditions,
   ask the most clinically useful next question.
9. Do NOT repeat a question that has already been asked.
10. Do NOT ask a question that is substantially similar
    to a previous question.
11. Consider all previous questions and user answers
    before generating the next question.
12. Prefer a different distinguishing symptom or clinical
    feature when the previous questions have already
    covered the same type of information.
13. The next question should be relevant to the current
    candidate conditions and retrieved medical evidence.
14. Return exactly one sentence ending with a question mark.
15. Return ONLY the question.

"""

    return prompt