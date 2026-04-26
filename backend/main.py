from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import interview_engine as engine

app = FastAPI(title="AI Interview System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class StartRequest(BaseModel):
    name: str
    focus_domain: Optional[str] = None


class AnswerRequest(BaseModel):
    session_id: str
    answer: str


@app.post("/start-interview")
async def start_interview(req: StartRequest):
    session = engine.create_session(req.name, req.focus_domain)
    question = await engine.generate_question(session)
    return {
        "session_id": session["id"],
        "question": question,
        "question_number": 1,
        "total_questions": 7,
    }


@app.post("/evaluate-answer")
async def evaluate_answer(req: AnswerRequest):
    session = engine.get_session(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    idx_before = session["question_index"]
    evaluation = await engine.evaluate_answer(session, req.answer)

    is_complete = session["question_index"] >= 7

    return {
        "evaluation": evaluation,
        "question_number": idx_before + 1,
        "is_complete": is_complete,
    }


@app.post("/next-question")
async def next_question(body: dict):
    session_id = body.get("session_id")
    session = engine.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    if session["question_index"] >= 7:
        return {"done": True, "question": None}

    question = await engine.generate_question(session)
    return {
        "done": False,
        "question": question,
        "question_number": session["question_index"],
        "total_questions": 7,
    }


@app.get("/session/{session_id}/summary")
async def get_summary(session_id: str):
    session = engine.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    summary = engine.compute_summary(session)
    summary["name"] = session["name"]
    return summary


@app.delete("/session/{session_id}")
async def delete_session(session_id: str):
    engine.delete_session(session_id)
    return {"deleted": True}


@app.get("/health")
async def health():
    return {"status": "ok"}
