@echo off
cd /d "%~dp0"
call npm run report
exit /b %ERRORLEVEL%
