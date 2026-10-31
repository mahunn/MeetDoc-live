from query import process_query


result = process_query(

    "I have chest pain"

)


print("\n===================================")
print("FINAL RESULT")
print("===================================")


print(

    "Status:",

    result["status"]

)


print(

    "Disease Scores:"

)


for disease in result[
    "disease_scores"
]:

    print(

        disease

    )


print(

    "\nFollow-up Count:",

    result[
        "session"
    ].followup_count

)