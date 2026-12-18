@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Installe Node.js LTS depuis https://nodejs.org/ puis relance cet apercu.
  pause
  exit /b 1
)
node -e "if (Number(process.versions.node.split('.')[0]) < 24) process.exit(1)"
if errorlevel 1 (
  echo Installe Node.js 24 LTS ou plus recent pour utiliser SQLite.
  pause
  exit /b 1
)
node apercu.js
pause
