import os

from dotenv import load_dotenv
from groq import Groq


load_dotenv()

_client = None


def get_client():
    global _client
    if _client is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key or api_key.strip() == "" or api_key == "your_groq_api_key_here":
            raise ValueError(
                "GROQ_API_KEY is not configured. Please set your GROQ_API_KEY in backend/.env"
            )
        _client = Groq(api_key=api_key)
    return _client


def ask_llama(
        prompt,
        temperature=0.2,
        max_tokens=512
):
    client = get_client()
    model = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")

    call_params = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": temperature,
    }

    # Handle parameter compatibility for reasoning vs non-reasoning Groq models
    if "gpt-oss" in model.lower() or "deepseek" in model.lower():
        call_params["max_completion_tokens"] = max_tokens
        call_params["reasoning_effort"] = "low"
        call_params["include_reasoning"] = False
    else:
        call_params["max_tokens"] = max_tokens

    response = client.chat.completions.create(**call_params)

    raw_text = response.choices[0].message.content or ""
    raw_text = raw_text.strip()

    print("RAW MODEL OUTPUT:", repr(raw_text))

    return raw_text
