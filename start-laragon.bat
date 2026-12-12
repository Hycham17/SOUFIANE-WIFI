@echo off
title Soufiane Wifi
echo Demarrage de Laragon (MySQL + serveur)...
cd /d C:\laragon
laragon.exe start
echo Ouverture du navigateur...
timeout /t 8 >nul
start "" http://soufiane-wifi.test
exit
