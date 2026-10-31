from session.session_manager import MedicalSession
from query import process_session_message


def print_result(result):

    print("\n===================================")
    print("SESSION TEST RESULT")
    print("===================================")

    print("Status:", result.get("status"))

    if "followup_question" in result:
        print(
            "Follow-up Question:",
            result["followup_question"]
        )

    if "final_answer" in result:
        print(
            "Final Answer:",
            result["final_answer"]
        )

    print(
        "Follow-up Count:",
        result.get("followup_count")
    )


def main():

    # ==========================================
    # STEP 1: FIRST USER QUESTION
    # ==========================================

    question = input(
        "\nAsk a medical question: "
    )

    session = MedicalSession(
        question
    )

    result = process_session_message(
        session,
        question,
        is_first_message=True
    )

    print_result(result)


    # ==========================================
    # STEP 2: CONTINUE SESSION
    # ==========================================

    while result.get("status") == "FOLLOWUP_REQUIRED":

        followup_question = result.get(
            "followup_question"
        )

        print(
            "\nAI Follow-up:",
            followup_question
        )

        answer = input(
            "\nYour answer: "
        )

        result = process_session_message(
            session,
            answer,
            is_first_message=False
        )

        print_result(result)


    # ==========================================
    # STEP 3: SHOW COMPLETE SESSION
    # ==========================================

    print(
        "\n==================================="
    )

    print(
        "SESSION COMPLETE"
    )

    print(
        "==================================="
    )

    print(
        "Original Question:",
        session.original_question
    )

    print(
        "Follow-up Count:",
        session.followup_count
    )

    print(
        "Conversation History:"
    )

    for item in session.history:

        print(
            "Question:",
            item["question"]
        )

        print(
            "Answer:",
            item["answer"]
        )

    print(
        "\nKnown Information:"
    )

    print(
        session.known_information
    )

    print(
        "\nAsked Questions:"
    )

    for question in session.asked_questions:

        print(
            question
        )


if __name__ == "__main__":

    main()