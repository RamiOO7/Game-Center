import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import { GameCard, GameGrid, Sidebar, StatsBar, EmptyState, SettingsModal, AddGameModal, ScanProgress, OnboardingTooltip, ContinueCard } from '../components'
import type { Game, GameStats, AppSettings } from '../types'

// Mock data
const mockGame: Game = {
  id: 'steam_123',
  name: 'Elden Ring',
  executable_path: 'C:\\Games\\Elden Ring\\eldenring.exe',
  install_dir: 'C:\\Games\\Elden Ring',
  source: 'steam',
  icon_path: null,
  last_played: Date.now(),
  playtime_seconds: 7200,
  is_running: false,
}

const mockStats: GameStats = {
  total_games: 42,
  total_playtime_seconds: 180000,
  most_played: mockGame,
  recently_played: [mockGame],
}

const mockSettings: AppSettings = {
  app_name: 'Game Center',
  theme: 'ps5',
  transparency: 85,
  animations_enabled: true,
  sidebar_width: 72,
  sidebar_expanded_width: 240,
  reduce_motion: false,
}

const renderWithProviders = (component: React.ReactNode) => {
  return render(component)
}

describe('GameCard', () => {
  const onLaunch = vi.fn()
  const onRemove = vi.fn()
  const formatTime = vi.fn((s: number) => `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders game name and source', () => {
    renderWithProviders(<GameCard game={mockGame} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    expect(screen.getByText('Elden Ring')).toBeInTheDocument()
    expect(screen.getByText('steam')).toBeInTheDocument()
  })

  it('shows playtime when > 0', () => {
    renderWithProviders(<GameCard game={mockGame} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    expect(screen.getByText('2h 0m')).toBeInTheDocument()
  })

  it('calls onLaunch when clicked', () => {
    renderWithProviders(<GameCard game={mockGame} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    fireEvent.click(screen.getByText('Elden Ring'))
    expect(onLaunch).toHaveBeenCalledWith('steam_123')
  })

  it('shows running indicator when is_running is true', () => {
    const runningGame = { ...mockGame, is_running: true }
    renderWithProviders(<GameCard game={runningGame} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    expect(screen.getByText('JUGANDO')).toBeInTheDocument()
  })

  it('opens context menu on right click', () => {
    renderWithProviders(<GameCard game={mockGame} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    fireEvent.contextMenu(screen.getByText('Elden Ring'))
    expect(screen.getByText('Jugar')).toBeInTheDocument()
    expect(screen.getByText('Eliminar de la biblioteca')).toBeInTheDocument()
  })

  it('calls onRemove from context menu', () => {
    renderWithProviders(<GameCard game={mockGame} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    fireEvent.contextMenu(screen.getByText('Elden Ring'))
    fireEvent.click(screen.getByText('Eliminar de la biblioteca'))
    expect(onRemove).toHaveBeenCalledWith('steam_123')
  })
})

describe('GameGrid', () => {
  const onLaunch = vi.fn()
  const onRemove = vi.fn()
  const formatTime = vi.fn((s: number) => `${Math.floor(s / 3600)}h`)

  it('renders all games', () => {
    const games = [
      mockGame,
      { ...mockGame, id: 'steam_456', name: 'Cyberpunk 2077' },
    ]
    renderWithProviders(<GameGrid games={games} recentlyPlayed={[]} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    expect(screen.getByText('Elden Ring')).toBeInTheDocument()
    expect(screen.getByText('Cyberpunk 2077')).toBeInTheDocument()
  })

  it('shows continue section for recently played', () => {
    renderWithProviders(<GameGrid games={[mockGame]} recentlyPlayed={[mockGame]} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    expect(screen.getByText('Continuar jugando')).toBeInTheDocument()
  })

  it('shows game count in section title', () => {
    const games = [mockGame, { ...mockGame, id: '2' }, { ...mockGame, id: '3' }]
    renderWithProviders(<GameGrid games={games} recentlyPlayed={[]} onLaunch={onLaunch} onRemove={onRemove} formatTime={formatTime} />)
    expect(screen.getByText('Todos los juegos (3)')).toBeInTheDocument()
  })
})

describe('Sidebar', () => {
  const onViewChange = vi.fn()
  const onToggleExpand = vi.fn()
  const icons = {
    Gamepad2: () => <svg data-testid="gamepad" />,
    BarChart3: () => <svg data-testid="barchart" />,
    Settings: () => <svg data-testid="settings" />,
    ChevronLeft: () => <svg data-testid="chevron-left" />,
    ChevronRight: () => <svg data-testid="chevron-right" />,
    Plus: () => <svg data-testid="plus" />,
  }

  it('renders navigation items', () => {
    renderWithProviders(
      <Sidebar
        open={false}
        expanded={false}
        onToggleOpen={vi.fn()}
        onToggleExpand={onToggleExpand}
        currentView="library"
        onViewChange={onViewChange}
        gameCount={10}
        icons={icons}
      />
    )
    expect(screen.getByText('Biblioteca')).toBeInTheDocument()
    expect(screen.getByText('Estadísticas')).toBeInTheDocument()
    expect(screen.getByText('Ajustes')).toBeInTheDocument()
  })

  it('shows game count badge', () => {
    renderWithProviders(
      <Sidebar
        open={false}
        expanded={false}
        onToggleOpen={vi.fn()}
        onToggleExpand={onToggleExpand}
        currentView="library"
        onViewChange={onViewChange}
        gameCount={42}
        icons={icons}
      />
    )
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('calls onViewChange when nav item clicked', () => {
    renderWithProviders(
      <Sidebar
        open={false}
        expanded={false}
        onToggleOpen={vi.fn()}
        onToggleExpand={onToggleExpand}
        currentView="library"
        onViewChange={onViewChange}
        gameCount={0}
        icons={icons}
      />
    )
    fireEvent.click(screen.getByText('Estadísticas'))
    expect(onViewChange).toHaveBeenCalledWith('stats')
  })

  it('calls onToggleExpand when toggle clicked', () => {
    renderWithProviders(
      <Sidebar
        open={false}
        expanded={false}
        onToggleOpen={vi.fn()}
        onToggleExpand={onToggleExpand}
        currentView="library"
        onViewChange={onViewChange}
        gameCount={0}
        icons={icons}
      />
    )
    fireEvent.click(screen.getByTestId('chevron-right'))
    expect(onToggleExpand).toHaveBeenCalledWith(true)
  })
})

describe('StatsBar', () => {
  const formatTime = vi.fn((s: number) => `${Math.floor(s / 3600)}h`)

  it('renders all four stat cards', () => {
    renderWithProviders(<StatsBar stats={mockStats} formatTime={formatTime} />)
    expect(screen.getByText('JUEGOS')).toBeInTheDocument()
    expect(screen.getByText('HORAS TOTALES')).toBeInTheDocument()
    expect(screen.getByText('MÁS JUGADO')).toBeInTheDocument()
    expect(screen.getByText('RECIENTES')).toBeInTheDocument()
  })

  it('shows correct values', () => {
    renderWithProviders(<StatsBar stats={mockStats} formatTime={formatTime} />)
    expect(screen.getByText('42')).toBeInTheDocument()
    expect(screen.getByText('Elden Ring')).toBeInTheDocument()
  })
})

describe('EmptyState', () => {
  const onAction = vi.fn()
  const onSecondaryAction = vi.fn()

  it('renders title and description', () => {
    renderWithProviders(
      <EmptyState
        icon={() => <svg />}
        title='Bienvenido'
        description='Descripción de prueba'
        actionLabel='Escanear'
        onAction={onAction}
      />
    )
    expect(screen.getByText('Bienvenido')).toBeInTheDocument()
    expect(screen.getByText('Descripción de prueba')).toBeInTheDocument()
  })

  it('shows launcher status when provided', () => {
    renderWithProviders(
      <EmptyState
        icon={() => <svg />}
        title='Test'
        description='Desc'
        actionLabel='Scan'
        onAction={onAction}
        launchersDetected={{ steam: true, epic: false }}
      />
    )
    expect(screen.getByText('Steam')).toBeInTheDocument()
    expect(screen.getByText('Epic Games')).toBeInTheDocument()
  })

  it('calls onAction when primary button clicked', () => {
    renderWithProviders(
      <EmptyState
        icon={() => <svg />}
        title='Test'
        description='Desc'
        actionLabel='Escanear'
        onAction={onAction}
      />
    )
    fireEvent.click(screen.getByText('Escanear'))
    expect(onAction).toHaveBeenCalled()
  })

  it('calls onSecondaryAction when secondary button clicked', () => {
    renderWithProviders(
      <EmptyState
        icon={() => <svg />}
        title='Test'
        description='Desc'
        actionLabel='Scan'
        onAction={onAction}
        secondaryActionLabel='Añadir manual'
        onSecondaryAction={onSecondaryAction}
      />
    )
    fireEvent.click(screen.getByText('Añadir manual'))
    expect(onSecondaryAction).toHaveBeenCalled()
  })
})

describe('SettingsModal', () => {
  const onClose = vi.fn()
  const onScan = vi.fn()
  const onSettingsChange = vi.fn()
  const onThemeChange = vi.fn()

  it('renders when isOpen is true', () => {
    renderWithProviders(
      <SettingsModal
        onClose={onClose}
        gameCount={10}
        onScan={onScan}
        settings={mockSettings}
        onSettingsChange={onSettingsChange}
        onThemeChange={onThemeChange}
        isOpen={true}
      />
    )
    expect(screen.getByText('Ajustes')).toBeInTheDocument()
  })

  it('does not render when isOpen is false', () => {
    renderWithProviders(
      <SettingsModal
        onClose={onClose}
        gameCount={10}
        onScan={onScan}
        settings={mockSettings}
        onSettingsChange={onSettingsChange}
        onThemeChange={onThemeChange}
        isOpen={false}
      />
    )
    expect(screen.queryByText('Ajustes')).not.toBeInTheDocument()
  })

  it('calls onThemeChange when theme card clicked', () => {
    renderWithProviders(
      <SettingsModal
        onClose={onClose}
        gameCount={10}
        onScan={onScan}
        settings={mockSettings}
        onSettingsChange={onSettingsChange}
        onThemeChange={onThemeChange}
        isOpen={true}
      />
    )
    fireEvent.click(screen.getByText('PlayStation 5'))
    expect(onThemeChange).toHaveBeenCalledWith('ps5')
  })

  it('calls onSettingsChange when toggle clicked', () => {
    renderWithProviders(
      <SettingsModal
        onClose={onClose}
        gameCount={10}
        onScan={onScan}
        settings={mockSettings}
        onSettingsChange={onSettingsChange}
        onThemeChange={onThemeChange}
        isOpen={true}
      />
    )
    const toggle = screen.getByRole('button', { name: /Desactivar animaciones/i })
    fireEvent.click(toggle)
    expect(onSettingsChange).toHaveBeenCalledWith('animations_enabled', 'false')
  })

  it('calls onScan when Reescanear clicked', () => {
    renderWithProviders(
      <SettingsModal
        onClose={onClose}
        gameCount={10}
        onScan={onScan}
        settings={mockSettings}
        onSettingsChange={onSettingsChange}
        onThemeChange={onThemeChange}
        isOpen={true}
      />
    )
    fireEvent.click(screen.getByText('Reescanear'))
    expect(onScan).toHaveBeenCalled()
  })
})

describe('AddGameModal', () => {
  const onClose = vi.fn()

  it('renders form fields', () => {
    renderWithProviders(<AddGameModal onClose={onClose} />)
    expect(screen.getByPlaceholderText('Ej: Elden Ring')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('C:\\\\Juegos\\\\Juego\\\\game.exe')).toBeInTheDocument()
  })

  it('calls onClose when cancel clicked', () => {
    renderWithProviders(<AddGameModal onClose={onClose} />)
    fireEvent.click(screen.getByText('Cancelar'))
    expect(onClose).toHaveBeenCalled()
  })
})

describe('ScanProgress', () => {
  it('renders progress message', () => {
    renderWithProviders(<ScanProgress progress="Buscando juegos..." />)
    expect(screen.getByText('Buscando juegos...')).toBeInTheDocument()
  })

  it('does not render when progress is null', () => {
    renderWithProviders(<ScanProgress progress={null} />)
    expect(screen.queryByText('Buscando')).not.toBeInTheDocument()
  })

  it('shows cancel button when onCancel provided', () => {
    const onCancel = vi.fn()
    renderWithProviders(<ScanProgress progress="Scanning..." onCancel={onCancel} />)
    expect(screen.getByText('Cancelar')).toBeInTheDocument()
  })
})

describe('OnboardingTooltip', () => {
  const onClose = vi.fn()

  it('does not render when isOpen is false', () => {
    renderWithProviders(<OnboardingTooltip isOpen={false} onClose={onClose} step={0} />)
    expect(screen.queryByText('Bienvenido a Game Center')).not.toBeInTheDocument()
  })

  it('renders step content', () => {
    renderWithProviders(<OnboardingTooltip isOpen={true} onClose={onClose} step={0} />)
    expect(screen.getByText('Bienvenido a Game Center')).toBeInTheDocument()
    expect(screen.getByText('Tu biblioteca unificada de juegos. Empecemos con un tour rápido.')).toBeInTheDocument()
  })

  it('shows correct step indicator', () => {
    renderWithProviders(<OnboardingTooltip isOpen={true} onClose={onClose} step={2} />)
    const dots = document.querySelectorAll('.onboarding-dot')
    expect(dots[0]).toHaveClass('active')
    expect(dots[1]).toHaveClass('active')
    expect(dots[2]).toHaveClass('active')
    expect(dots[3]).not.toHaveClass('active')
  })

  it('calls onClose with next step when Siguiente clicked', () => {
    renderWithProviders(<OnboardingTooltip isOpen={true} onClose={onClose} step={0} />)
    fireEvent.click(screen.getByText('Siguiente'))
    expect(onClose).toHaveBeenCalledWith(1)
  })

  it('calls onClose with steps.length when Empezar clicked on last step', () => {
    renderWithProviders(<OnboardingTooltip isOpen={true} onClose={onClose} step={5} />)
    fireEvent.click(screen.getByText('Empezar'))
    expect(onClose).toHaveBeenCalledWith(6)
  })
})

describe('ContinueCard', () => {
  const onLaunch = vi.fn()
  const formatTime = vi.fn((s: number) => '2h')

  it('renders game info', () => {
    renderWithProviders(
      <ContinueCard game={mockGame} formatTime={formatTime} onLaunch={onLaunch} />
    )
    expect(screen.getByText('Elden Ring')).toBeInTheDocument()
    expect(screen.getByText('2h')).toBeInTheDocument()
  })

  it('calls onLaunch when clicked', () => {
    renderWithProviders(
      <ContinueCard game={mockGame} formatTime={formatTime} onLaunch={onLaunch} />
    )
    fireEvent.click(screen.getByText('Elden Ring'))
    expect(onLaunch).toHaveBeenCalledWith('steam_123')
  })
})