@echo off
title BridgeDoc SGED - Iniciar Sistema
color 0B
echo.
echo ===============================================
echo   BridgeDoc SGED - Iniciando Sistema...
echo ===============================================
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0manage.ps1" -Action start
echo.
pause
