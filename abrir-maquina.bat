@echo off
REM Abre a Maquina Procedural (servidor local que tambem guarda os salvos em salvos/)
cd /d "%~dp0"
start "" http://127.0.0.1:8727/index.html
python servidor.py
