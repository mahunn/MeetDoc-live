from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
# Assuming this is your processing layout
from query import process_session_message
from session.session_manager import MedicalSession

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

sessions = {}


class ChatRequest(BaseModel):
    session_id: str
    message: str
    is_first_message: bool = False


@app.post("/ask")
def ask_medical_question(request: ChatRequest):
    # 1. Initialize session if it doesn't exist
    if request.session_id not in sessions:
        sessions[request.session_id] = MedicalSession(original_question=request.message)
        request.is_first_message = True

    session = sessions[request.session_id]

    # 2. Reset session ONLY if explicitly completed in a prior turn
    if session.completed:
        session.reset(request.message)
        request.is_first_message = True
    # If it's not the first message and there is a pending question, it's an answer turn
    elif session.pending_followup_question is not None:
        request.is_first_message = False

    # 3. Process the message with correct history context
    result = process_session_message(
        session=session,
        user_message=request.message,
        is_first_message=request.is_first_message
    )

    return result