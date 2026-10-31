from medical.medical_detector import is_medical_question


test_questions = [

    "I have a fever and cough.",

    "I have chest pain.",

    "What are the symptoms of diabetes?",

    "Why am I feeling dizzy?",

    "What is the treatment for pneumonia?",

    "How do I fix my computer?",

    "What is the capital of France?",

    "How do I learn Python?",

    "My laptop is running slowly.",

    "What is the weather today?"

]


for question in test_questions:

    result = is_medical_question(question)

    print(
        f"Question: {question}"
    )

    print(
        f"Medical: {result}"
    )

    print(
        "-" * 50
    )