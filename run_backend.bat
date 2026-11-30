@echo off
echo ========================================================
echo  Starting AI UI/UX Roast & Live Redesign Studio Backend
echo ========================================================
cd backend
call venv\Scripts\activate
uvicorn main:app --reload --port 8000
pause
