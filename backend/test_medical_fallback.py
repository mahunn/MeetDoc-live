from medical.medical_detector import is_medical_question
from retrieval.chroma_search import search_chroma


test_questions = [

    "Why am I feeling weak?",

    "I can't catch my breath.",

    "My vision suddenly became blurry.",

    "I feel something is wrong with my body.",

    "I feel strange after waking up.",

    "Why do I feel exhausted all the time?",

    "How do I fix my computer?",

    "What is the capital of France?",

    "How do I learn Python?",

    "What is the weather today?"

]


for question in test_questions:

    print("\n" + "=" * 60)

    print("QUESTION:")

    print(question)


    # ==========================================
    # STEP 1: KEYWORD CHECK
    # ==========================================

    keyword_result = is_medical_question(

        question

    )

    print(

        f"Keyword Medical Check: {keyword_result}"

    )


    # ==========================================
    # STEP 2: CHROMA FALLBACK
    # ==========================================

    if not keyword_result:

        results = search_chroma(

            question,

            top_k=1

        )

        if results:

            best_distance = results[0][

                "distance"

            ]

            source = results[0][

                "metadata"

            ].get(

                "source",

                "Unknown"

            )


            print(

                f"Best Distance: {best_distance}"

            )

            print(

                f"Best Source: {source}"

            )


            # Current rejection threshold

            if best_distance <= 1.50:

                print(

                    "Final Decision: POSSIBLY MEDICAL"

                )

            else:

                print(

                    "Final Decision: REJECT"

                )


        else:

            print(

                "No Chroma results found."

            )


    else:

        print(

            "Final Decision: MEDICAL"

        )