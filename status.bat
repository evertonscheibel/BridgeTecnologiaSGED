@echo off
title BridgeDoc SGED - Status do Sistema
color 0A
echo.
echo ===============================================
echo   BridgeDoc SGED - Status do Sistema
echo ===============================================
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0manage.ps1" -Action status
echo.
pause
