import os

from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

response = client.chat.completions.create(
    model="openai/gpt-oss-20b",
    messages=[
        {
            "role": "user",
            "content": "Say exactly: HELLO"
        }
    ],
    max_completion_tokens=1024
)

print("================================")
print("CONTENT:", repr(response.choices[0].message.content))
print("REASONING:", repr(response.choices[0].message.reasoning))
print("FINISH REASON:", response.choices[0].finish_reason)
print("USAGE:", response.usage)
print("================================")