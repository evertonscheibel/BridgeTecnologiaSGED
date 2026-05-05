@echo off
title BridgeDoc SGED - Reiniciar Sistema
color 0E
echo.
echo ===============================================
echo   BridgeDoc SGED - Reiniciando Sistema...
echo ===============================================
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0manage.ps1" -Action restart
echo.
pause
