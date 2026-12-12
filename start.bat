@echo off
title Soufiane Wifi
set WWWUSER=1000
set WWWGROUP=1000
cd /d C:\soufiane-wifi
echo Demarrage de l'application...
docker compose up -d --remove-orphans
echo Ouverture du navigateur...
timeout /t 5 >nul
start "" http://localhost
exit
