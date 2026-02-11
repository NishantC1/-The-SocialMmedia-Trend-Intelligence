#!/bin/bash
# Start both backend and frontend for development

echo "============================================="
echo "  Social Media Trend Intelligence System"
echo "============================================="
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "Error: python3 is required"
    exit 1
fi

# Install Python dependencies
echo "[1/3] Installing Python dependencies..."
pip install -r requirements.txt --quiet 2>/dev/null || pip3 install -r requirements.txt --quiet

# Start backend
echo "[2/3] Starting backend on port 5000..."
python3 run.py &
BACKEND_PID=$!

# Check if Node.js is available for frontend
if command -v npm &> /dev/null; then
    echo "[3/3] Starting frontend on port 3000..."
    cd frontend
    npm install --silent 2>/dev/null
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    echo ""
    echo "  Backend:  http://localhost:5000"
    echo "  Frontend: http://localhost:3000"
    echo "  API Docs: http://localhost:5000/api/health"
    echo ""
else
    echo "[3/3] Node.js not found. Run frontend separately with: cd frontend && npm install && npm start"
    echo ""
    echo "  Backend:  http://localhost:5000"
    echo "  API Docs: http://localhost:5000/api/health"
    echo ""
fi

echo "Press Ctrl+C to stop all services"
echo ""

# Trap cleanup
cleanup() {
    echo ""
    echo "Shutting down..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}
trap cleanup SIGINT SIGTERM

wait
