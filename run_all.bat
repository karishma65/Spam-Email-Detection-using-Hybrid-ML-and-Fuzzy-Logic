@echo off
echo Starting Spam Detection Platform...

echo Installing Frontend Dependencies (just in case)...
cd frontend
call npm install lucide-react recharts clsx tailwind-merge framer-motion axios
cd ..

echo Starting Backend Server...
start cmd /k "cd backend && .\venv\Scripts\activate && uvicorn app:app --reload --port 8000"

echo Starting Frontend Server...
start cmd /k "cd frontend && npm run dev"

echo.
echo =========================================
echo Both servers started!
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8000
echo =========================================
