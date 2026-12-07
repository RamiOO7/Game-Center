import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Tauri APIs
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
  convertFileSrc: vi.fn((path) => `http://localhost:1420${path}`),
}))

vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn(() => Promise.resolve(() => {})),
}))

vi.mock('@tauri-apps/plugin-opener', () => ({
  openUrl: vi.fn(() => Promise.resolve()),
}))

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// CSS variables for themes
document.documentElement.style.setProperty('--bg-primary', '#121216')
document.documentElement.style.setProperty('--bg-secondary', '#1a1a20')
document.documentElement.style.setProperty('--bg-tertiary', '#23232b')
document.documentElement.style.setProperty('--bg-card', '#1e1e26')
document.documentElement.style.setProperty('--fg-primary', '#f0f0f5')
document.documentElement.style.setProperty('--fg-secondary', '#a0a0b0')
document.documentElement.style.setProperty('--fg-muted', '#6a6a7a')
document.documentElement.style.setProperty('--accent', '#00d4aa')
document.documentElement.style.setProperty('--accent-dim', '#00d4aa33')
document.documentElement.style.setProperty('--accent-strong', '#00e8bb')
document.documentElement.style.setProperty('--border', '#2a2a35')
document.documentElement.style.setProperty('--border-light', '#353542')
document.documentElement.style.setProperty('--danger', '#ff4757')
document.documentElement.style.setProperty('--danger-dim', '#ff475733')
document.documentElement.style.setProperty('--shadow-sm', '0 1px 2px rgba(0,0,0,0.3)')
document.documentElement.style.setProperty('--shadow-md', '0 4px 12px rgba(0,0,0,0.4)')
document.documentElement.style.setProperty('--shadow-lg', '0 8px 24px rgba(0,0,0,0.5)')
document.documentElement.style.setProperty('--radius-sm', '6px')
document.documentElement.style.setProperty('--radius-md', '10px')
document.documentElement.style.setProperty('--radius-lg', '16px')
document.documentElement.style.setProperty('--transition', '120ms ease')
document.documentElement.style.setProperty('--transition-slow', '200ms cubic-bezier(0.2, 0, 0, 1)')
document.documentElement.style.setProperty('--sidebar-width', '72px')
document.documentElement.style.setProperty('--sidebar-expanded', '240px')
document.documentElement.style.setProperty('--header-height', '56px')
document.documentElement.style.setProperty('--glass-bg', 'rgba(30, 30, 38, 0.7)')
document.documentElement.style.setProperty('--glass-border', 'rgba(255,255,255,0.08)')
document.documentElement.style.setProperty('--glass-shadow', '0 8px 32px rgba(0,0,0,0.3)')
document.documentElement.style.setProperty('--anim-enabled', '1')
document.documentElement.style.setProperty('--reduce-motion', '0')

// Mock getComputedStyle for theme tests
const originalGetComputedStyle = window.getComputedStyle
const cssVars: Record<string, string> = {
  '--bg-primary': '#121216',
  '--bg-secondary': '#1a1a20',
  '--bg-tertiary': '#23232b',
  '--bg-card': '#1e1e26',
  '--fg-primary': '#f0f0f5',
  '--fg-secondary': '#a0a0b0',
  '--fg-muted': '#6a6a7a',
  '--accent': '#00d4aa',
  '--accent-dim': '#00d4aa33',
  '--accent-strong': '#00e8bb',
  '--border': '#2a2a35',
  '--border-light': '#353542',
  '--danger': '#ff4757',
  '--danger-dim': '#ff475733',
  '--shadow-sm': '0 1px 2px rgba(0,0,0,0.3)',
  '--shadow-md': '0 4px 12px rgba(0,0,0,0.4)',
  '--shadow-lg': '0 8px 24px rgba(0,0,0,0.5)',
  '--radius-sm': '6px',
  '--radius-md': '10px',
  '--radius-lg': '16px',
  '--transition': '120ms ease',
  '--transition-slow': '200ms cubic-bezier(0.2, 0, 0, 1)',
  '--sidebar-width': '72px',
  '--sidebar-expanded': '240px',
  '--header-height': '56px',
  '--glass-bg': 'rgba(30, 30, 38, 0.7)',
  '--glass-border': 'rgba(255,255,255,0.08)',
  '--glass-shadow': '0 8px 32px rgba(0,0,0,0.3)',
  '--anim-enabled': '1',
  '--reduce-motion': '0',
}
window.getComputedStyle = vi.fn((element) => {
  if (element === document.documentElement) {
    return {
      getPropertyValue: (prop: string) => cssVars[prop] || '',
    } as CSSStyleDeclaration
  }
  return originalGetComputedStyle(element)
})

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks()
  localStorageMock.getItem.mockReset()
  localStorageMock.setItem.mockReset()
})