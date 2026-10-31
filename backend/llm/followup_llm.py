from llm.followup_prompt import build_followup_prompt
from llm.groq_client import ask_llama


def generate_followup_question(
        user_question,
        candidate_diseases,
        retrieved_chunks,
        known_symptoms,
        conversation_history
):
    prompt = build_followup_prompt(
        user_question=user_question,
        candidate_diseases=candidate_diseases,
        retrieved_chunks=retrieved_chunks,
        known_symptoms=known_symptoms,
        conversation_history=conversation_history
    )

    question = ask_llama(
        prompt,
        temperature=0.2,
        max_tokens=100
    )

    return validate_question(question)


def validate_question(question):
    if not question:
        return None

    question = question.strip()

    question = question.replace(
        "\n",
        " "
    )

    question = question.strip(
        "\"'"
    )

    if not question.endswith("?"):
        question += "?"

    return question

