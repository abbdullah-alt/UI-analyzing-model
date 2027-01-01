@echo off
echo ========================================================
echo  Starting AI UI/UX Review Studio Pro (Port 8000)
echo  Open http://127.0.0.1:8000 in your browser
echo ========================================================
start http://127.0.0.1:8000
cd /d "%~dp0backend"
"C:\Users\HP\OneDrive\Desktop\web_porject0-1\backend\venv\Scripts\python.exe" -m uvicorn main:app --reload --port 8000
pause
