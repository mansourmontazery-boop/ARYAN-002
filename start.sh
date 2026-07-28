#!/bin/bash
# Kill any existing backend
pkill -f "uvicorn backend" 2>/dev/null || true
sleep 1

# Start FastAPI backend in background
echo "🚀 Starting FastAPI backend on port 8000..."
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --log-level warning &
BACKEND_PID=$!

# Wait for backend to be ready
echo "⏳ Waiting for backend..."
for i in $(seq 1 15); do
  if curl -s http://localhost:8000/api/health > /dev/null 2>&1; then
    echo "✅ Backend ready!"
    break
  fi
  sleep 1
done

# Start Vite frontend (this is the webview on port 5000)
echo "🎨 Starting Vite frontend on port 5000..."
npm run dev

# Cleanup on exit
kill $BACKEND_PID 2>/dev/null || true
