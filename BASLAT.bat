@echo off
rem LAST GRAIN'i yerelde açar (PS5 tetikleri ve titreşim için en iyisi Chrome veya Edge)
cd /d "%~dp0"
start "" http://localhost:8765
where python >nul 2>nul && (python -m http.server 8765 & goto :eof)
where py >nul 2>nul && (py -m http.server 8765 & goto :eof)
where npx >nul 2>nul && (npx --yes serve -l 8765 . & goto :eof)
echo Python bulunamadi. https://www.python.org adresinden Python kur ve tekrar dene.
pause
