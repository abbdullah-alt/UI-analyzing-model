@echo off
echo ========================================================
echo  Starting AI UI/UX Roast ^& Live Redesign Studio
echo  Open http://127.0.0.1:8000 in your browser
echo ========================================================
cd backend
call venv\Scripts\activate
uvicorn main:app --reload --port 8000
pause
