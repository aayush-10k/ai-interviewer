#!/bin/bash
set -e

echo "╔══════════════════════════════════════╗"
echo "║   AI Technical Interview System      ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Check Ollama
if ! command -v ollama &>/dev/null; then
  echo "⚠  Ollama not found. Install from https://ollama.ai"
  exit 1
fi

# Check if llama3 model is available, if not pull it
if ! ollama list | grep -q "llama3"; then
  echo "→ Pulling llama3 model (one-time setup)..."
  ollama pull llama3
fi

# Start backend
echo "→ Starting backend on port 8000..."
cd backend
pip install -r requirements.txt -q
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

sleep 2

# Start frontend
echo "→ Starting frontend on port 5173..."
cd frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✓ Backend:  http://localhost:8000"
echo "✓ Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop all services."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait
