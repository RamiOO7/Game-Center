import { describe, it, expect, vi, beforeEach } from 'vitest'
import { formatTime } from '../utils'
import { parseRgb, applyOpacity, applyTheme, getThemeById, THEMES } from '../themes'
import type { Game, GameSource, AppSettings } from '../types'

describe('formatTime', () => {
  it('formats minutes correctly', () => {
    expect(formatTime(45 * 60)).toBe('45m')
    expect(formatTime(90 * 60)).toBe('1h 30m')
  })

  it('formats hours correctly', () => {
    expect(formatTime(3600)).toBe('1h 0m')
    expect(formatTime(7200)).toBe('2h 0m')
    expect(formatTime(3661)).toBe('1h 1m')
  })

  it('handles edge cases', () => {
    expect(formatTime(0)).toBe('0m')
    expect(formatTime(59)).toBe('0m')
    expect(formatTime(60)).toBe('1m')
  })
})

describe('parseRgb', () => {
  it('parses rgba strings', () => {
    expect(parseRgb('rgba(10, 20, 30, 0.5)')).toEqual({ r: 10, g: 20, b: 30 })
    expect(parseRgb('rgb(100, 150, 200)')).toEqual({ r: 100, g: 150, b: 200 })
  })

  it('parses hex colors', () => {
    expect(parseRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 })
    expect(parseRgb('#0f0')).toEqual({ r: 0, g: 255, b: 0 })
    expect(parseRgb('#0000ff')).toEqual({ r: 0, g: 0, b: 255 })
  })

  it('returns null for invalid formats', () => {
    expect(parseRgb('invalid')).toBeNull()
    expect(parseRgb('hsl(0, 100%, 50%)')).toBeNull()
  })
})

describe('applyOpacity', () => {
  it('applies opacity to rgb', () => {
    expect(applyOpacity('rgb(100, 150, 200)', 0.5)).toBe('rgba(100, 150, 200, 0.5)')
  })

  it('applies opacity to rgba', () => {
    expect(applyOpacity('rgba(100, 150, 200, 0.8)', 0.5)).toBe('rgba(100, 150, 200, 0.5)')
  })

  it('applies opacity to hex', () => {
    expect(applyOpacity('#ff0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)')
  })
})

describe('THEMES', () => {
  it('has all required themes', () => {
    const expectedThemes = [
      'ps5', 'glass-neon', 'steam', 'xbox', 'nintendo', 'cyberpunk',
      'retro', 'minimal-dark', 'minimal-light', 'dracula', 'nord',
      'rose-pine', 'catppuccin', 'tokyo-night', 'gruvbox'
    ]
    expect(THEMES.map(t => t.id)).toEqual(expectedThemes)
  })

  it('each theme has required properties', () => {
    THEMES.forEach(theme => {
      expect(theme.id).toBeTruthy()
      expect(theme.name).toBeTruthy()
      expect(theme.description).toBeTruthy()
      expect(theme.preview).toBeTruthy()
      expect(theme.cssVars).toBeDefined()
      expect(Object.keys(theme.cssVars).length).toBeGreaterThan(20)
    })
  })

  it('ps5 theme has correct accent color', () => {
    const ps5 = THEMES.find(t => t.id === 'ps5')
    expect(ps5?.cssVars['--accent']).toBe('#00d4aa')
  })

  it('minimal-dark uses pure black background', () => {
    const minimal = THEMES.find(t => t.id === 'minimal-dark')
    expect(minimal?.cssVars['--bg-primary']).toBe('#000000')
  })

  it('nintendo theme is light', () => {
    const nintendo = THEMES.find(t => t.id === 'nintendo')
    expect(nintendo?.cssVars['--bg-primary']).toBe('#fafafa')
    expect(nintendo?.cssVars['--fg-primary']).toBe('#1a1a1a')
  })
})

describe('getThemeById', () => {
  it('returns theme for valid id', () => {
    const theme = getThemeById('ps5')
    expect(theme).toBeDefined()
    expect(theme?.id).toBe('ps5')
  })

  it('returns undefined for invalid id', () => {
    expect(getThemeById('invalid')).toBeUndefined()
  })
})

describe('applyTheme', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    document.documentElement.style.cssText = ''
    vi.restoreAllMocks()
  })

  it('applies all css vars from theme', () => {
    const theme = getThemeById('ps5')!
    applyTheme(theme, 100)

    expect(document.documentElement.style.getPropertyValue('--bg-primary')).toBe('#121216')
    expect(document.documentElement.style.getPropertyValue('--accent')).toBe('#00d4aa')
  })

  it('applies transparency to glass-bg', () => {
    const theme = getThemeById('ps5')!
    applyTheme(theme, 50)

    const glassBg = document.documentElement.style.getPropertyValue('--glass-bg')
    expect(glassBg).toContain('rgba(')
    expect(glassBg).toContain('0.35')
  })

  it('sets runtime background vars with transparency', () => {
    const theme = getThemeById('ps5')!
    applyTheme(theme, 85)

    const bgPrimaryRuntime = document.documentElement.style.getPropertyValue('--bg-primary-runtime')
    expect(bgPrimaryRuntime).toContain('rgba(')
  })
})

describe('Type definitions', () => {
  it('Game type has all required fields', () => {
    const game: Game = {
      id: 'steam_123',
      name: 'Test Game',
      executable_path: 'C:\\Games\\test.exe',
      install_dir: 'C:\\Games\\Test',
      source: 'steam',
      icon_path: null,
      last_played: null,
      playtime_seconds: 3600,
      is_running: false,
    }
    expect(game.id).toBe('steam_123')
    expect(game.source).toBe('steam')
  })

  it('GameSource accepts all valid sources', () => {
    const sources: GameSource[] = ['steam', 'epic', 'gog', 'ea', 'ubisoft', 'battlenet', 'microsoft', 'other']
    sources.forEach(s => {
      const game: Game = {
        id: '1',
        name: 'Test',
        executable_path: 'test.exe',
        install_dir: 'C:\\',
        source: s,
        icon_path: null,
        last_played: null,
        playtime_seconds: 0,
        is_running: false,
      }
      expect(game.source).toBe(s)
    })
  })

  it('AppSettings has defaults', () => {
    const settings: AppSettings = {
      app_name: 'Game Center',
      theme: 'ps5',
      transparency: 85,
      animations_enabled: true,
      sidebar_width: 72,
      sidebar_expanded_width: 240,
      reduce_motion: false,
    }
    expect(settings.theme).toBe('ps5')
    expect(settings.transparency).toBe(85)
  })
})