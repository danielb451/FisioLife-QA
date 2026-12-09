@echo off
cd /d "%~dp0"
call npm run test:public -- --headed
exit /b %ERRORLEVEL%
