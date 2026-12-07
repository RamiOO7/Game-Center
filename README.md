# Game Center

Launcher de juegos estilo PS5 minimalista, construido con **Tauri (Rust + React/TypeScript)**.

## Características

- **Detección automática** de juegos instalados (Steam, Epic, GOG, EA, Ubisoft, Battle.net, Microsoft Store)
- **Launcher ligero** - no afecta al rendimiento del juego
- **Tracking de horas** local por juego + total (SQLite en tu PC)
- **Datos 100% locales** - nada se envía a servidores
- **UI estilo PS5** - minimalista, cómoda para uso prolongado
- **Rendimiento nativo** - Rust backend, ~50-80MB RAM en idle (WebView2 + Rust)

## Requisitos

- **Node.js 18+** y **npm/pnpm/yarn**
- **Rust** (stable) - Windows: descarga e instala desde https://rustup.rs/ (ejecuta `rustup-init.exe`)
- **Windows 10/11** (detección de registro nativa)

## Instalación

```bash
cd game-center
npm install
```

## Desarrollo

```bash
npm run tauri dev
```

## Producción

```bash
npm run tauri build
```

Los instaladores (`.msi` y `.exe` NSIS) estarán en `src-tauri/target/release/bundle/`.

## Scripts de build (Windows)

```bash
# Batch (cmd)
build.bat

# PowerShell
.\build.ps1
```

Ambos scripts: comprueban prerrequisitos, instalan dependencias y compilan en modo producción (iconos ya generados y commiteados).

## Iconos de la app

Los iconos ya están generados y commiteados en `src-tauri/icons/`. Para regenerarlos (solo si modificas `icon.svg`):

```bash
npx tauri icon src-tauri/icons/icon.svg
```

Esto genera automáticamente todos los tamaños requeridos (PNG, ICO, ICNS, etc.) en `src-tauri/icons/`.

## Estructura

```
game-center/
├── src/                    # Frontend React + TypeScript
│   ├── components/         # Componentes UI
│   ├── styles.css          # Estilos (CSS variables, PS5 theme)
│   ├── App.tsx             # App principal
│   └── main.tsx            # Entry point
├── src-tauri/              # Backend Rust
│   ├── src/
│   │   ├── lib.rs          # Lógica principal (detección, DB, tracking)
│   │   └── main.rs         # Entry point
│   ├── Cargo.toml          # Dependencias Rust
│   ├── tauri.conf.json     # Config Tauri
│   └── icons/              # Iconos de la app
├── build.bat               # Build script (cmd)
├── build.ps1               # Build script (PowerShell)
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Detección de juegos

| Plataforma | Método | Lanzamiento |
|------------|--------|-------------|
| Steam | `libraryfolders.vdf` + `appmanifest_*.acf` | `steam://rungameid/<appid>` |
| Epic Games | Manifests en `%LOCALAPPDATA%\EpicGamesLauncher` | `com.epicgames.launcher://apps/<AppName>?action=launch` |
| GOG Galaxy | Registro `HKLM\SOFTWARE\WOW6432Node\GOG.com\Games` | `GalaxyClient.exe /command=runGame /gameId=<id>` (resuelto desde `HKLM\SOFTWARE\WOW6432Node\GOG.com\GalaxyClient\Path`, canonicalizado, validado dentro de carpeta Galaxy, gameId solo numérico, args separados en `Command::new`) |
| EA App | `%LOCALAPPDATA%\Electronic Arts\EA Desktop\Installed Games` | Directo `.exe` validado (algunos requieren cliente EA para DRM) |
| Ubisoft Connect | `%LOCALAPPDATA%\Ubisoft Game Launcher\games` | Directo `.exe` validado (ID numérico no disponible desde FS) |
| Battle.net | `%LOCALAPPDATA%\Battle.net` | Directo `.exe` validado (códigos de producto no derivables desde FS) |
| Microsoft Store | `C:\Program Files\WindowsApps` (requiere permisos) | `explorer.exe shell:AppsFolder\<PackageFamilyName>!<AppId>` (desde AppxManifest.xml) |
| Otros | `C:\Games`, `D:\Games`, `%USERPROFILE%\Games` | Directo `.exe` validado (puede ser launcher propio) |

> **Nota**: Battle.net usa `%LOCALAPPDATA%`. Microsoft Store requiere leer `AppxManifest.xml` para PFN+AppId. IDs en URLs se sanitizan (alfanumérico + `-_.`). Algunos launchers (Ubisoft, Battle.net) usan IDs que no se pueden derivar del FS; se usa `.exe` directo validado como fallback. GOG lanza vía `GalaxyClient.exe` cuando está disponible.

## Base de datos local

Ubicación: `%APPDATA%\Game Center\games.db` (SQLite)

Tablas:
- `games` - info del juego + horas totales + último jugado
- `play_sessions` - historial de sesiones (inicio, fin, duración)

## Tracking de tiempo

- Escanea procesos cada 5 segundos (vía `sysinfo`)
- Detecta juegos comparando **rutas canónicas** del ejecutable (robusto frente a renombrados)
- Inicia sesión automática al detectar lanzamiento
- Finaliza sesión cuando el proceso termina
- Actualiza `playtime_seconds` en tiempo real
- Persistencia en SQLite local (`%APPDATA%\Game Center\games.db`)

## Personalización

Colores (en `src/styles.css`):
```css
:root {
  --bg-primary: #121216;
  --bg-secondary: #1a1a20;
  --accent: #00d4aa;        /* Color principal PS5 */
  --accent-strong: #00e8bb;
  --fg-primary: #f0f0f5;
  --fg-secondary: #a0a0b0;
}
```

**Temas**: 13 temas integrados (PS5, Xbox, Steam, Cyberpunk, Dracula, Gruvbox, Nord, One Dark, Tokyo Night, Catppuccin, Solarized, High Contrast, Sepia) seleccionables en Ajustes.

## Seguridad

- **CSP estricta (producción)**: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: asset:; font-src 'self' data:; connect-src 'self';` — sin URL de desarrollo, usa protocolo `asset:` de Tauri
- **CSP desarrollo**: añade `ws://localhost:1421` a `connect-src` para HMR de Vite (puerto 1421, `strictPort: true` falla si ocupado)
- **Lanzamiento por `game_id` desde Rust**: El frontend invoca `launch_game(game_id)`; Rust busca en SQLite, valida y lanza. **El frontend nunca recibe ni envía rutas de archivos**.
- **Sin `opener:allow-open-path`**: Capabilities solo `opener:allow-open-url` con schemes exactos: `steam://*`, `com.epicgames.launcher://*`. Sin acceso a FS desde frontend.
- **Validación de ejecutable**: Para EA/Ubisoft/Battle.net/Other: existe, es `.exe`, ruta canónica dentro de `install_dir`, y `install_dir` dentro de carpetas conocidas (Steam, Epic, EA, Ubisoft, Battle.net, WindowsApps, C/D/E:/Games, `$USERPROFILE/Games`).
- **Sanitización de IDs**: IDs usados en URLs filtrados a alfanumérico + `-_.` antes de construir protocolos. PFN y AppId de Microsoft Store se validan por separado (alfanumérico + `._-`) y se unen con `!` solo al montar el argumento.
- **UWP launch real**: Microsoft Store usa `explorer.exe shell:AppsFolder\<PFN>!<AppId>` leyendo `AppxManifest.xml`.
- **Sin `plugin-shell`**: Usa `@tauri-apps/plugin-opener` para URLs; `shell:AppsFolder` via `explorer.exe` directo.
- **Fuentes locales**: Inter vía `@fontsource/inter` (sin CDN externo)
- **Protocolo `asset:`**: Scope a 12 carpetas de carátulas conocidas (sin `$HOME` redundante). No `**/*` genérico.

## Atajos de teclado

| Tecla | Acción |
|-------|--------|
| `Esc` | Cerrar modales / Desenfocar búsqueda / Saltar onboarding |
| `Tab` | Navegación por teclado |
| `Enter` | Lanzar juego seleccionado |
| `Ctrl+K` | Enfocar búsqueda |
| `1` / `2` / `3` | Navegar: Biblioteca / Estadísticas / Ajustes (se ignoran al escribir en la búsqueda) |

## Licencia

MIT - Úsalo libremente.