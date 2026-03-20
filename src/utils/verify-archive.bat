@echo off
setlocal EnableDelayedExpansion

set "ARCHIVE_DIR=logs\archive"

if not exist "%ARCHIVE_DIR%" (
  echo ❌ Archiv-Ordner "%ARCHIVE_DIR%" existiert nicht!
  exit /b 1
)

echo 🔍 Starte Verifikation aller .zip Archive im Verzeichnis "%ARCHIVE_DIR%"...

set "ERROR_FOUND=0"

for %%F in ("%ARCHIVE_DIR%\*.sha256") do (
  set "HASH_FILE=%%F"
  set "ZIP_FILE=!HASH_FILE:.sha256=!"

  if not exist "!ZIP_FILE!" (
    echo ⚠️ ZIP-Datei fehlt für Hash-Datei: "!HASH_FILE!"
    set "ERROR_FOUND=1"
    continue
  )

  set "CURRENT_HASH="

  for /f "delims=" %%H in ('certutil -hashfile "!ZIP_FILE!" SHA256 ^| findstr /R /V /C:"certutil" /C:"hash"') do (
    set "CURRENT_HASH=%%H"
    set "CURRENT_HASH=!CURRENT_HASH: =!"
  )

  set /p "EXPECTED_HASH=" < "!HASH_FILE!"

  if /i "!EXPECTED_HASH!"=="!CURRENT_HASH!" (
    echo ✅ "!ZIP_FILE!": OK (Hash stimmt überein)
  ) else (
    echo ❌ "!ZIP_FILE!": FEHLER! (Hash stimmt NICHT überein)
    set "ERROR_FOUND=1"
  )
)

if "%ERROR_FOUND%"=="0" (
  echo 🎯 Alle Archive wurden erfolgreich verifiziert!
) else (
  echo 🚨 Einige Archive sind fehlerhaft!
)

pause
