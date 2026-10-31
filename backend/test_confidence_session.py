from session.session_manager import MedicalSession

from retrieval.chroma_search import search_chroma

from retrieval.confidence import (
    group_by_disease,
    calculate_disease_scores,
    confidence_level,
    needs_followup
)


# FUNCTION TO ANALYZE RETRIEVAL RESULTS

def analyze_results(results):

    # ----------------------------------------
    # Group chunks by disease
    # ----------------------------------------

    grouped_results = group_by_disease(
        results
    )


    # ----------------------------------------
    # Calculate average distance
    # ----------------------------------------

    disease_scores = calculate_disease_scores(

        grouped_results

    )


    # ----------------------------------------
    # Get best disease
    # ----------------------------------------

    best_distance = (

        disease_scores[0]["average_distance"]

    )


    # ----------------------------------------
    # Determine confidence
    # ----------------------------------------

    level = confidence_level(

        best_distance

    )


    return (

        disease_scores,

        level

    )


# CREATE SESSION

session = MedicalSession(

    "I have chest pain and cough."

)


# FIRST SEARCH

print("\n===================================")
print("FIRST SEARCH")
print("===================================")


query = session.build_search_query()


print("\nQuery:")

print(query)


results = search_chroma(

    query,

    top_k=25

)


# FIRST CONFIDENCE ANALYSIS

disease_scores, level = analyze_results(

    results

)


print("\n===================================")
print("FIRST DISEASE SCORES")
print("===================================")


for disease in disease_scores:

    print(

        disease

    )


print("\nConfidence:")

print(level)


print("\nNeeds Follow-up?")

print(

    needs_followup(level)

)


# SIMULATE FOLLOW-UP

followup_question = (

    "Do you have a fever?"

)


user_answer = (

    "Yes, I have a high fever."

)


session.add_followup(

    followup_question,

    user_answer

)


session.update_information(

    "fever",

    "Yes, high fever"

)


# SECOND SEARCH

print("\n===================================")
print("SECOND SEARCH")
print("===================================")


query = session.build_search_query()


print("\nUpdated Query:")

print(query)


results = search_chroma(

    query,

    top_k=25

)


# SECOND CONFIDENCE ANALYSIS

disease_scores, level = analyze_results(

    results

)


print("\n===================================")
print("SECOND DISEASE SCORES")
print("===================================")


for disease in disease_scores:

    print(

        disease

    )


print("\nConfidence:")

print(level)


print("\nNeeds Follow-up?")

print(

    needs_followup(level)

)


# SESSION STATE

print("\n===================================")
print("SESSION")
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