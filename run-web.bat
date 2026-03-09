@echo off
setlocal

REM Start server and client in separate Command Prompt windows.
REM Double-click this file to run both.

cd /d "%~dp0"

if not exist "%~dp0server\node_modules" (
  echo Installing server dependencies...
  pushd "%~dp0server"
  call npm install
  popd
)

if not exist "%~dp0server\node_modules\.bin\nodemon.cmd" (
  echo nodemon missing. Installing server dev dependencies...
  pushd "%~dp0server"
  call npm install --include=dev
  popd
)

if not exist "%~dp0client\node_modules" (
  echo Installing client dependencies...
  pushd "%~dp0client"
  call npm install
  popd
)

start "Server" cmd /k "cd /d ""%~dp0server"" && npm run dev"
start "Client" cmd /k "cd /d ""%~dp0client"" && npm run dev"

echo Started server and client. You can close this window.
endlocal
