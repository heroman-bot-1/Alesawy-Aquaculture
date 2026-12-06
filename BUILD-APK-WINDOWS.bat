@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\build-android-windows.ps1"
if errorlevel 1 (
  echo.
  echo حدثت مشكلة. راجع التعليمات في START-HERE-AR.md
)
pause
