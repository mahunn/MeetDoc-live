from llm.medical_classifier import classify_medical_question


test_questions = [

    "I have a fever and cough.",

    "Why am I feeling dizzy?",

    "I can't catch my breath.",

    "What is the treatment for pneumonia?",

    "What are the symptoms of diabetes?",

    "How do I fix my computer?",

    "What is the capital of France?",

    "How do I learn Python?",

    "What is the weather today?",

    "Tell me a joke."

]


for question in test_questions:

    result = classify_medical_question(

        question

    )

    print(

        f"\nQuestion: {question}"

    )

    print(

        f"Classification: {result}"

    )