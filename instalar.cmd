@echo off
cd /d "%~dp0"
call npm install
if errorlevel 1 goto :fail
call npx playwright install chromium
if errorlevel 1 goto :fail
if not exist .env copy .env.example .env >nul
 echo Instalacion lista. Edita .env antes de ejecutar pruebas completas.
exit /b 0
:fail
 echo Error de instalacion. Revisa Node.js e Internet.
exit /b 1
