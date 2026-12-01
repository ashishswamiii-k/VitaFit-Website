@echo off
title VitaFit 3.0 - Local Offline Platform
cd /d "%~dp0"
echo ======================================================
echo   VitaFit 3.0 - Starting Local Server and Storefront
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000
echo ======================================================
if not exist "node_modules" (
  echo Installing dependencies first...
  call npm install
)
if not exist "database\vitafit.db" (
  echo Initializing local SQLite database...
  call npm run setup
)
call npm run dev
pause
