from llm.followup_prompt import build_followup_prompt

prompt = build_followup_prompt(

    user_question="I have chest pain and cough",

    candidate_diseases=[
        {"disease":"Covid-19"},
        {"disease":"Bronchitis"},
        {"disease":"Pneumonia"}
    ],

    retrieved_chunks=[],

    known_symptoms={}
)

print(prompt)