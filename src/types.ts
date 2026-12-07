export type GameSource =
  | 'steam'
  | 'epic'
  | 'gog'
  | 'ea'
  | 'ubisoft'
  | 'battlenet'
  | 'microsoft'
  | 'other'

export interface Game {
  id: string
  name: string
  executable_path: string
  install_dir: string
  source: GameSource
  icon_path: string | null
  last_played: number | null
  playtime_seconds: number
  is_running: boolean
}

export interface PlaySession {
  game_id: string
  start_time: number
  end_time: number | null
  duration_seconds: number
}

export interface GameStats {
  total_games: number
  total_playtime_seconds: number
  most_played: Game | null
  recently_played: Game[]
}

export interface AppSettings {
  app_name: string
  theme: string
  transparency: number
  animations_enabled: boolean
  sidebar_width: number
  sidebar_expanded_width: number
  reduce_motion: boolean
}

export type ThemeId =
  | 'ps5'
  | 'glass-neon'
  | 'steam'
  | 'xbox'
  | 'nintendo'
  | 'cyberpunk'
  | 'retro'
  | 'minimal-dark'
  | 'minimal-light'
  | 'dracula'
  | 'nord'
  | 'rose-pine'
  | 'catppuccin'
  | 'tokyo-night'
  | 'gruvbox'

export interface Theme {
  id: ThemeId
  name: string
  description: string
  preview: string // gradient for preview
  cssVars: Record<string, string>
}