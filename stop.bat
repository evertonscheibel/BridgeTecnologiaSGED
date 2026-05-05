@echo off
title BridgeDoc SGED - Parar Sistema
color 0C
echo.
echo ===============================================
echo   BridgeDoc SGED - Parando Sistema...
echo ===============================================
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0manage.ps1" -Action stop
echo.
pause
