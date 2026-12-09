@echo off
cd /d "%~dp0"
call npm run test:headed
exit /b %ERRORLEVEL%
