@echo off
cd /d "%~dp0"

echo Lancement du serveur local...
python -m http.server 8000

pause