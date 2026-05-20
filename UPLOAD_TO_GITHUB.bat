@echo off
cd /d "%~dp0"

set GIT_EXE=C:\Program Files\Git\cmd\git.exe
set GH_EXE=C:\Program Files\GitHub CLI\gh.exe

"%GH_EXE%" auth status >nul 2>nul
if errorlevel 1 (
  echo GitHub login is required.
  echo A browser page will open. Please approve GitHub CLI access.
  "%GH_EXE%" auth login --hostname github.com --git-protocol https --web --clipboard
)

"%GIT_EXE%" branch -M main
"%GH_EXE%" repo create CourtReserve --public --source . --remote origin --push

if errorlevel 1 (
  echo If the repository already exists, trying normal push...
  "%GIT_EXE%" remote remove origin >nul 2>nul
  "%GIT_EXE%" remote add origin https://github.com/KayraEgeKosaoglu/CourtReserve.git
  "%GIT_EXE%" push -u origin main
)

echo.
echo GitHub page:
echo https://github.com/KayraEgeKosaoglu/CourtReserve
pause
