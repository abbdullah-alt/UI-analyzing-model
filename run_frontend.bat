@echo off
echo ========================================================
echo  Launching AI UI/UX Roast Studio Frontend (Port 5500)
echo ========================================================
start http://127.0.0.1:5500/frontend/index.html
backend\venv\Scripts\python.exe -m http.server 5500
pause
