import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import React from 'react'
import App from '../App'
import { invoke } from '@tauri-apps/api/core'

vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
  convertFileSrc: vi.fn((path) => `http://localhost:1420${path}`),
}))

vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn(() => Promise.resolve(() => {})),
}))

const mockGames = [
  {
    id: 'steam_123',
    name: 'Elden Ring',
    executable_path: 'C:\\Games\\Elden Ring\\eldenring.exe',
    install_dir: 'C:\\Games\\Elden Ring',
    source: 'steam',
    icon_path: null,
    last_played: Date.now(),
    playtime_seconds: 7200,
    is_running: false,
  },
  {
    id: 'epic_456',
    name: 'Fortnite',
    executable_path: 'C:\\Games\\Fortnite\\FortniteClient-Win64-Shipping.exe',
    install_dir: 'C:\\Games\\Fortnite',
    source: 'epic',
    icon_path: null,
    last_played: Date.now() - 86400000,
    playtime_seconds: 36000,
    is_running: false,
  },
]

const mockStats = {
  total_games: 2,
  total_playtime_seconds: 43200,
  most_played: mockGames[1],
  recently_played: [mockGames[0]],
}

const mockSettings = {
  app_name: 'Game Center',
  theme: 'ps5',
  transparency: 85,
  animations_enabled: true,
  sidebar_width: 72,
  sidebar_expanded_width: 240,
  reduce_motion: false,
}

function setupMocks(overrides: Partial<Record<string, any>> = {}) {
  ;(invoke as ReturnType<typeof vi.fn>).mockImplementation((cmd: string) => {
    switch (cmd) {
      case 'get_games':
        return Promise.resolve(overrides.get_games ?? mockGames)
      case 'get_stats':
        return Promise.resolve(overrides.get_stats ?? mockStats)
      case 'get_settings':
        return Promise.resolve(overrides.get_settings ?? mockSettings)
      case 'set_setting':
        return Promise.resolve()
      case 'scan_games':
        return Promise.resolve([])
      case 'update_playtime_tracking':
        return Promise.resolve([])
      default:
        return Promise.resolve()
    }
  })
}

describe('App Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setupMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders app structure', async () => {
    await act(async () => {
      render(<App />)
    })

    expect(screen.getAllByText('Biblioteca').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Estadísticas').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Ajustes').length).toBeGreaterThanOrEqual(1)
  })

  it('shows loading state initially', () => {
    ;(invoke as ReturnType<typeof vi.fn>).mockImplementation(() => new Promise(() => {}))

    const { container } = render(<App />)
    expect(container.querySelector('.spinner')).toBeInTheDocument()
  })

  it('renders empty state when no games', async () => {
    setupMocks({
      get_games: [],
      get_stats: { total_games: 0, total_playtime_seconds: 0, most_played: null, recently_played: [] },
    })

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Bienvenido a Game Center')).toBeInTheDocument()
      expect(screen.getAllByText('Escanear ahora').length).toBeGreaterThanOrEqual(1)
    })
  })

  it('calls scan_games when scan button clicked in empty state', async () => {
    setupMocks({
      get_games: [],
      get_stats: { total_games: 0, total_playtime_seconds: 0, most_played: null, recently_played: [] },
    })

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Bienvenido a Game Center')).toBeInTheDocument()
    })

    const scanButtons = screen.getAllByText('Escanear ahora')
    fireEvent.click(scanButtons[scanButtons.length - 1])

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('scan_games')
    })
  })
})
