from session.session_manager import MedicalSession


# Create a new medical session

session = MedicalSession(
    "I have chest pain and cough."
)


# Simulate first follow-up

question_1 = "Do you have a fever?"

answer_1 = "Yes."


session.add_followup(
    question_1,
    answer_1
)


session.update_information(
    "fever",
    "Yes"
)


# Show current state

print("\nOriginal Question:")
print(session.original_question)


print("\nFollow-up Count:")
print(session.followup_count)


print("\nConversation History:")
print(session.get_history())


print("\nKnown Information:")
print(session.known_information)


print("\nCurrent Search Query:")
print(session.build_search_query())


print("\nCan Continue?")
print(session.can_continue())