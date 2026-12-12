@echo off
title Arret Soufiane Wifi
cd /d C:\soufiane-wifi
echo Arret de l'application...
docker compose down --remove-orphans
echo Termine.
timeout /t 2 >nul
exit
