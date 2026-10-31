from llm.groq_client import ask_llama


response = ask_llama(

    "Say hello in exactly five words."

)

print(response)