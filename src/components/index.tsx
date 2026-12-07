import React from 'react'
import { Game, GameStats, AppSettings } from '../types'
import { THEMES } from '../themes'
import { Palette } from 'lucide-react'
import { convertFileSrc } from '@tauri-apps/api/core'
export type { Game, GameStats, AppSettings }

// ============================================
// LAUNCHER ICONS (para estado vacío)
// ============================================
const LauncherIcons: Record<string, React.FC<{ size?: number; detected?: boolean }>> = {
  steam: ({ size = 28, detected = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={detected ? 2.5 : 1.5} opacity={detected ? 1 : 0.35}>
      <path d="M11.4 20.87c-.02 0-.04 0-.06-.01a16.83 16.83 0 01-4.88-1.42C3.68 17.46.67 12.87.08 8.23c-.04-.33-.07-.67-.09-1 0-.33.02-.66.07-.99a19.72 19.72 0 012.42-6.48c.26-.32.57-.6.93-.83.44-.27.92-.45 1.41-.56.56-.13 1.13-.19 1.71-.19.45 0 .89.04 1.32.11.38.06.75.16 1.1.29.54.18 1.06.4 1.55.66.3.17.59.36.86.57.39.3.72.65 1.04 1.02.63.73 1.17 1.54 1.55 2.4.2.47.38.95.52 1.46.29 1.04.43 2.12.43 3.26 0 1.19-.16 2.34-.46 3.43a6.67 6.67 0 01-1.42 2.54c-.43.4-.91.75-1.44 1.04-.65.35-1.36.58-2.12.66-.59.07-1.17.1-1.76.09-.5.01-1 .01-1.48 0zm6.67-.53c.59-.01 1.17-.06 1.74-.12.53-.05 1.05-.14 1.54-.28.5-.13.97-.3.1.46-.59 1.08-1.29 2.04-2.13 2.86-.45.43-.95.81-1.47 1.15-1.56 1.03-3.28 1.67-5.15 1.85-.36 0-.72-.02-1.07-.04l.57-2.37c.32.02.64.04.96.05.47.02.94.02 1.4.02.28 0 .57 0 .85-.01.31 0 .6-.01.9-.02.71-.03 1.39-.12 2.03-.27zM13.2 6.54c-.11.7-.17 1.4-.17 2.1 0 1.4.27 2.7.8 3.89.54 1.2 1.25 2.27 2.12 3.19.39.42.8.79 1.24 1.1.63.43 1.3.74 2.01.89.4.09.8.13 1.2.13.4 0 .8-.04 1.19-.11a5.7 5.7 0 001.43-.39c.38-.17.72-.36 1.02-.6.27-.21.5-.45.69-.7.4-.52.65-1.11.72-1.77.07-.73.1-1.48.1-2.24 0-1.46-.12-2.85-.36-4.16-.25-1.36-.64-2.6-1.18-3.72-.49-.99-1.08-1.84-1.79-2.54-.56-.54-1.2-.97-1.9-1.26-.54-.22-1.1-.34-1.67-.34-.5 0-.99.09-1.47.28-.55.22-1.04.54-1.44.94-.33.33-.59.72-.77 1.16-.17.4-.25.82-.25 1.25 0 .85.14 1.64.42 2.38zm-2.7 10.1c-.84 0-1.58-.25-2.23-.74-.68-.52-1.18-1.18-1.48-1.97-.26-.69-.39-1.42-.39-2.18 0-1.6.41-2.95 1.23-4.03.64-.83 1.42-1.47 2.32-1.92.34-.17.7-.27 1.07-.27.6 0 1.16.16 1.68.46.49.3.9.71 1.22 1.23.47.75.78 1.62.93 2.62.1.65.15 1.32.15 2 0 1.38-.25 2.68-.75 3.89-.5 1.2-1.18 2.24-2.03 3.12-.66.68-1.45 1.17-2.35 1.47-.5.15-1.03.23-1.58.23z" />
    </svg>
  ),
  epic: ({ size = 28, detected = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={detected ? 2.5 : 1.5} opacity={detected ? 1 : 0.35}>
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  ),
  gog: ({ size = 28, detected = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={detected ? 2.5 : 1.5} opacity={detected ? 1 : 0.35}>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12l3 3 5-5" />
    </svg>
  ),
  ea: ({ size = 28, detected = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={detected ? 2.5 : 1.5} opacity={detected ? 1 : 0.35}>
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5" />
      <path d="M12 22V12M7 17h10" />
    </svg>
  ),
  ubisoft: ({ size = 28, detected = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={detected ? 2.5 : 1.5} opacity={detected ? 1 : 0.35}>
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M12 22V12" />
    </svg>
  ),
  battlenet: ({ size = 28, detected = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={detected ? 2.5 : 1.5} opacity={detected ? 1 : 0.35}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v12M6 12h12" />
    </svg>
  ),
  microsoft: ({ size = 28, detected = false }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" opacity={detected ? 1 : 0.35}>
      <path d="M12 0L4 7v10l8 7 8-7V7L12 0zm0 2l6 4.5V18l-6 4.5-6-4.5V6.5L12 2z" />
    </svg>
  ),
}

const LAUNCHERS = [
  { id: 'steam', name: 'Steam', icon: LauncherIcons.steam },
  { id: 'epic', name: 'Epic Games', icon: LauncherIcons.epic },
  { id: 'gog', name: 'GOG Galaxy', icon: LauncherIcons.gog },
  { id: 'ea', name: 'EA App', icon: LauncherIcons.ea },
  { id: 'ubisoft', name: 'Ubisoft Connect', icon: LauncherIcons.ubisoft },
  { id: 'battlenet', name: 'Battle.net', icon: LauncherIcons.battlenet },
  { id: 'microsoft', name: 'Microsoft Store', icon: LauncherIcons.microsoft },
]

// ============================================
// GAME CARD
// ============================================
export interface GameCardProps {
  game: Game
  onLaunch: (id: string) => void
  onRemove: (id: string) => void
  formatTime: (s: number) => string
  style?: React.CSSProperties
}

export const GameCard: React.FC<GameCardProps> = ({ game, onLaunch, onRemove, formatTime }) => {
  const [showMenu, setShowMenu] = React.useState(false)

  const handleClick = () => {
    if (!showMenu) onLaunch(game.id)
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    setShowMenu(true)
  }

  React.useEffect(() => {
    const handleClickOutside = () => setShowMenu(false)
    if (showMenu) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [showMenu])

  return (
    <div
      className={`game-card ${game.is_running ? 'running' : ''}`}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      style={{ position: 'relative' }}
    >
      <div className="game-card-image">
        {game.icon_path ? (
          <img src={convertFileSrc(game.icon_path)} alt={game.name} loading="lazy" />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-muted)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M6 17h12v4H6z" />
              <circle cx="12" cy="17" r="1" />
            </svg>
          </div>
        )}
        <div className="game-card-overlay">
          <button
            className="play-btn"
            onClick={e => { e.stopPropagation(); onLaunch(game.id) }}
            aria-label={game.is_running ? 'Jugando' : `Jugar ${game.name}`}
            disabled={game.is_running}
          >
            {game.is_running ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
            )}
          </button>
        </div>
        {game.is_running && (
          <div className="running-indicator">
            <span /> JUGANDO
          </div>
        )}
      </div>

      <div className="game-card-info">
        <div className="game-card-name" title={game.name}>{game.name}</div>
        <div className="game-card-meta">
          <span className="source-badge">{game.source}</span>
          {game.playtime_seconds > 0 && (
            <span className="playtime">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" /></svg>
              {formatTime(game.playtime_seconds)}
            </span>
          )}
        </div>
      </div>

      {showMenu && (
        <div className="context-menu-backdrop" onClick={() => setShowMenu(false)}>
          <div className="context-menu" onClick={e => e.stopPropagation()}>
            <button
              className="context-menu-item"
              onClick={() => { onLaunch(game.id); setShowMenu(false) }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5,3 19,12 5,21" /></svg>
              Jugar
            </button>
            <button
              className="context-menu-item danger"
              onClick={() => { onRemove(game.id); setShowMenu(false) }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3,6 5,6 21,6" /><path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2" /></svg>
              Eliminar de la biblioteca
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================
// GAME GRID
// ============================================
export interface GameGridProps {
  games: Game[]
  recentlyPlayed: Game[]
  onLaunch: (id: string) => void
  onRemove: (id: string) => void
  formatTime: (s: number) => string
}

export const GameGrid: React.FC<GameGridProps> = ({ games, recentlyPlayed, onLaunch, onRemove, formatTime }) => {
  return (
    <div>
      {recentlyPlayed.length > 0 && (
        <div className="continue-section animate-slide-up">
          <h3 className="section-title" style={{ fontSize: 16, marginBottom: 12 }}>Continuar jugando</h3>
          <div className="continue-grid">
            {recentlyPlayed.slice(0, 5).map((game, index) => (
              <ContinueCard key={game.id} game={game} formatTime={formatTime} onLaunch={onLaunch} style={{ animationDelay: `${index * 60}ms` }} />
            ))}
          </div>
        </div>
      )}

      <div className="section-header animate-slide-up">
        <h3 className="section-title" style={{ fontSize: 16 }}>Todos los juegos ({games.length})</h3>
      </div>
      <div className="games-grid animate-slide-up" style={{ animationDelay: '100ms' }}>
        {games.map((game, index) => (
          <GameCard key={game.id} game={game} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} style={{ animationDelay: `${index * 40}ms` }} />
        ))}
      </div>
    </div>
  )
}

interface ContinueCardProps {
  game: Game
  formatTime: (s: number) => string
  onLaunch: (id: string) => void
  style?: React.CSSProperties
}

export const ContinueCard: React.FC<ContinueCardProps> = ({ game, formatTime, onLaunch, style }) => (
  <button
    className="continue-card"
    onClick={() => onLaunch(game.id)}
    style={style}
    aria-label={`Jugar ${game.name}`}
  >
    <div className="continue-card-image">
      {game.icon_path ? (
        <img src={convertFileSrc(game.icon_path)} alt={game.name} />
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-muted)' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M6 17h12v4H6z" />
            <circle cx="12" cy="17" r="1" />
          </svg>
        </div>
      )}
    </div>
    <div className="continue-card-info">
      <div className="continue-card-name">{game.name}</div>
      <div className="continue-card-time">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" /></svg>
        {formatTime(game.playtime_seconds)}
      </div>
    </div>
    <div className="continue-card-play" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
    </div>
  </button>
)

// ============================================
// SIDEBAR
// ============================================
export interface SidebarProps {
  open: boolean
  expanded: boolean
  onToggleOpen: (open: boolean) => void
  onToggleExpand: (expanded: boolean) => void
  currentView: 'library' | 'stats' | 'settings'
  onViewChange: (view: 'library' | 'stats' | 'settings') => void
  gameCount: number
  icons: { Gamepad2: any; BarChart3: any; Settings: any; ChevronLeft: any; ChevronRight: any; Plus: any }
}

export const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(({
  open, expanded, onToggleExpand,
  currentView, onViewChange, gameCount, icons
}) => {
  const { Gamepad2, BarChart3, Settings, ChevronLeft, ChevronRight } = icons

  const navItems = [
    { id: 'library' as const, label: 'Biblioteca', icon: Gamepad2, shortcut: '1', tooltip: 'Ver tu biblioteca de juegos (1)' },
    { id: 'stats' as const, label: 'Estadísticas', icon: BarChart3, shortcut: '2', tooltip: 'Ver estadísticas de tiempo de juego (2)' },
    { id: 'settings' as const, label: 'Ajustes', icon: Settings, shortcut: '3', tooltip: 'Configurar la aplicación (3)' },
  ]

  return (
    <aside className={`sidebar ${expanded ? 'expanded' : ''} ${open ? 'mobile-open' : ''}`} role="navigation" aria-label="Navegación principal">
      <div className="sidebar-top">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${currentView === item.id ? 'active' : ''}`}
            onClick={() => onViewChange(item.id)}
            aria-current={currentView === item.id ? 'page' : undefined}
            aria-label={item.tooltip}
            title={expanded ? undefined : item.tooltip}
          >
            <item.icon size={22} />
            <span>{item.label}</span>
            {item.id === 'library' && (
              <span className="badge" aria-label={`${gameCount} juegos en la biblioteca`}>
                {gameCount}
              </span>
            )}
            <kbd className="shortcut" aria-hidden="true">{item.shortcut}</kbd>
          </button>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button
          className="sidebar-toggle-btn"
          onClick={() => onToggleExpand(!expanded)}
          aria-label={expanded ? 'Contraer menú lateral' : 'Expandir menú lateral'}
          title={expanded ? 'Contraer menú' : 'Expandir menú'}
        >
          {expanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>
    </aside>
  )
})

Sidebar.displayName = 'Sidebar'

// ============================================
// STATS BAR
// ============================================
export interface StatsBarProps {
  stats: GameStats
  formatTime: (s: number) => string
}

export const StatsBar: React.FC<StatsBarProps> = ({ stats, formatTime }) => {
  const statCards = [
    { label: 'JUEGOS', value: stats.total_games.toString(), icon: (({ size }: { size: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M6 17h12v4H6z" /><circle cx="12" cy="17" r="1" /></svg>) },
    { label: 'HORAS TOTALES', value: formatTime(stats.total_playtime_seconds), icon: (({ size }: { size: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" /></svg>) },
    { label: 'MÁS JUGADO', value: stats.most_played?.name || '—', icon: (({ size }: { size: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" /><path d="M12,22V12" /></svg>) },
    { label: 'RECIENTES', value: stats.recently_played.filter(g => g.playtime_seconds > 0).length.toString(), icon: (({ size }: { size: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23,4 23,10 17,10" /><path d="M20.49,15a9,9,0,1,1-2.12-9.36L23,10" /></svg>) },
  ]

  return (
    <div className="stats-bar" role="region" aria-label="Estadísticas generales">
      {statCards.map((stat, i) => (
        <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
          <div className="stat-icon"><stat.icon size={24} /></div>
          <div className="stat-content">
            <div className="stat-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ============================================
// EMPTY STATE - MEJORADO
// ============================================
export interface EmptyStateProps {
  icon: any
  title: string
  description: string
  actionLabel: string
  onAction: () => void
  secondaryActionLabel?: string
  onSecondaryAction?: () => void
  scanned?: boolean
  launchersDetected?: Record<string, boolean>
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  launchersDetected = {}
}) => (
  <div className="empty-state animate-slide-up" style={{ gridColumn: '1 / -1' }}>
    <div className="empty-state-icon"><Icon size={36} /></div>
    <h3 className="empty-state-title">{title}</h3>
    <p className="empty-state-desc">{description}</p>

    {launchersDetected && Object.keys(launchersDetected).length > 0 && (
      <div className="launchers-status" role="list" aria-label="Lanzadores compatibles">
        {LAUNCHERS.map(launcher => {
          const Icon = launcher.icon
          const detected = launchersDetected[launcher.id]
          return (
            <div key={launcher.id} className="launcher-status-item" role="listitem">
              <Icon size={28} detected={detected} />
              <span className={`launcher-name ${detected ? 'detected' : 'not-detected'}`}>
                {launcher.name}
              </span>
              <span className={`launcher-badge ${detected ? 'detected' : 'not-detected'}`} aria-label={detected ? 'Detectado' : 'No detectado'}>
                {detected ? '✓' : '✕'}
              </span>
            </div>
          )
        })}
      </div>
    )}

    <div className="empty-state-actions">
      <button className="empty-state-btn primary" onClick={onAction} disabled={false}>
        {actionLabel}
      </button>
      {secondaryActionLabel && onSecondaryAction && (
        <button className="empty-state-btn secondary" onClick={onSecondaryAction}>
          {secondaryActionLabel}
        </button>
      )}
    </div>

    <button className="empty-state-help" onClick={() => window.open('https://discord.gg/7YsuyTwAs5', '_blank')}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
      ¿No aparecen tus juegos?
    </button>
  </div>
)

// ============================================
// SETTINGS MODAL
// ============================================
export interface SettingsModalProps {
  onClose: () => void
  gameCount: number
  onScan: () => void
  settings: AppSettings
  onSettingsChange: (key: string, value: string) => void
  onThemeChange: (themeId: string) => void
  isOpen: boolean
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, gameCount, onScan, settings, onSettingsChange, onThemeChange, isOpen }) => {
  if (!isOpen) return null
  const [showConfirm, setShowConfirm] = React.useState(false)

  const handleToggle = (key: string, value: boolean) => {
    onSettingsChange(key, value.toString())
  }

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal animate-slide-up" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 id="settings-title" className="modal-title">Ajustes</h2>
          <button className="header-btn" onClick={onClose} aria-label="Cerrar ajustes"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></button>
        </div>

        <div className="settings-section animate-slide-up">
          <h3 className="settings-section-title">General</h3>
          <div className="setting-row">
            <div className="setting-info">
              <label className="setting-label">Animaciones</label>
              <p className="setting-desc">Activa transiciones y efectos visuales</p>
            </div>
            <button
              className={`toggle ${settings.animations_enabled ? 'active' : ''}`}
              onClick={() => handleToggle('animations_enabled', !settings.animations_enabled)}
              aria-pressed={settings.animations_enabled}
              aria-label={settings.animations_enabled ? 'Desactivar animaciones' : 'Activar animaciones'}
            />
          </div>
          <div className="setting-row">
            <div className="setting-info">
              <label className="setting-label">Reducir movimiento</label>
              <p className="setting-desc">Desactiva animaciones por accesibilidad (prefers-reduced-motion)</p>
            </div>
            <button
              className={`toggle ${settings.reduce_motion ? 'active' : ''}`}
              onClick={() => handleToggle('reduce_motion', !settings.reduce_motion)}
              aria-pressed={settings.reduce_motion}
              aria-label={settings.reduce_motion ? 'Desactivar reducir movimiento' : 'Activar reducir movimiento'}
            />
          </div>
        </div>

        <div className="settings-section animate-slide-up" style={{ animationDelay: '50ms' }}>
          <h3 className="settings-section-title"><Palette size={18} style={{ marginRight: 8 }} /> Tema</h3>
          <div className="theme-grid" role="radiogroup" aria-label="Seleccionar tema">
            {THEMES.map(theme => {
              const isActive = settings.theme === theme.id
              return (
                <button
                  key={theme.id}
                  className={`theme-card ${isActive ? 'active' : ''}`}
                  onClick={() => onThemeChange(theme.id)}
                  role="radio"
                  aria-checked={isActive}
                  aria-label={theme.name}
                  style={{ background: theme.preview } as React.CSSProperties}
                >
                  <div className="theme-preview" style={{ background: theme.preview }} />
                  <div className="theme-info">
                    <div className="theme-name">{theme.name}</div>
                    <div className="theme-desc">{theme.description}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="settings-section animate-slide-up" style={{ animationDelay: '100ms' }}>
          <h3 className="settings-section-title">Biblioteca</h3>
          <div className="setting-row">
            <div className="setting-info">
              <label className="setting-label">Juegos detectados</label>
              <p className="setting-desc">{gameCount} juegos encontrados en Steam, Epic, GOG, EA, Ubisoft, Battle.net y Microsoft Store</p>
            </div>
            <button className="btn-secondary" onClick={onScan} disabled={false}>Reescanear</button>
          </div>
        </div>

        <div className="settings-section animate-slide-up" style={{ animationDelay: '100ms' }}>
          <h3 className="settings-section-title">Datos</h3>
          <div className="setting-row">
            <div className="setting-info">
              <label className="setting-label">Almacenamiento local</label>
              <p className="setting-desc">Todos los datos (juegos, horas, sesiones) se guardan en tu PC. Nada se envía a servidores externos.</p>
            </div>
          </div>
          <div className="setting-row">
            <div className="setting-info">
              <label className="setting-label">Eliminar todos los datos</label>
              <p className="setting-desc">Borra la base de datos local. Esta acción no se puede deshacer.</p>
            </div>
            <button className="btn-danger" onClick={() => setShowConfirm(true)}>Eliminar todo</button>
          </div>
        </div>

        <div className="settings-section animate-slide-up" style={{ animationDelay: '150ms' }}>
          <h3 className="settings-section-title">Acerca de</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, var(--accent), #0099cc)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M6 17h12v4H6z" /><circle cx="12" cy="17" r="1" /></svg>
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Game Center</div>
              <div style={{ fontSize: 13, color: 'var(--fg-muted)' }}>Versión 1.0.0 • Tauri + React + Rust</div>
            </div>
          </div>
        </div>

        {showConfirm && (
          <div className="modal-overlay" style={{ position: 'static', background: 'transparent', backdropFilter: 'none' }} onClick={() => setShowConfirm(false)}>
            <div className="modal animate-scale-in" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
              <h3 className="modal-title">¿Eliminar todos los datos?</h3>
              <p className="modal-desc">Se borrarán {gameCount} juegos, todas las horas de juego y el historial de sesiones. No se puede deshacer.</p>
              <div className="modal-actions">
                <button className="btn-secondary" onClick={() => setShowConfirm(false)}>Cancelar</button>
                <button className="btn-danger" onClick={() => { /* TODO: implement clear */ setShowConfirm(false) }}>Eliminar</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================
// ADD GAME MODAL
// ============================================
export interface AddGameModalProps {
  onClose: () => void
}

export const AddGameModal: React.FC<AddGameModalProps> = ({ onClose }) => {
  const [path, setPath] = React.useState('')
  const [name, setName] = React.useState('')

  const handleAdd = () => {
    if (path && name) {
      // TODO: invoke add_game
      onClose()
    }
  }

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="add-game-title">
      <div className="modal animate-slide-up" onClick={e => e.stopPropagation()}>
        <h2 id="add-game-title" className="modal-title">Añadir juego manualmente</h2>
        <p className="modal-desc">Selecciona el ejecutable del juego y dale un nombre.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Nombre del juego</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ej: Elden Ring"
              className="input-field"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Ruta del ejecutable (.exe)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={path}
                onChange={e => setPath(e.target.value)}
                placeholder="C:\\Juegos\\Juego\\game.exe"
                className="input-field"
                style={{ flex: 1 }}
              />
              <button className="btn-secondary" onClick={() => { /* TODO: file picker */ }}>Examinar</button>
            </div>
          </div>
        </div>

        <div className="modal-actions" style={{ marginTop: 24 }}>
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button className="btn-primary" onClick={handleAdd} disabled={!path || !name}>Añadir</button>
        </div>
      </div>
    </div>
  )
}

// ============================================
// SCAN PROGRESS INDICATOR
// ============================================
export interface ScanProgressProps {
  progress: string | null
  onCancel?: () => void
}

export const ScanProgress: React.FC<ScanProgressProps> = ({ progress, onCancel }) => {
  if (!progress) return null
  return (
    <div className="scan-progress animate-slide-up" role="status" aria-live="polite">
      <div className="scan-progress-spinner" aria-hidden="true" />
      <span>{progress}</span>
      {onCancel && (
        <button className="scan-progress-cancel" onClick={onCancel} aria-label="Cancelar escaneo">Cancelar</button>
      )}
    </div>
  )
}

// ============================================
// ONBOARDING TOOLTIP
// ============================================
export interface OnboardingTooltipProps {
  isOpen: boolean
  onClose: (nextStep: number) => void
  step: number
}

export const OnboardingTooltip: React.FC<OnboardingTooltipProps> = ({ isOpen, onClose, step }) => {
  if (!isOpen) return null

  const steps = [
    { title: 'Bienvenido a Game Center', text: 'Tu biblioteca unificada de juegos. Empecemos con un tour rápido.' },
    { title: 'Menú lateral', text: 'Aquí navegas entre Biblioteca, Estadísticas y Ajustes. Pasa el ratón para expandir.' },
    { title: 'Buscar juegos', text: 'Escribe para filtrar tu biblioteca al instante. También accesible con Ctrl+K.' },
    { title: 'Añadir juego', text: '¿No se detecta alguno? Añádelo manualmente con el botón +.' },
    { title: 'Escanear', text: 'Pulsa para buscar juegos en Steam, Epic, GOG y más launchers.' },
    { title: '¡Listo!', text: 'Ya sabes lo básico. Disfruta organizando tu biblioteca.' },
  ]

  const currentStep = steps[step] || steps[0]

  return (
    <div className="onboarding-overlay" onClick={() => onClose(steps.length)}>
      <div className="onboarding-tooltip animate-scale-in" role="dialog" aria-label={`Paso ${step + 1} de ${steps.length}`}>
        <div className="onboarding-header">
          <h4>{currentStep.title}</h4>
          <button className="onboarding-close" onClick={() => onClose(steps.length)} aria-label="Saltar tour"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></button>
        </div>
        <p>{currentStep.text}</p>
        <div className="onboarding-progress">
          {steps.map((_, i) => (
            <span key={i} className={`onboarding-dot ${i <= step ? 'active' : ''}`} aria-hidden="true" />
          ))}
        </div>
        <div className="onboarding-actions">
          {step > 0 && <button className="btn-secondary" onClick={() => onClose(step - 1)}>Anterior</button>}
          <button className={step === steps.length - 1 ? 'btn-primary' : 'btn-secondary'} onClick={() => onClose(step + 1)}>
            {step === steps.length - 1 ? 'Empezar' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  )
}