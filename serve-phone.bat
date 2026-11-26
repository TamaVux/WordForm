@echo off
rem Serves WordForm on this PC so a phone on the same Wi-Fi can open it. Needs Node.js.
cd /d "%~dp0"
node tools\serve.js 8080
pause
