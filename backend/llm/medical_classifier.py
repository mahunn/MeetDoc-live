from llm.groq_client import ask_llama


def classify_medical_question(question):

    prompt = f"""
    You are a medical question relevance classifier and can respond to 
    definition, symptoms, treatment, but must reject medicine, drug, prescription questions.

    Your task is to determine whether the user's question
    belongs to the scope of this medical assistant.

    The assistant ONLY answers questions related to:

    - Diseases
    - Medical conditions
    - Human symptoms
    - Causes of diseases
    - Disease prevention
    - Disease diagnosis (informational only)
    - Disease treatments described in the knowledge base
    - Human health conditions

    The following topics are OUTSIDE the scope of this assistant
    and must be classified as NOT_MEDICAL even though they may
    be health-related:

    - Medication names or recommendations
    - Drug dosage
    - Prescription advice
    - Nutrition or diet planning
    - Exercise or fitness plans
    - Gym or workout
    - Weight loss programs
    - Plastic surgery
    - Cosmetic or beauty advice
    - Skincare routines
    - Hair care
    - Productivity
    - Time management
    - General lifestyle advice
    - Veterinary or animal health

    Any question unrelated to human diseases or medical
    conditions must also be classified as NOT_MEDICAL.

    User question:

    {question}

    Return ONLY one of these labels:

    MEDICAL

    NOT_MEDICAL

    Do not explain your answer.
    """

    result = ask_llama(

        prompt,

        temperature=0.0,

        max_tokens=256

    )
    print("CLASSIFIER RESULT:", repr(result))

    if not result:

        return "NOT_MEDICAL"


    result = result.strip().upper()

    if result == "MEDICAL":
        return "MEDICAL"

    if result == "NOT_MEDICAL":
        return "NOT_MEDICAL"

    # If the LLM gives an unexpected response,
    # reject the question for safety.

    return "NOT_MEDICAL"