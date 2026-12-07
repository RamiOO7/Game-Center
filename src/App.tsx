import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { convertFileSrc } from '@tauri-apps/api/core'
import { applyTheme, getThemeById } from './themes'
import { formatTime } from './utils'
import type { Game, GameStats, AppSettings } from './types'
import {
  GameGrid, Sidebar, StatsBar, EmptyState, SettingsModal, AddGameModal, ScanProgress, OnboardingTooltip
} from './components'
import { Gamepad2, BarChart3, Settings, ChevronLeft, ChevronRight, Plus, Search, X, RotateCcw } from 'lucide-react'

type View = 'library' | 'stats' | 'settings'

function App() {
  const [games, setGames] = useState<Game[]>([])
  const [stats, setStats] = useState<GameStats>({
    total_games: 0,
    total_playtime_seconds: 0,
    most_played: null,
    recently_played: []
  })
  const [settings, setSettings] = useState<AppSettings>({
    app_name: 'Game Center',
    theme: 'ps5',
    transparency: 85,
    animations_enabled: true,
    sidebar_width: 72,
    sidebar_expanded_width: 240,
    reduce_motion: false,
  })
  const [view, setView] = useState<View>('library')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarExpanded, setSidebarExpanded] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [showAddGame, setShowAddGame] = useState(false)
  const [loading, setLoading] = useState(true)
  const [scanProgress, setScanProgress] = useState<string | null>(null)
  const [scannedOnce, setScannedOnce] = useState(false)
  const [launchersDetected, setLaunchersDetected] = useState<Record<string, boolean>>({})
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)

  // Refs for onboarding targets
  const sidebarRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const addGameRef = useRef<HTMLButtonElement>(null)
  const scanRef = useRef<HTMLButtonElement>(null)

  // Apply theme and settings to CSS variables
  useEffect(() => {
    const theme = getThemeById(settings.theme)
    if (theme) {
      applyTheme(theme, settings.transparency)
    }

    // Apply sidebar widths
    document.documentElement.style.setProperty('--sidebar-width', `${settings.sidebar_width}px`)
    document.documentElement.style.setProperty('--sidebar-expanded', `${settings.sidebar_expanded_width}px`)

    // Apply animation settings
    document.documentElement.style.setProperty('--anim-enabled', settings.animations_enabled && !settings.reduce_motion ? '1' : '0')
    document.documentElement.style.setProperty('--reduce-motion', settings.reduce_motion ? '1' : '0')

    // Update document title
    document.title = settings.app_name
  }, [settings])

  // Check for first launch onboarding
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('game-center-onboarding')
    if (!hasSeenOnboarding) {
      setTimeout(() => {
        setShowOnboarding(true)
        setOnboardingStep(0)
      }, 1000)
    }
  }, [])

  const completeOnboarding = (nextStep: number) => {
    if (nextStep >= 6) {
      setShowOnboarding(false)
      localStorage.setItem('game-center-onboarding', 'done')
    } else {
      setOnboardingStep(nextStep)
    }
  }

  const loadGames = useCallback(async () => {
    try {
      const data = await invoke<Game[]>('get_games')
      setGames(data)
      const statsData = await invoke<GameStats>('get_stats')
      setStats(statsData)
    } catch (e) {
      console.error('Failed to load games:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadSettings = useCallback(async () => {
    try {
      const data = await invoke<AppSettings>('get_settings')
      setSettings(data)
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
  }, [])

  const scanGames = async () => {
    setScanProgress('Buscando juegos instalados...')
    try {
      const data = await invoke<Game[]>('scan_games')
      setGames(data)
      const statsData = await invoke<GameStats>('get_stats')
      setStats(statsData)
      setScannedOnce(true)
      // Detect launchers from scanned games
      const detected: Record<string, boolean> = {}
      LAUNCHERS.forEach(l => { detected[l.id] = false })
      data.forEach(game => {
        if (detected.hasOwnProperty(game.source.toLowerCase())) {
          detected[game.source.toLowerCase()] = true
        }
      })
      setLaunchersDetected(detected)
    } catch (e) {
      console.error('Scan failed:', e)
      setScanProgress('Error al escanear')
      setTimeout(() => setScanProgress(null), 3000)
    } finally {
      if (!scanProgress?.includes('Error')) {
        setScanProgress(null)
      }
    }
  }

  const launchGame = async (gameId: string) => {
    try {
      await invoke('launch_game', { gameId })
    } catch (e) {
      console.error('Launch failed:', e)
    }
  }

  const removeGame = async (gameId: string) => {
    try {
      await invoke('remove_game', { gameId })
      setGames(prev => prev.filter(g => g.id !== gameId))
      const statsData = await invoke<GameStats>('get_stats')
      setStats(statsData)
    } catch (e) {
      console.error('Remove failed:', e)
    }
  }

  const updateTracking = async () => {
    try {
      const updated = await invoke<Game[]>('update_playtime_tracking')
      if (updated.length > 0) {
        setGames(prev => prev.map(g => {
          const u = updated.find(x => x.id === g.id)
          return u || g
        }))
        const statsData = await invoke<GameStats>('get_stats')
        setStats(statsData)
      }
    } catch (e) {
      console.error('Tracking update failed:', e)
    }
  }

  const handleSettingChange = async (key: string, value: string) => {
    // Optimistic update
    setSettings(prev => ({ ...prev, [key]: value }))
    try {
      await invoke('set_setting', { key, value })
    } catch (e) {
      console.error('Failed to save setting:', e)
      // Revert on error
      loadSettings()
    }
  }

  useEffect(() => {
    loadGames()
    loadSettings()
    const interval = setInterval(updateTracking, 5000)
    return () => clearInterval(interval)
  }, [loadGames, loadSettings])

  // Listen for real-time updates from backend
  useEffect(() => {
    let mounted = true
    listen<{ games: Game[]; stats: GameStats }>('games-updated', (event) => {
      if (mounted) {
        setGames(event.payload.games)
        setStats(event.payload.stats)
      }
    }).then(un => () => un())
    return () => { mounted = false }
  }, [])

  const filteredGames = useMemo(() =>
    games.filter(g =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase())
    ), [games, searchQuery])

  const recentlyPlayed = useMemo(() =>
    stats.recently_played.filter(g => g.playtime_seconds > 0), [stats])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
        setSidebarExpanded(true)
      }

      // Number keys for navigation
      if (e.key === '1') { setView('library'); setSidebarExpanded(true) }
      if (e.key === '2') { setView('stats'); setSidebarExpanded(true) }
      if (e.key === '3') { setView('settings'); setSidebarExpanded(true) }

      // Escape to close modals
      if (e.key === 'Escape') {
        setShowSettings(false)
        setShowAddGame(false)
        if (showOnboarding) completeOnboarding(6)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showOnboarding])

  return (
    <div className="app">
      <Sidebar
        ref={sidebarRef}
        open={sidebarOpen}
        expanded={sidebarExpanded}
        onToggleOpen={setSidebarOpen}
        onToggleExpand={setSidebarExpanded}
        currentView={view}
        onViewChange={setView}
        gameCount={games.length}
        icons={{ Gamepad2, BarChart3, Settings, ChevronLeft, ChevronRight, Plus }}
      />

      <header className="header">
        <div className="header-left">
          <div className="logo" title="Game Center">
            <div className="logo-icon"><Gamepad2 size={20} /></div>
            <span>{settings.app_name}</span>
          </div>
          <div className={`search-box ${searchQuery ? 'visible' : ''}`}>
            <Search className="search-icon" size={18} />
            <input
              ref={searchRef}
              type="text"
              className="search-input"
              placeholder="Buscar juegos... (Ctrl+K)"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setSidebarExpanded(true)}
              aria-label="Buscar en la biblioteca"
            />
          </div>
        </div>
        <div className="header-right">
          <button
            ref={addGameRef}
            className="header-btn"
            onClick={() => setShowAddGame(true)}
            aria-label="Añadir juego manualmente"
            title="Añadir juego manualmente (+)"
          >
            <Plus size={20} />
          </button>
          <button className="header-btn" onClick={() => invoke('minimize_window')} aria-label="Minimizar" title="Minimizar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <button className="header-btn danger" onClick={() => invoke('close_window')} aria-label="Cerrar" title="Cerrar">
            <X size={20} />
          </button>
        </div>
      </header>

      <main className="main">
        {view === 'library' && (
          <>
            <div className="section-header">
              <h2 className="section-title">Biblioteca</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {scanProgress && (
                  <ScanProgress progress={scanProgress} />
                )}
                {!scanProgress && (
                  <button
                    ref={scanRef}
                    className="section-action"
                    onClick={scanGames}
                    disabled={scanProgress !== null}
                    title="Escanear launchers compatibles (Steam, Epic, GOG, EA, Ubisoft, Battle.net, Microsoft Store)"
                  >
                    <RotateCcw size={14} style={{ marginRight: 6 }} /> {scannedOnce ? 'Reescanear' : 'Escanear ahora'}
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : filteredGames.length === 0 ? (
              <EmptyState
                icon={Gamepad2}
                title={scannedOnce ? 'No se encontraron juegos' : 'Bienvenido a Game Center'}
                description={scannedOnce
                  ? 'El escaneo no encontró juegos instalados. Verifica que tus launchers estén instalados y tienen juegos.'
                  : 'Game Center unifica tu biblioteca de Steam, Epic, GOG, EA, Ubisoft, Battle.net y Microsoft Store. Pulsa "Escanear ahora" para empezar.'}
                actionLabel={scannedOnce ? 'Reescanear' : 'Escanear ahora'}
                onAction={scanGames}
                secondaryActionLabel="Añadir juego manualmente"
                onSecondaryAction={() => setShowAddGame(true)}
                scanned={scannedOnce}
                launchersDetected={launchersDetected}
              />
            ) : (
              <GameGrid
                games={filteredGames}
                recentlyPlayed={recentlyPlayed}
                onLaunch={launchGame}
                onRemove={removeGame}
                formatTime={formatTime}
              />
            )}
          </>
        )}

        {view === 'stats' && (
          <>
            <div className="section-header">
              <h2 className="section-title">Estadísticas</h2>
            </div>
            <StatsBar stats={stats} formatTime={formatTime} />
            {stats.most_played && (
              <section className="animate-slide-up">
                <h3 className="section-title" style={{ fontSize: 16, marginBottom: 12 }}>Más jugado</h3>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 16, padding: 20,
                  background: 'var(--glass-bg)', backdropFilter: 'blur(20px)',
                  border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--glass-shadow)'
                }}>
                  {stats.most_played.icon_path ? (
                    <img src={convertFileSrc(stats.most_played.icon_path)} alt={stats.most_played.name} style={{ width: 100, height: 56, borderRadius: 'var(--radius-md)', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: 100, height: 56, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-muted)' }}>
                      <Gamepad2 size={32} />
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{stats.most_played.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--fg-secondary)', marginTop: 4 }}>
                      {formatTime(stats.most_played.playtime_seconds)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                      <span style={{ padding: '4px 10px', background: 'var(--accent-dim)', color: 'var(--accent)', borderRadius: 'var(--radius-sm)', fontSize: 11, fontWeight: 500, textTransform: 'capitalize' }}>
                        {stats.most_played.source}
                      </span>
                      <button className="btn-primary" style={{ padding: '8px 16px', fontSize: 13 }} onClick={() => launchGame(stats.most_played!.id)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
                        Jugar
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}
            {recentlyPlayed.length > 0 && (
              <section className="animate-slide-up" style={{ animationDelay: '100ms' }}>
                <h3 className="section-title" style={{ fontSize: 16, marginBottom: 12 }}>Recientes</h3>
                <div className="games-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
                  {recentlyPlayed.slice(0, 6).map((game, index) => (
                    <div key={game.id} style={{ padding: 16, background: 'var(--glass-bg)', backdropFilter: 'blur(20px)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', display: 'flex', gap: 12, alignItems: 'center', animationDelay: `${index * 60}ms` }} className="animate-fade-in">
                      {game.icon_path ? (
                        <img src={convertFileSrc(game.icon_path)} alt={game.name} style={{ width: 56, height: 32, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: 56, height: 32, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-muted)' }}>
                          <Gamepad2 size={20} />
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{game.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{formatTime(game.playtime_seconds)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {view === 'settings' && (
          <SettingsModal
            onClose={() => setView('library')}
            gameCount={games.length}
            onScan={scanGames}
            settings={settings}
            onSettingsChange={handleSettingChange}
            onThemeChange={(themeId) => handleSettingChange('theme', themeId)}
            isOpen={true}
          />
        )}
      </main>

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          gameCount={games.length}
          onScan={scanGames}
          settings={settings}
          onSettingsChange={handleSettingChange}
          onThemeChange={(themeId) => handleSettingChange('theme', themeId)}
          isOpen={true}
        />
      )}

      {showAddGame && (
        <AddGameModal onClose={() => setShowAddGame(false)} />
      )}

      <OnboardingTooltip
        isOpen={showOnboarding}
        onClose={completeOnboarding}
        step={onboardingStep}
      />
    </div>
  )
}

// Launcher definitions for empty state
const LAUNCHERS = [
  { id: 'steam', name: 'Steam' },
  { id: 'epic', name: 'Epic Games' },
  { id: 'gog', name: 'GOG Galaxy' },
  { id: 'ea', name: 'EA App' },
  { id: 'ubisoft', name: 'Ubisoft Connect' },
  { id: 'battlenet', name: 'Battle.net' },
  { id: 'microsoft', name: 'Microsoft Store' },
]

export default App