import uuid
from typing import Optional
from ollama_client import ollama

DOMAIN_TRACKS = {
    "general": "General CS & Problem Solving",
    "dsa": "Data Structures & Algorithms",
    "os": "Operating Systems",
    "dbms": "Databases & SQL",
    "oop": "OOP & System Design",
}

TOPIC_ROTATION = ["general", "dsa", "os", "dbms", "oop", "dsa", "general"]

DIFFICULTY_PROGRESSION = [
    "easy", "easy", "medium", "medium", "medium", "hard", "hard"
]

GRADE_THRESHOLDS = [
    (90, "S", "Exceptional"),
    (80, "A", "Strong"),
    (70, "B", "Proficient"),
    (60, "C", "Adequate"),
    (50, "D", "Needs Work"),
    (0,  "F", "Insufficient"),
]

sessions: dict = {}


def create_session(name: str, focus_domain: Optional[str] = None) -> dict:
    sid = str(uuid.uuid4())
    sessions[sid] = {
        "id": sid,
        "name": name,
        "focus_domain": focus_domain,
        "question_index": 0,
        "questions": [],
        "answers": [],
        "evaluations": [],
        "messages": [],
        "status": "active",
    }
    return sessions[sid]


def get_session(sid: str) -> Optional[dict]:
    return sessions.get(sid)


def delete_session(sid: str):
    sessions.pop(sid, None)


def _get_topic(session: dict, idx: int) -> str:
    if session["focus_domain"] and session["focus_domain"] != "general":
        return session["focus_domain"]
    return TOPIC_ROTATION[idx % len(TOPIC_ROTATION)]


async def generate_question(session: dict) -> dict:
    idx = session["question_index"]
    difficulty = DIFFICULTY_PROGRESSION[min(idx, len(DIFFICULTY_PROGRESSION) - 1)]
    topic = _get_topic(session, idx)
    topic_label = DOMAIN_TRACKS.get(topic, topic)

    history_summary = ""
    if session["questions"]:
        prev = []
        for i, q in enumerate(session["questions"]):
            prev.append(f"Q{i+1} ({q['topic']}): {q['text']}")
        history_summary = "Previous questions asked:\n" + "\n".join(prev)

    prompt = f"""You are conducting a technical interview. Generate question {idx + 1} of 7.
Topic: {topic_label}
Difficulty: {difficulty}
Candidate name: {session['name']}
{history_summary}

Respond with ONLY a JSON object (no markdown, no extra text):
{{
  "question": "<the interview question text>",
  "topic": "{topic}",
  "difficulty": "{difficulty}",
  "expected_concepts": ["concept1", "concept2"]
}}"""

    raw = await ollama.generate(prompt)
    parsed = ollama.parse_json_response(raw)

    question = {
        "text": parsed.get("question", f"Explain the concept of {topic_label} at a {difficulty} level."),
        "topic": parsed.get("topic", topic),
        "difficulty": parsed.get("difficulty", difficulty),
        "expected_concepts": parsed.get("expected_concepts", []),
        "index": idx,
    }
    session["questions"].append(question)
    session["messages"].append({"role": "assistant", "content": question["text"]})
    return question


async def evaluate_answer(session: dict, answer: str) -> dict:
    idx = session["question_index"]
    question = session["questions"][idx]
    session["answers"].append(answer)
    session["messages"].append({"role": "user", "content": answer})

    prompt = f"""Evaluate this technical interview answer.

Question: {question['text']}
Topic: {question['topic']}
Difficulty: {question['difficulty']}
Expected concepts: {', '.join(question.get('expected_concepts', []))}
Candidate answer: {answer}

Score each dimension 0-10. Identify gaps. Generate ONE targeted follow-up question.

Respond with ONLY this JSON (no markdown):
{{
  "correctness": <0-10>,
  "clarity": <0-10>,
  "approach": <0-10>,
  "overall": <0-10>,
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1"],
  "suggestions": ["suggestion1"],
  "feedback_summary": "<2-3 sentence summary>",
  "follow_up_question": "<follow-up question targeting the biggest gap, or null if answer was complete>"
}}"""

    raw = await ollama.generate(prompt)
    parsed = ollama.parse_json_response(raw)

    evaluation = {
        "correctness": int(parsed.get("correctness", 5)),
        "clarity": int(parsed.get("clarity", 5)),
        "approach": int(parsed.get("approach", 5)),
        "overall": int(parsed.get("overall", 5)),
        "strengths": parsed.get("strengths", []),
        "weaknesses": parsed.get("weaknesses", []),
        "suggestions": parsed.get("suggestions", []),
        "feedback_summary": parsed.get("feedback_summary", "Answer evaluated."),
        "follow_up_question": parsed.get("follow_up_question"),
        "question_index": idx,
    }
    session["evaluations"].append(evaluation)
    session["question_index"] += 1
    return evaluation


def compute_summary(session: dict) -> dict:
    evals = session["evaluations"]
    if not evals:
        return {"grade": "N/A", "percentage": 0, "strong_topics": [], "weak_topics": [], "per_question": []}

    total_overall = sum(e["overall"] for e in evals)
    avg = total_overall / len(evals)
    percentage = round(avg * 10)

    grade_label, grade_desc = "F", "Insufficient"
    for threshold, label, desc in GRADE_THRESHOLDS:
        if percentage >= threshold:
            grade_label, grade_desc = label, desc
            break

    topic_scores: dict = {}
    for i, e in enumerate(evals):
        if i < len(session["questions"]):
            topic = session["questions"][i]["topic"]
            topic_scores.setdefault(topic, []).append(e["overall"])

    strong_topics, weak_topics = [], []
    for topic, scores in topic_scores.items():
        avg_score = sum(scores) / len(scores)
        label = DOMAIN_TRACKS.get(topic, topic)
        if avg_score >= 7:
            strong_topics.append(label)
        elif avg_score < 5:
            weak_topics.append(label)

    per_question = []
    for i, e in enumerate(evals):
        q_text = session["questions"][i]["text"] if i < len(session["questions"]) else f"Question {i+1}"
        per_question.append({
            "index": i + 1,
            "question": q_text[:80] + ("..." if len(q_text) > 80 else ""),
            "topic": session["questions"][i]["topic"] if i < len(session["questions"]) else "general",
            "correctness": e["correctness"],
            "clarity": e["clarity"],
            "approach": e["approach"],
            "overall": e["overall"],
        })

    return {
        "grade": grade_label,
        "grade_description": grade_desc,
        "percentage": percentage,
        "avg_score": round(avg, 1),
        "total_questions": len(evals),
        "strong_topics": strong_topics,
        "weak_topics": weak_topics,
        "per_question": per_question,
    }
