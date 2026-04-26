# AI Technical Interview System

A fully local, AI-powered technical interview platform using Ollama + FastAPI + React.

---

## Prerequisites

1. **Ollama** — Install from https://ollama.ai and pull a model:
   ```bash
   ollama pull llama3
   # or: ollama pull mistral
   ```
   Then make sure Ollama is running (`ollama serve`)

2. **Python 3.10+**
3. **Node.js 18+**

---

## Quick Start

### 1. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## Features

- **7 adaptive questions** — Easy → Medium → Hard progression
- **5 domain tracks** — General CS, DSA, OS, DBMS, OOP & Design
- **Live feedback panel** — Per-question scoring with SVG rings (Correctness, Clarity, Approach)
- **AI follow-up questions** — Dynamically generated based on gaps
- **Voice input** — Browser Web Speech API, no extra packages
- **Camera feed overlay** — Floating tile, mirrored, with LIVE indicator
- **End-of-interview summary** — Grade (S/A/B/C/D/F), per-question breakdown, topic analysis

---

## Architecture

```
backend/
├── main.py              # FastAPI endpoints
├── ollama_client.py     # Async Ollama REST wrapper
├── interview_engine.py  # State machine, scoring, session management
└── requirements.txt

frontend/
├── src/
│   ├── App.jsx                    # Main state machine
│   ├── services/api.js            # Backend API calls
│   └── components/
│       ├── SetupScreen.jsx        # Name + domain selection
│       ├── ChatMessage.jsx        # Message bubbles
│       ├── FeedbackPanel.jsx      # Scoring rings sidebar
│       ├── SummaryScreen.jsx      # End-of-interview results
│       └── CameraFeed.jsx         # Floating camera overlay
├── index.html
└── package.json
```

---

## Changing the Model

Edit `backend/ollama_client.py`:
```python
MODEL = "llama3"  # change to "mistral", "codellama", etc.
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/start-interview` | Begin session, return first question |
| POST | `/evaluate-answer` | Score an answer, return evaluation + follow-up |
| POST | `/next-question` | Generate next question in sequence |
| GET | `/session/{id}/summary` | Final summary + grade |
| DELETE | `/session/{id}` | Clean up session |
