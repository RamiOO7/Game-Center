<#
.SYNOPSIS
    Build script for Game Center (Tauri + React + Rust)

.DESCRIPTION
    Installs dependencies and builds the Tauri app for Windows.
    Icons are pre-generated and committed to src-tauri/icons/.

.NOTES
    Run from the game-center directory:
    .\build.ps1
#>

param(
    [switch]$SkipDeps,
    [switch]$Dev
)

$ErrorActionPreference = "Stop"

Write-Host "=== Game Center Build Script ===" -ForegroundColor Cyan

# Check prerequisites
function Check-Prerequisites {
    Write-Host "`n[1/3] Checking prerequisites..." -ForegroundColor Yellow

    $node = Get-Command node -ErrorAction SilentlyContinue
    $npm = Get-Command npm -ErrorAction SilentlyContinue
    $cargo = Get-Command cargo -ErrorAction SilentlyContinue
    $rustc = Get-Command rustc -ErrorAction SilentlyContinue

    if (-not $node) { throw "Node.js no encontrado. Instala desde https://nodejs.org/" }
    if (-not $npm) { throw "npm no encontrado." }
    if (-not $cargo) { throw "Rust/Cargo no encontrado. Instala desde https://rustup.rs/" }
    if (-not $rustc) { throw "rustc no encontrado." }

    Write-Host "  Node.js: $((node -v))" -ForegroundColor Green
    Write-Host "  npm: $((npm -v))" -ForegroundColor Green
    Write-Host "  Rust: $((rustc --version))" -ForegroundColor Green
    Write-Host "  Cargo: $((cargo --version))" -ForegroundColor Green
}

# Install npm dependencies
function Install-NpmDeps {
    if ($SkipDeps) { return }

    Write-Host "`n[2/3] Installing npm dependencies..." -ForegroundColor Yellow
    & npm ci
    if ($LASTEXITCODE -ne 0) { throw "Fallo al instalar dependencias npm" }
    Write-Host "  Done" -ForegroundColor Green
}

# Build Tauri app
function Build-Tauri {
    Write-Host "`n[3/3] Building Tauri app..." -ForegroundColor Yellow

    if ($Dev) {
        Write-Host "  Modo desarrollo: npm run tauri dev" -ForegroundColor Cyan
        npm run tauri dev
    } else {
        Write-Host "  Modo producción: npm run tauri build" -ForegroundColor Cyan
        npm run tauri build

        Write-Host "`nBuild completado!" -ForegroundColor Green
        Write-Host "  Instalador (.msi): src-tauri/target/release/bundle/msi/" -ForegroundColor Cyan
        Write-Host "  Portable (.exe): src-tauri/target/release/bundle/nsis/" -ForegroundColor Cyan
        Write-Host "  Binario: src-tauri/target/release/game-center.exe" -ForegroundColor Cyan
    }
}

# Main
try {
    Check-Prerequisites
    Install-NpmDeps
    Build-Tauri
} catch {
    Write-Host "`nERROR: $_" -ForegroundColor Red
    # Pause only when not in CI (double-click scenario), like build.bat
    if (-not $env:CI) {
        Write-Host "`nPresione cualquier tecla para salir..." -ForegroundColor Yellow
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    }
    exit 1
}