@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the version specified in .node-version.
  goto :failed
)

if /i "%~1"=="--reuse" (
  if not exist "dist\index.html" (
    echo No production build found. Run Start Local.bat without --reuse first.
    goto :failed
  )
  goto :serve
)

node -e "if (process.versions.node.split('.')[0] !== '26') process.exit(1)"
if errorlevel 1 (
  echo Node.js 26 LTS is required to build the app. See .node-version.
  goto :failed
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm is required to build the app.
  goto :failed
)

call npm ls --depth=0 >nul 2>nul
if errorlevel 1 (
  echo Installing build dependencies...
  call npm ci --no-audit --no-fund
  if errorlevel 1 goto :failed
)

echo Building the heritage walk...
call npm run build
if errorlevel 1 goto :failed

:serve
node scripts\serve-local.js --open
if errorlevel 1 goto :failed
exit /b 0

:failed
echo.
echo Unable to start the local heritage walk.
pause
exit /b 1
