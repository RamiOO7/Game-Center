use rusqlite::OptionalExtension;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use once_cell::sync::Lazy;
use regex::Regex;
use rusqlite::{params, Connection, Result as SqliteResult};
use serde::{Deserialize, Serialize};
use sysinfo::System;
use tauri::{AppHandle, Manager};
use walkdir::WalkDir;

#[cfg(target_os = "windows")]
use winreg::enums::*;
#[cfg(target_os = "windows")]
use winreg::RegKey;

/// Sanitize for protocol URLs (allows dots for app IDs like com.example.game)
fn sanitize_for_protocol(s: &str) -> String {
    s.chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_' || *c == '.')
        .collect::<String>()
        .to_lowercase()
}

/// Validates PackageFamilyName and AppId for UWP launch (Windows allowed chars: alnum, ., _, -, and ! separator)
fn validate_uwp_identifiers(pfn: &str, app_id: &str) -> bool {
    let pfn_valid = pfn.chars().all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '_' || c == '-');
    let app_valid = app_id.chars().all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '_' || c == '-');
    pfn_valid && app_valid && !pfn.is_empty() && !app_id.is_empty()
}

/// Returns list of known game installation root folders (single source of truth)
fn get_known_game_folders() -> Vec<PathBuf> {
    let mut folders = Vec::new();

    #[cfg(target_os = "windows")]
    {
        // Steam
        if let Ok(hklm) = RegKey::predef(HKEY_LOCAL_MACHINE).open_subkey(r"SOFTWARE\WOW6432Node\Valve\Steam") {
            if let Ok(install_path) = hklm.get_value::<String, _>("InstallPath") {
                folders.push(PathBuf::from(install_path).join("steamapps").join("common"));
            }
        }
        if let Ok(hklm) = RegKey::predef(HKEY_LOCAL_MACHINE).open_subkey(r"SOFTWARE\Valve\Steam") {
            if let Ok(install_path) = hklm.get_value::<String, _>("InstallPath") {
                folders.push(PathBuf::from(install_path).join("steamapps").join("common"));
            }
        }

        // Epic, EA, Ubisoft, Battle.net
        if let Some(local_appdata) = dirs::data_local_dir() {
            folders.push(local_appdata.join("EpicGamesLauncher"));
            folders.push(local_appdata.join("Electronic Arts").join("EA Desktop").join("Installed Games"));
            folders.push(local_appdata.join("Ubisoft Game Launcher").join("games"));
            folders.push(local_appdata.join("Battle.net"));
        }

        // Program Files (WindowsApps)
        folders.push(PathBuf::from(r"C:\Program Files\WindowsApps"));
        folders.push(PathBuf::from(r"C:\Program Files (x86)\WindowsApps"));

        // Custom game folders
        folders.push(PathBuf::from(r"C:\Games"));
        folders.push(PathBuf::from(r"D:\Games"));
        folders.push(PathBuf::from(r"E:\Games"));

        // User Games folder - use USERPROFILE (Windows standard), not home_dir() which is redundant
        if let Some(userprofile) = std::env::var_os("USERPROFILE") {
            folders.push(PathBuf::from(userprofile).join("Games"));
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        if let Some(home) = dirs::home_dir() {
            folders.push(home.join(".steam/steam/steamapps/common"));
            folders.push(home.join(".local/share/Steam/steamapps/common"));
            folders.push(home.join("Games"));
        }
    }

    folders
}

// --- Types ---

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Game {
    pub id: String,
    pub name: String,
    pub executable_path: String,
    pub install_dir: String,
    pub source: GameSource,
    pub icon_path: Option<String>,
    pub last_played: Option<u64>,
    pub playtime_seconds: u64,
    pub is_running: bool,
    /// Launch command: protocol URL (steam://, epicgames://, etc.) or validated executable path
    pub launch_command: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq, Hash)]
#[serde(rename_all = "lowercase")]
pub enum GameSource {
    Steam,
    Epic,
    GOG,
    EA,
    Ubisoft,
    BattleNet,
    Microsoft,
    Other,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[allow(dead_code)]
pub struct PlaySession {
    pub game_id: String,
    pub start_time: u64,
    pub end_time: Option<u64>,
    pub duration_seconds: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GameStats {
    pub total_games: usize,
    pub total_playtime_seconds: u64,
    pub most_played: Option<Game>,
    pub recently_played: Vec<Game>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[allow(dead_code)]
pub struct GameWithSession {
    pub game: Game,
    pub current_session_start: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppSettings {
    pub app_name: String,
    pub theme: String,
    pub transparency: u8, // 0-100
    pub animations_enabled: bool,
    pub sidebar_width: u32,
    pub sidebar_expanded_width: u32,
    pub reduce_motion: bool,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            app_name: "Game Center".to_string(),
            theme: "ps5".to_string(),
            transparency: 85,
            animations_enabled: true,
            sidebar_width: 72,
            sidebar_expanded_width: 240,
            reduce_motion: false,
        }
    }
}

// --- Global State ---

static GAME_DB: Lazy<Arc<Mutex<Option<GameDatabase>>>> = Lazy::new(|| Arc::new(Mutex::new(None)));
static TRACKING_STATE: Lazy<Arc<Mutex<HashMap<String, TrackingInfo>>>> = Lazy::new(|| Arc::new(Mutex::new(HashMap::new())));

struct TrackingInfo {
    db_start_time: u64,
    session_id: i64,
}

struct GameDatabase {
    conn: Connection,
}

impl GameDatabase {
    fn new(app_handle: &AppHandle) -> SqliteResult<Self> {
        let path = app_handle
            .path()
            .app_data_dir()
            .expect("Failed to get app data dir")
            .join("games.db");

        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent).ok();
        }

        let conn = Connection::open(path)?;
        conn.execute(
            "CREATE TABLE IF NOT EXISTS games (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                executable_path TEXT NOT NULL,
                install_dir TEXT NOT NULL,
                source TEXT NOT NULL,
                icon_path TEXT,
                last_played INTEGER,
                playtime_seconds INTEGER DEFAULT 0,
                launch_command TEXT
            )",
            [],
        )?;

        conn.execute(
            "CREATE TABLE IF NOT EXISTS play_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                game_id TEXT NOT NULL,
                start_time INTEGER NOT NULL,
                end_time INTEGER,
                duration_seconds INTEGER DEFAULT 0,
                FOREIGN KEY(game_id) REFERENCES games(id)
            )",
            [],
        )?;

        conn.execute(
            "CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )",
            [],
        )?;

        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_sessions_game_id ON play_sessions(game_id)",
            [],
        )?;

        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_sessions_start_time ON play_sessions(start_time)",
            [],
        )?;

        Ok(Self { conn })
    }

    fn upsert_game(&self, game: &Game) -> SqliteResult<()> {
        self.conn.execute(
            "INSERT OR REPLACE INTO games (id, name, executable_path, install_dir, source, icon_path, last_played, playtime_seconds, launch_command)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            params![
                game.id,
                game.name,
                game.executable_path,
                game.install_dir,
                serde_json::to_string(&game.source).unwrap(),
                game.icon_path,
                game.last_played,
                game.playtime_seconds,
                game.launch_command,
            ],
        )?;
        Ok(())
    }

    fn get_all_games(&self) -> SqliteResult<Vec<Game>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, name, executable_path, install_dir, source, icon_path, last_played, playtime_seconds, launch_command FROM games ORDER BY name"
        )?;

        let games = stmt.query_map([], |row| {
            let source_str: String = row.get(4)?;
            let source: GameSource = serde_json::from_str(&source_str).unwrap_or(GameSource::Other);

            Ok(Game {
                id: row.get(0)?,
                name: row.get(1)?,
                executable_path: row.get(2)?,
                install_dir: row.get(3)?,
                source,
                icon_path: row.get(5)?,
                last_played: row.get(6)?,
                playtime_seconds: row.get(7)?,
                is_running: false,
                launch_command: row.get(8)?,
            })
        })?.collect::<SqliteResult<Vec<_>>>()?;

        Ok(games)
    }

    fn get_game(&self, id: &str) -> SqliteResult<Option<Game>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, name, executable_path, install_dir, source, icon_path, last_played, playtime_seconds, launch_command FROM games WHERE id = ?1"
        )?;

        let game = stmt.query_row([id], |row| {
            let source_str: String = row.get(4)?;
            let source: GameSource = serde_json::from_str(&source_str).unwrap_or(GameSource::Other);

            Ok(Game {
                id: row.get(0)?,
                name: row.get(1)?,
                executable_path: row.get(2)?,
                install_dir: row.get(3)?,
                source,
                icon_path: row.get(5)?,
                last_played: row.get(6)?,
                playtime_seconds: row.get(7)?,
                is_running: false,
                launch_command: row.get(8)?,
            })
        }).optional()?;

        Ok(game)
    }

    fn update_playtime(&self, game_id: &str, additional_seconds: u64, last_played: u64) -> SqliteResult<()> {
        self.conn.execute(
            "UPDATE games SET playtime_seconds = playtime_seconds + ?1, last_played = ?2 WHERE id = ?3",
            params![additional_seconds, last_played, game_id],
        )?;
        Ok(())
    }

    fn start_session(&self, game_id: &str, start_time: u64) -> SqliteResult<i64> {
        self.conn.execute(
            "INSERT INTO play_sessions (game_id, start_time) VALUES (?1, ?2)",
            params![game_id, start_time],
        )?;
        Ok(self.conn.last_insert_rowid())
    }

    fn end_session(&self, session_id: i64, end_time: u64, duration: u64) -> SqliteResult<()> {
        self.conn.execute(
            "UPDATE play_sessions SET end_time = ?1, duration_seconds = ?2 WHERE id = ?3",
            params![end_time, duration, session_id],
        )?;
        Ok(())
    }

    fn get_total_playtime(&self) -> SqliteResult<u64> {
        let mut stmt = self.conn.prepare("SELECT COALESCE(SUM(playtime_seconds), 0) FROM games")?;
        let total: u64 = stmt.query_row([], |row| row.get(0))?;
        Ok(total)
    }

    fn get_recently_played(&self, limit: usize) -> SqliteResult<Vec<Game>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, name, executable_path, install_dir, source, icon_path, last_played, playtime_seconds, launch_command
             FROM games WHERE last_played IS NOT NULL ORDER BY last_played DESC LIMIT ?1"
        )?;

        let games = stmt.query_map([limit], |row| {
            let source_str: String = row.get(4)?;
            let source: GameSource = serde_json::from_str(&source_str).unwrap_or(GameSource::Other);

            Ok(Game {
                id: row.get(0)?,
                name: row.get(1)?,
                executable_path: row.get(2)?,
                install_dir: row.get(3)?,
                source,
                icon_path: row.get(5)?,
                last_played: row.get(6)?,
                playtime_seconds: row.get(7)?,
                is_running: false,
                launch_command: row.get(8)?,
            })
        })?.collect::<SqliteResult<Vec<_>>>()?;

        Ok(games)
    }

    fn get_most_played(&self) -> SqliteResult<Option<Game>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, name, executable_path, install_dir, source, icon_path, last_played, playtime_seconds, launch_command
             FROM games WHERE playtime_seconds > 0 ORDER BY playtime_seconds DESC LIMIT 1"
        )?;

        let game = stmt.query_row([], |row| {
            let source_str: String = row.get(4)?;
            let source: GameSource = serde_json::from_str(&source_str).unwrap_or(GameSource::Other);

            Ok(Game {
                id: row.get(0)?,
                name: row.get(1)?,
                executable_path: row.get(2)?,
                install_dir: row.get(3)?,
                source,
                icon_path: row.get(5)?,
                last_played: row.get(6)?,
                playtime_seconds: row.get(7)?,
                launch_command: row.get(8)?,
                is_running: false,
            })
        }).optional()?;

        Ok(game)
    }

    fn delete_game(&self, id: &str) -> SqliteResult<()> {
        self.conn.execute("DELETE FROM games WHERE id = ?1", params![id])?;
        self.conn.execute("DELETE FROM play_sessions WHERE game_id = ?1", params![id])?;
        Ok(())
    }

    fn get_settings(&self) -> SqliteResult<AppSettings> {
        let mut stmt = self.conn.prepare("SELECT key, value FROM settings")?;
        let rows = stmt.query_map([], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
        })?.collect::<SqliteResult<Vec<_>>>()?;

        let mut settings = AppSettings::default();
        for (key, value) in rows {
            match key.as_str() {
                "app_name" => settings.app_name = value,
                "theme" => settings.theme = value,
                "transparency" => settings.transparency = value.parse().unwrap_or(85),
                "animations_enabled" => settings.animations_enabled = value.parse().unwrap_or(true),
                "sidebar_width" => settings.sidebar_width = value.parse().unwrap_or(72),
                "sidebar_expanded_width" => settings.sidebar_expanded_width = value.parse().unwrap_or(240),
                "reduce_motion" => settings.reduce_motion = value.parse().unwrap_or(false),
                _ => {}
            }
        }
        Ok(settings)
    }

    fn set_setting(&self, key: &str, value: &str) -> SqliteResult<()> {
        self.conn.execute(
            "INSERT OR REPLACE INTO settings (key, value) VALUES (?1, ?2)",
            params![key, value],
        )?;
        Ok(())
    }
}

// --- Game Detection ---

fn detect_steam_games() -> Vec<Game> {
    let mut games = Vec::new();

    #[cfg(target_os = "windows")]
    {
        if let Ok(hklm) = RegKey::predef(HKEY_LOCAL_MACHINE).open_subkey(r"SOFTWARE\WOW6432Node\Valve\Steam") {
            if let Ok(install_path) = hklm.get_value::<String, _>("InstallPath") {
                let steam_path = PathBuf::from(install_path);
                games.extend(scan_steam_library(&steam_path));

                let library_vdf = steam_path.join("steamapps").join("libraryfolders.vdf");
                if library_vdf.exists() {
                    if let Ok(content) = std::fs::read_to_string(&library_vdf) {
                        for line in content.lines() {
                            if line.contains("\"path\"") {
                                if let Some(path_str) = extract_vdf_value(line) {
                                    let lib_path = PathBuf::from(path_str).join("steamapps");
                                    games.extend(scan_steam_library(&lib_path));
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let home = dirs::home_dir().unwrap_or_default();
        let steam_paths = vec![
            home.join(".steam/steam"),
            home.join(".local/share/Steam"),
        ];
        for path in steam_paths {
            games.extend(scan_steam_library(&path));
        }
    }

    games
}

fn scan_steam_library(steamapps: &Path) -> Vec<Game> {
    let mut games = Vec::new();

    if !steamapps.exists() {
        return games;
    }

    for entry in WalkDir::new(steamapps).max_depth(2).into_iter().filter_map(|e| e.ok()) {
        let path = entry.path();
        if path.extension().map_or(false, |e| e == "acf") {
            if let Ok(content) = std::fs::read_to_string(path) {
                let mut app_id = String::new();
                let mut name = String::new();
                let mut install_dir = String::new();

                for line in content.lines() {
                    let line = line.trim();
                    if line.starts_with("\"appid\"") {
                        app_id = extract_vdf_value(line).unwrap_or_default();
                    } else if line.starts_with("\"name\"") {
                        name = extract_vdf_value(line).unwrap_or_default();
                    } else if line.starts_with("\"installdir\"") {
                        install_dir = extract_vdf_value(line).unwrap_or_default();
                    }
                }

                if !app_id.is_empty() && !name.is_empty() && !install_dir.is_empty() {
                    let install_path = steamapps.join("common").join(&install_dir);
                    if let Some(exe) = find_main_executable(&install_path) {
                        let icon = find_game_icon(&install_path);
                        games.push(Game {
                            id: format!("steam_{}", app_id),
                            name,
                            executable_path: exe.to_string_lossy().to_string(),
                            install_dir: install_path.to_string_lossy().to_string(),
                            source: GameSource::Steam,
                            icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                            last_played: None,
                            playtime_seconds: 0,
                            is_running: false,
                            launch_command: Some(format!("steam://rungameid/{}", app_id)),
                        });
                    }
                }
            }
        }
    }

    games
}

fn extract_vdf_value(line: &str) -> Option<String> {
    let re = Regex::new(r#""[^"]+"\s+"([^"]*)""#).ok()?;
    re.captures(line.trim()).and_then(|c| c.get(1)).map(|m| m.as_str().to_string())
}

fn find_main_executable(dir: &Path) -> Option<PathBuf> {
    let exes: Vec<_> = WalkDir::new(dir)
        .max_depth(3)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter(|e| e.path().extension().map_or(false, |ext| ext == "exe"))
        .collect();

    if exes.is_empty() {
        return None;
    }

    let preferred = ["launcher", "game", "play", "start"];
    for pref in &preferred {
        for exe in &exes {
            let name = exe.path().file_stem()?.to_string_lossy().to_lowercase();
            if name.contains(pref) {
                return Some(exe.path().to_path_buf());
            }
        }
    }

    exes.into_iter().min_by_key(|e| e.path().components().count()).map(|e| e.path().to_path_buf())
}

fn find_game_icon(dir: &Path) -> Option<PathBuf> {
    let icons: Vec<_> = WalkDir::new(dir)
        .max_depth(3)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.path().extension().map_or(false, |ext| {
                matches!(ext.to_str().unwrap_or("").to_lowercase().as_str(), "ico" | "png" | "jpg" | "jpeg")
            })
        })
        .collect();

    icons.into_iter().min_by_key(|e| e.path().components().count()).map(|e| e.path().to_path_buf())
}

fn detect_epic_games() -> Vec<Game> {
    let mut games = Vec::new();

    #[cfg(target_os = "windows")]
    {
        let manifest_dir = dirs::data_local_dir()
            .unwrap_or_default()
            .join("EpicGamesLauncher/Saved/Manifests");

        if manifest_dir.exists() {
            for entry in WalkDir::new(&manifest_dir).into_iter().filter_map(|e| e.ok()) {
                let path = entry.path();
                if path.extension().map_or(false, |e| e == "item") {
                    if let Ok(content) = std::fs::read_to_string(path) {
                        if let Ok(json) = serde_json::from_str::<serde_json::Value>(&content) {
                            if let (Some(name), Some(install_path), Some(launch_exe), Some(app_name)) = (
                                json.get("DisplayName").and_then(|v| v.as_str()),
                                json.get("InstallLocation").and_then(|v| v.as_str()),
                                json.get("LaunchExecutable").and_then(|v| v.as_str()),
                                json.get("AppName").and_then(|v| v.as_str()),
                            ) {
                                let exe_path = PathBuf::from(install_path).join(launch_exe);
                                if exe_path.exists() {
                                    let icon = find_game_icon(Path::new(install_path));
                                    let id = format!("epic_{}", app_name);
                                    games.push(Game {
                                        id,
                                        name: name.to_string(),
                                        executable_path: exe_path.to_string_lossy().to_string(),
                                        install_dir: install_path.to_string(),
                                        source: GameSource::Epic,
                                        icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                                        last_played: None,
                                        playtime_seconds: 0,
                                        is_running: false,
                                        launch_command: Some(format!("com.epicgames.launcher://apps/{}?action=launch", app_name)),
                                    });
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    games
}

fn detect_gog_games() -> Vec<Game> {
    let mut games = Vec::new();

    #[cfg(target_os = "windows")]
    {
        if let Ok(hklm) = RegKey::predef(HKEY_LOCAL_MACHINE).open_subkey(r"SOFTWARE\WOW6432Node\GOG.com\Games") {
            for subkey_name in hklm.enum_keys().filter_map(|k| k.ok()) {
                if let Ok(subkey) = hklm.open_subkey(&subkey_name) {
                    if let (Ok(name), Ok(path), Ok(exe)) = (
                        subkey.get_value::<String, _>("GameName"),
                        subkey.get_value::<String, _>("Path"),
                        subkey.get_value::<String, _>("Exe"),
                    ) {
                        let exe_path = PathBuf::from(&path).join(&exe);
                        if exe_path.exists() {
                            let icon = find_game_icon(Path::new(&path));
                            let safe_id = sanitize_for_protocol(&subkey_name);
                            // Extract numeric game ID for GalaxyClient.exe
                            let game_id = extract_gog_game_id(&subkey_name);
                            // Store launch info: if GalaxyClient.exe found, use special format
                            let launch_cmd = game_id.and_then(|id| {
                                find_galaxy_client().map(|client| format!("gog-galaxy://{}|{}", client.to_string_lossy(), id))
                            });
                            games.push(Game {
                                id: format!("gog_{}", safe_id),
                                name,
                                executable_path: exe_path.to_string_lossy().to_string(),
                                install_dir: path,
                                source: GameSource::GOG,
                                icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                                last_played: None,
                                playtime_seconds: 0,
                                is_running: false,
                                launch_command: launch_cmd,
                            });
                        }
                    }
                }
            }
        }
    }

    games
}

/// Attempts to locate GalaxyClient.exe from GOG registry and validate it
#[cfg(target_os = "windows")]
fn find_galaxy_client() -> Option<PathBuf> {
    use winreg::enums::*;
    use winreg::RegKey;

    // Try to get Galaxy install path from registry
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let galaxy_path = hklm
        .open_subkey(r"SOFTWARE\WOW6432Node\GOG.com\GalaxyClient")
        .or_else(|_| hklm.open_subkey(r"SOFTWARE\GOG.com\GalaxyClient"))
        .ok()?
        .get_value::<String, _>("Path")
        .ok()?;

    let client_path = PathBuf::from(&galaxy_path).join("GalaxyClient.exe");

    // Validate: must exist and be within the Galaxy install folder
    if client_path.exists() {
        if let (Ok(client_canon), Ok(galaxy_canon)) = (client_path.canonicalize(), PathBuf::from(&galaxy_path).canonicalize()) {
            if client_canon.starts_with(&galaxy_canon) {
                return Some(client_canon);
            }
        }
    }
    None
}

#[cfg(not(target_os = "windows"))]
fn find_galaxy_client() -> Option<PathBuf> {
    None
}

/// Extracts numeric game ID from GOG registry key (e.g., "1234567890")
fn extract_gog_game_id(subkey_name: &str) -> Option<String> {
    // GOG registry keys are typically numeric app IDs
    let digits: String = subkey_name.chars().filter(|c| c.is_ascii_digit()).collect();
    if !digits.is_empty() {
        Some(digits)
    } else {
        None
    }
}

fn detect_ea_games() -> Vec<Game> {
    let mut games = Vec::new();

    #[cfg(target_os = "windows")]
    {
        let ea_dir = dirs::data_local_dir()
            .unwrap_or_default()
            .join("Electronic Arts/EA Desktop/Installed Games");

        if ea_dir.exists() {
            for entry in WalkDir::new(&ea_dir).max_depth(2).into_iter().filter_map(|e| e.ok()) {
                let path = entry.path();
                if path.extension().map_or(false, |e| e == "exe") {
                    let name = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
                    let install_dir = path.parent().unwrap_or(&ea_dir).to_path_buf();
                    let icon = find_game_icon(&install_dir);
                    games.push(Game {
                        id: format!("ea_{}", name.replace(' ', "_").to_lowercase()),
                        name,
                        executable_path: path.to_string_lossy().to_string(),
                        install_dir: install_dir.to_string_lossy().to_string(),
                        source: GameSource::EA,
                        icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                        last_played: None,
                        playtime_seconds: 0,
                        is_running: false,
                        launch_command: None,
                    });
                }
            }
        }
    }

    games
}

fn detect_ubisoft_games() -> Vec<Game> {
    let mut games = Vec::new();

    #[cfg(target_os = "windows")]
    {
        let ubi_dir = dirs::data_local_dir()
            .unwrap_or_default()
            .join("Ubisoft Game Launcher/games");

        if ubi_dir.exists() {
            for entry in WalkDir::new(&ubi_dir).max_depth(3).into_iter().filter_map(|e| e.ok()) {
                let path = entry.path();
                if path.extension().map_or(false, |e| e == "exe") {
                    let name = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
                    let safe_name = sanitize_for_protocol(&name);
                    // uplay://launch/<numeric_id>/0 requires numeric game ID from Ubisoft manifests
                    // Not derivable from filesystem; launch_command = None falls back to validated .exe
                    let install_dir = path.parent().unwrap_or(&ubi_dir).to_path_buf();
                    let icon = find_game_icon(&install_dir);
                    games.push(Game {
                        id: format!("ubi_{}", safe_name),
                        name,
                        executable_path: path.to_string_lossy().to_string(),
                        install_dir: install_dir.to_string_lossy().to_string(),
                        source: GameSource::Ubisoft,
                        icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                        last_played: None,
                        playtime_seconds: 0,
                        is_running: false,
                        launch_command: None,
                    });
                }
            }
        }
    }

    games
}

fn detect_battlenet_games() -> Vec<Game> {
    let mut games = Vec::new();

    #[cfg(target_os = "windows")]
    {
        // Battle.net installs games in %LOCALAPPDATA%\Battle.net (not %APPDATA%)
        let bnet_dir = dirs::data_local_dir()
            .unwrap_or_default()
            .join("Battle.net");

        if bnet_dir.exists() {
            for entry in WalkDir::new(&bnet_dir).max_depth(3).into_iter().filter_map(|e| e.ok()) {
                let path = entry.path();
                if path.extension().map_or(false, |e| e == "exe") {
                    let name = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
                    let safe_name = sanitize_for_protocol(&name);
                    // battlenet://<product_code> requires product codes (wow, d3, s1, s2, prometheus, etc.)
                    // Not derivable from filesystem; launch_command = None falls back to validated .exe
                    // Note: Some Battle.net games require the client for DRM/overlay
                    let install_dir = path.parent().unwrap_or(&bnet_dir).to_path_buf();
                    let icon = find_game_icon(&install_dir);
                    games.push(Game {
                        id: format!("bnet_{}", safe_name),
                        name,
                        executable_path: path.to_string_lossy().to_string(),
                        install_dir: install_dir.to_string_lossy().to_string(),
                        source: GameSource::BattleNet,
                        icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                        last_played: None,
                        playtime_seconds: 0,
                        is_running: false,
                        launch_command: None,
                    });
                }
            }
        }
    }

    games
}

fn detect_microsoft_store_games() -> Vec<Game> {
    let mut games = Vec::new();

    #[cfg(target_os = "windows")]
    {
        let windows_apps = PathBuf::from(r"C:\Program Files\WindowsApps");
        // WindowsApps requires special permissions; skip silently if inaccessible
        if windows_apps.exists() && windows_apps.read_dir().is_ok() {
            for entry in WalkDir::new(&windows_apps).max_depth(3).into_iter().filter_map(|e| e.ok()) {
                let path = entry.path();
                if path.extension().map_or(false, |e| e == "exe") {
                    let name = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
                    if !name.is_empty() && !name.starts_with("Windows") {
                        let install_dir = path.parent().unwrap_or(&windows_apps).to_path_buf();
                        // Try to find AppxManifest.xml to get PackageFamilyName and AppId
                        let (pfn, app_id) = find_uwp_app_info(&install_dir);
                        let launch_cmd = if let (Some(pfn), Some(app_id)) = (pfn, app_id) {
                            // Validate UWP identifiers before constructing launch command
                            if validate_uwp_identifiers(&pfn, &app_id) {
                                // Launch UWP app via shell:AppsFolder\<PackageFamilyName>!<AppId>
                                Some(format!("shell:AppsFolder\\{}!{}", pfn, app_id))
                            } else {
                                None
                            }
                        } else {
                            // No manifest found - UWP apps cannot be launched directly via .exe
                            // launch_command = None; user will see error if they try to launch
                            None
                        };
                        let icon = find_game_icon(&install_dir);
                        games.push(Game {
                            id: format!("ms_{}", name.replace(' ', "_").to_lowercase()),
                            name,
                            executable_path: path.to_string_lossy().to_string(),
                            install_dir: install_dir.to_string_lossy().to_string(),
                            source: GameSource::Microsoft,
                            icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                            last_played: None,
                            playtime_seconds: 0,
                            is_running: false,
                            launch_command: launch_cmd,
                        });
                    }
                }
            }
        }
    }

    games
}

/// Attempts to read AppxManifest.xml to extract PackageFamilyName and AppId for UWP launch
fn find_uwp_app_info(install_dir: &Path) -> (Option<String>, Option<String>) {
    // Look for AppxManifest.xml in the package directory (parent of the exe directory)
    let package_dir = match install_dir.parent() {
        Some(p) => p,
        None => return (None, None),
    };
    let manifest_path = package_dir.join("AppxManifest.xml");
    if !manifest_path.exists() {
        return (None, None);
    }

    let content = match std::fs::read_to_string(&manifest_path) {
        Ok(c) => c,
        Err(_) => return (None, None),
    };
    // Simple XML parsing for Package/Identity@Name (PackageFamilyName) and Applications/Application@Id
    let pfn = extract_xml_attr(&content, "Identity", "Name");
    let app_id = extract_xml_attr(&content, "Application", "Id");
    (pfn, app_id)
}

fn extract_xml_attr(content: &str, element: &str, attr: &str) -> Option<String> {
    // Simple regex-based extraction (not a full XML parser, but sufficient for AppxManifest)
    let pattern = format!(r#"<{}[^>]*\b{}\s*=\s*"([^"]+)""#, regex::escape(element), regex::escape(attr));
    let re = Regex::new(&pattern).ok()?;
    re.captures(content).and_then(|c| c.get(1)).map(|m| m.as_str().to_string())
}

fn detect_other_games() -> Vec<Game> {
    let mut games = Vec::new();

    let common_dirs = vec![
        dirs::data_dir().unwrap_or_default().join("Games"),
        dirs::home_dir().unwrap_or_default().join("Games"),
        PathBuf::from(r"C:\Games"),
        PathBuf::from(r"D:\Games"),
    ];

    for dir in common_dirs {
        if !dir.exists() {
            continue;
        }
        for entry in WalkDir::new(&dir).max_depth(3).into_iter().filter_map(|e| e.ok()) {
            let path = entry.path();
            if path.extension().map_or(false, |e| e == "exe") {
                let name = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
                let install_dir = path.parent().unwrap_or(&dir).to_path_buf();
                let icon = find_game_icon(&install_dir);
                games.push(Game {
                    id: format!("other_{}", name.replace(' ', "_").to_lowercase()),
                    name,
                    executable_path: path.to_string_lossy().to_string(),
                    install_dir: install_dir.to_string_lossy().to_string(),
                    source: GameSource::Other,
                    icon_path: icon.map(|p| p.to_string_lossy().to_string()),
                    last_played: None,
                    playtime_seconds: 0,
                    is_running: false,
                    launch_command: None,
                });
            }
        }
    }

    games
}

fn detect_all_games() -> Vec<Game> {
    let mut all_games = Vec::new();
    all_games.extend(detect_steam_games());
    all_games.extend(detect_epic_games());
    all_games.extend(detect_gog_games());
    all_games.extend(detect_ea_games());
    all_games.extend(detect_ubisoft_games());
    all_games.extend(detect_battlenet_games());
    all_games.extend(detect_microsoft_store_games());
    all_games.extend(detect_other_games());

    let mut seen = std::collections::HashSet::new();
    all_games.retain(|g| seen.insert(g.executable_path.clone()));
    all_games.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    all_games
}

// --- Playtime Tracking ---

fn get_running_processes() -> Vec<(u32, String)> {
    let mut sys = System::new();
    sys.refresh_processes();

    let mut processes = Vec::new();
    for (pid, process) in sys.processes() {
        if let Some(exe) = process.exe() {
            processes.push((pid.as_u32(), exe.to_string_lossy().to_string()));
        }
    }
    processes
}

fn check_game_running(game: &Game) -> Option<u32> {
    let game_exe = Path::new(&game.executable_path)
        .canonicalize()
        .unwrap_or_else(|_| Path::new(&game.executable_path).to_path_buf());

    for (pid, exe) in get_running_processes() {
        let running_exe = Path::new(&exe);
        if let Ok(running_canon) = running_exe.canonicalize() {
            if running_canon == game_exe {
                return Some(pid);
            }
        }
        // Fallback: compare case-insensitive absolute paths
        if running_exe.is_absolute() && exe.eq_ignore_ascii_case(&game.executable_path) {
            return Some(pid);
        }
    }
    None
}

// --- Tauri Commands ---

#[tauri::command]
async fn scan_games(_app: AppHandle) -> Result<Vec<Game>, String> {
    let games = detect_all_games();

    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            for game in &games {
                if let Ok(existing) = db.get_game(&game.id) {
                    if let Some(existing_game) = existing {
                        let mut updated = game.clone();
                        updated.last_played = existing_game.last_played;
                        updated.playtime_seconds = existing_game.playtime_seconds;
                        db.upsert_game(&updated).ok();
                    } else {
                        db.upsert_game(game).ok();
                    }
                } else {
                    db.upsert_game(game).ok();
                }
            }
        }
    }

    Ok(games)
}

#[tauri::command]
async fn get_games(_app: AppHandle) -> Result<Vec<Game>, String> {
    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            return db.get_all_games().map_err(|e| e.to_string());
        }
    }
    Ok(Vec::new())
}

#[tauri::command]
async fn launch_game(_app: AppHandle, game_id: String) -> Result<(), String> {
    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            if let Ok(Some(game)) = db.get_game(&game_id) {
                let start_time = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs();
                let session_id = db.start_session(&game_id, start_time).map_err(|e| e.to_string())?;

                let mut tracking = TRACKING_STATE.lock().unwrap();
                tracking.insert(game_id.clone(), TrackingInfo {
                    db_start_time: start_time,
                    session_id,
                });

                // Use launch_command (protocol URL) if available, otherwise validate and use executable_path
                let launch_result = if let Some(launch_cmd) = &game.launch_command {
                    launch_via_protocol(launch_cmd).map_err(|e| e.to_string())
                } else {
                    // Validate executable_path is within known game folders before launching
                    let exe_path = Path::new(&game.executable_path);
                    let install_dir = Path::new(&game.install_dir);

                    if !validate_game_executable(exe_path, install_dir) {
                        return Err("Executable path validation failed: not in known game folder".to_string());
                    }

                    #[cfg(target_os = "windows")]
                    {
                        use std::os::windows::process::CommandExt;
                        use std::process::Command;
                        const CREATE_NO_WINDOW: u32 = 0x08000000;
                        Command::new(exe_path)
                            .current_dir(install_dir)
                            .creation_flags(CREATE_NO_WINDOW)
                            .spawn()
                            .map_err(|e| e.to_string())
                            .map(|_| ())
                    }

                    #[cfg(not(target_os = "windows"))]
                    {
                        use std::process::Command;
                        Command::new(exe_path)
                            .current_dir(install_dir)
                            .spawn()
                            .map_err(|e| e.to_string())
                            .map(|_| ())
                    }
                };

                // Provide clear error messages for launchers that may require their client
                if let Err(e) = launch_result {
                    let source_msg = match game.source {
                        GameSource::Ubisoft => " (Ubisoft Connect games may require the launcher to be running for DRM/overlay)",
                        GameSource::BattleNet => " (Battle.net games may require the launcher to be running for DRM/overlay)",
                        GameSource::EA => " (EA App games may require the EA Desktop client for DRM)",
                        _ => "",
                    };
                    return Err(format!("Failed to launch game: {}{}", e, source_msg));
                }

                return Ok(());
            }
        }
    }
    Err("Game not found".to_string())
}

/// Launch a game via protocol URL, shell command, or GalaxyClient.exe
fn launch_via_protocol(launch_cmd: &str) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        // Handle shell:AppsFolder\... for UWP apps
        if launch_cmd.starts_with("shell:AppsFolder\\") {
            use std::process::Command;
            Command::new("explorer.exe")
                .arg(launch_cmd)
                .spawn()
                .map_err(|e| e.to_string())?;
            return Ok(());
        }

        // Handle GOG GalaxyClient.exe launch: gog-galaxy://<client_path>|<game_id>
        if launch_cmd.starts_with("gog-galaxy://") {
            use std::process::Command;
            let payload = &launch_cmd["gog-galaxy://".len()..];
            if let Some((client_path, game_id)) = payload.split_once('|') {
                // Validate client_path is a valid GalaxyClient.exe path
                let client = PathBuf::from(client_path);
                if client.exists() && client.file_name().map_or(false, |n| n == "GalaxyClient.exe") {
                    // game_id should be numeric only
                    if game_id.chars().all(|c| c.is_ascii_digit()) && !game_id.is_empty() {
                        Command::new(&client)
                            .arg("/command=runGame")
                            .arg(format!("/gameId={}", game_id))
                            .spawn()
                            .map_err(|e| e.to_string())?;
                        return Ok(());
                    }
                }
            }
            return Err("Invalid GOG Galaxy launch command".to_string());
        }
    }

    // For all other protocols (steam://, epicgames://), use tauri opener
    tauri_plugin_opener::open_url(launch_cmd, None::<&str>)
        .map_err(|e| e.to_string())
}

/// Validates that an executable is within known game installation folders
fn validate_game_executable(exe_path: &Path, install_dir: &Path) -> bool {
    // Must exist and be a file
    if !exe_path.exists() || !exe_path.is_file() {
        return false;
    }

    // Must be .exe on Windows
    #[cfg(target_os = "windows")]
    {
        if exe_path.extension().map_or(true, |ext| ext != "exe") {
            return false;
        }
    }

    // Canonicalize paths for comparison
    let exe_canon = exe_path.canonicalize().ok();
    let install_canon = install_dir.canonicalize().ok();

    let (Some(exe_canon), Some(install_canon)) = (exe_canon, install_canon) else {
        return false;
    };

    // Executable must be within the game's install directory
    if !exe_canon.starts_with(&install_canon) {
        return false;
    }

    // Additional check: install_dir must be within known game folders
    let known_folders = get_known_game_folders();
    for known in known_folders {
        if let Ok(known_canon) = known.canonicalize() {
            if install_canon.starts_with(&known_canon) {
                return true;
            }
        }
    }

    false
}

#[tauri::command]
async fn update_playtime_tracking(_app: AppHandle) -> Result<Vec<Game>, String> {
    let mut updated_games = Vec::new();
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs();

    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            let mut tracking = TRACKING_STATE.lock().unwrap();
            let games = db.get_all_games().map_err(|e| e.to_string())?;

            for mut game in games {
                let was_running = game.is_running;
                let is_running = check_game_running(&game).is_some();
                game.is_running = is_running;

                if is_running && !was_running {
                    if !tracking.contains_key(&game.id) {
                        let start_time = now;
                        let session_id = db.start_session(&game.id, start_time).map_err(|e| e.to_string())?;
                        tracking.insert(game.id.clone(), TrackingInfo {
                            db_start_time: start_time,
                            session_id,
                        });
                    }
                } else if !is_running && was_running {
                    if let Some(info) = tracking.remove(&game.id) {
                        let duration = now.saturating_sub(info.db_start_time);
                        db.end_session(info.session_id, now, duration).map_err(|e| e.to_string())?;
                        db.update_playtime(&game.id, duration, now).map_err(|e| e.to_string())?;
                        game.playtime_seconds = game.playtime_seconds.saturating_add(duration);
                        game.last_played = Some(now);
                    }
                } else if is_running {
                    if let Some(info) = tracking.get(&game.id) {
                        let duration = now.saturating_sub(info.db_start_time);
                        game.playtime_seconds = game.playtime_seconds.saturating_add(duration);
                    }
                }

                if game.is_running != was_running || game.playtime_seconds > 0 {
                    db.upsert_game(&game).ok();
                    updated_games.push(game);
                }
            }
        }
    }

    Ok(updated_games)
}

#[tauri::command]
async fn get_stats(_app: AppHandle) -> Result<GameStats, String> {
    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            let total_games = db.get_all_games().map_err(|e| e.to_string())?.len();
            let total_playtime = db.get_total_playtime().map_err(|e| e.to_string())?;
            let most_played = db.get_most_played().map_err(|e| e.to_string())?;
            let recently_played = db.get_recently_played(5).map_err(|e| e.to_string())?;

            return Ok(GameStats {
                total_games,
                total_playtime_seconds: total_playtime,
                most_played,
                recently_played,
            });
        }
    }
    Ok(GameStats {
        total_games: 0,
        total_playtime_seconds: 0,
        most_played: None,
        recently_played: Vec::new(),
    })
}

#[tauri::command]
async fn remove_game(_app: AppHandle, game_id: String) -> Result<(), String> {
    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            db.delete_game(&game_id).map_err(|e| e.to_string())?;
            TRACKING_STATE.lock().unwrap().remove(&game_id);
            return Ok(());
        }
    }
    Err("Failed to remove game".to_string())
}

#[tauri::command]
async fn minimize_window(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        window.minimize().map_err(|e| e.to_string())
    } else {
        Err("Window not found".to_string())
    }
}

#[tauri::command]
async fn close_window(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        window.close().map_err(|e| e.to_string())
    } else {
        Err("Window not found".to_string())
    }
}

#[tauri::command]
async fn get_settings(_app: AppHandle) -> Result<AppSettings, String> {
    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            return db.get_settings().map_err(|e| e.to_string());
        }
    }
    Ok(AppSettings::default())
}

#[tauri::command]
async fn set_setting(_app: AppHandle, key: String, value: String) -> Result<(), String> {
    if let Ok(db_guard) = GAME_DB.lock() {
        if let Some(db) = db_guard.as_ref() {
            db.set_setting(&key, &value).map_err(|e| e.to_string())?;
            return Ok(());
        }
    }
    Err("Failed to save setting".to_string())
}

// --- Tauri Setup ---

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            let db = GameDatabase::new(app.handle()).map_err(|e| e.to_string())?;
            *GAME_DB.lock().unwrap() = Some(db);

            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let mut interval = tokio::time::interval(Duration::from_secs(5));
                loop {
                    interval.tick().await;
                    let _ = update_playtime_tracking(handle.clone()).await;
                }
            });

            if let Some(window) = app.get_webview_window("main") {
                window.show().ok();
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            scan_games,
            get_games,
            launch_game,
            update_playtime_tracking,
            get_stats,
            remove_game,
            minimize_window,
            close_window,
            get_settings,
            set_setting,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}