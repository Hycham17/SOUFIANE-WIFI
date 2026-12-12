@echo off
title Arret Soufiane Wifi
echo Arret de Laragon...
cd /d C:\laragon
laragon.exe stop
echo Termine.
timeout /t 2 >nul
exit
