@echo off
cd /d "%~dp0"

echo ========================================
echo   Game Center - Build Script (Windows)
echo ========================================
echo.

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js no encontrado
    echo Instala desde https://nodejs.org/
    goto :fail
)

REM Check Rust
cargo --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Rust/Cargo no encontrado
    echo Instala desde https://rustup.rs/
    goto :fail
)

echo [1/3] Instalando dependencias npm...
call npm ci
if errorlevel 1 (
    echo ERROR: Fallo al instalar dependencias npm
    goto :fail
)

echo [2/3] Compilando Tauri (produccion)...
call npm run tauri build
if errorlevel 1 (
    echo ERROR: Fallo en la compilacion
    goto :fail
)

echo.
echo [3/3] BUILD COMPLETADO
echo.
echo Artefactos generados:
echo   - Instalador MSI: src-tauri\target\release\bundle\msi\
echo   - Instalador NSIS: src-tauri\target\release\bundle\nsis\
echo   - Binario: src-tauri\target\release\game-center.exe
echo.

REM Success path - exit cleanly
exit /b 0

:fail
REM Error path - capture error code before pause
set "RC=%errorlevel%"
REM Pause only when not in CI (double-click scenario)
if not defined CI (
    pause
)
exit /b %RC%