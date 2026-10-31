from session.session_manager import MedicalSession

from retrieval.chroma_search import search_chroma


# ============================================================
# STEP 1: CREATE SESSION
# ============================================================

session = MedicalSession(

    "I have chest pain and cough."

)


print("\n===================================")
print("ORIGINAL QUESTION")
print("===================================")

print(
    session.original_question
)


# ============================================================
# STEP 2: FIRST CHROMA SEARCH
# ============================================================

initial_query = (
    session.build_search_query()
)


print("\n===================================")
print("FIRST SEARCH QUERY")
print("===================================")

print(
    initial_query
)


results_1 = search_chroma(

    initial_query,

    top_k=25

)


print("\n===================================")
print("FIRST RETRIEVAL RESULTS")
print("===================================")


for result in results_1[:5]:

    print(

        "\nDistance:",

        result["distance"]

    )

    print(

        "Source:",

        result["metadata"].get(

            "source",

            "Unknown"

        )

    )


# ============================================================
# STEP 3: SIMULATE FOLLOW-UP QUESTION
# ============================================================

followup_question = (

    "Do you have a fever?"

)


user_answer = (

    "Yes, I have had a high fever."

)


# Store conversation

session.add_followup(

    followup_question,

    user_answer

)


# Store useful information

session.update_information(

    "fever",

    "Yes, high fever"

)


# ============================================================
# STEP 4: BUILD UPDATED QUERY
# ============================================================

updated_query = (

    session.build_search_query()

)


print("\n===================================")
print("UPDATED SEARCH QUERY")
print("===================================")

print(

    updated_query

)


# ============================================================
# STEP 5: SEARCH CHROMA AGAIN
# ============================================================

results_2 = search_chroma(

    updated_query,

    top_k=25

)


print("\n===================================")
print("SECOND RETRIEVAL RESULTS")
print("===================================")


for result in results_2[:5]:

    print(

        "\nDistance:",

        result["distance"]

    )

    print(

        "Source:",

        result["metadata"].get(

            "source",

            "Unknown"

        )

    )


# ============================================================
# STEP 6: SHOW SESSION STATE
# ============================================================

print("\n===================================")
print("SESSION STATE")
print("===================================")

print(

    "Follow-up Count:",

    session.followup_count

)


print(

    "Known Information:",

    session.known_information

)


print(

    "Can Continue:",

    session.can_continue()

)