@echo off
chcp 65001 >nul
title Bot da Igreja
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias, aguarde...
  call npm install --legacy-peer-deps
)
:loop
node index.js --code
echo.
echo O bot parou. Reiniciando em 5 segundos... (feche esta janela para parar)
timeout /t 5 >nul
goto loop
