@echo off
echo Starting local server for Ankur Dhatwalia portfolio...
echo.
echo The site will be available at: http://localhost:8000
echo Press Ctrl+C to stop the server.
echo.

cd /d "%~dp0"
python -m http.server 8000

pause