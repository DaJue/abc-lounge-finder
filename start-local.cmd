@echo off
setlocal
cd /d "%~dp0"
set "NODE_RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if exist "%NODE_RUNTIME%" (
  "%NODE_RUNTIME%" scripts\local-server.mjs
) else (
  node scripts\local-server.mjs
)
pause
