from retrieval.chroma_search import search_chroma

from retrieval.confidence import (
    group_by_disease,
    calculate_disease_scores,
    confidence_level,
)


results = search_chroma(
    "I have chest pain and cough"
)


grouped = group_by_disease(results)

scores = calculate_disease_scores(grouped)


print(scores)


print(

    confidence_level(

        scores[0]["average_distance"]

    )

)