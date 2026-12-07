import type { Theme } from './types'

export const THEMES: Theme[] = [
  {
    id: 'ps5',
    name: 'PlayStation 5',
    description: 'Estilo PS5 oficial - oscuro con acento azul/verde',
    preview: 'linear-gradient(135deg, #006fc9 0%, #00d4aa 100%)',
    cssVars: {
      '--bg-primary': '#121216',
      '--bg-secondary': '#1a1a20',
      '--bg-tertiary': '#23232b',
      '--bg-card': '#1e1e26',
      '--bg-card-hover': '#262630',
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
      '--glass-bg': 'rgba(30, 30, 38, 0.7)',
      '--glass-border': 'rgba(255,255,255,0.08)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.3)',
    }
  },
  {
    id: 'glass-neon',
    name: 'Glass Neon',
    description: 'Vidrio esmerilado con neón cian/magenta - estilo imagen referencia',
    preview: 'linear-gradient(135deg, #00ffff 0%, #ff00ff 50%, #ffff00 100%)',
    cssVars: {
      '--bg-primary': '#0a0a12',
      '--bg-secondary': '#11111a',
      '--bg-tertiary': '#181824',
      '--bg-card': 'rgba(20, 20, 35, 0.6)',
      '--bg-card-hover': 'rgba(30, 30, 50, 0.7)',
      '--fg-primary': '#f0f8ff',
      '--fg-secondary': '#b0c4de',
      '--fg-muted': '#708090',
      '--accent': '#00ffff',
      '--accent-dim': '#00ffff22',
      '--accent-strong': '#33ffff',
      '--border': 'rgba(0, 255, 255, 0.2)',
      '--border-light': 'rgba(0, 255, 255, 0.4)',
      '--danger': '#ff0066',
      '--danger-dim': '#ff006633',
      '--shadow-sm': '0 1px 3px rgba(0,0,0,0.5)',
      '--shadow-md': '0 4px 20px rgba(0,255,255,0.15), 0 2px 8px rgba(0,0,0,0.3)',
      '--shadow-lg': '0 8px 40px rgba(0,255,255,0.2), 0 4px 16px rgba(0,0,0,0.4)',
      '--glass-bg': 'rgba(15, 15, 30, 0.5)',
      '--glass-border': 'rgba(0, 255, 255, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0, 255, 255, 0.1), inset 0 1px 0 rgba(255,255,255,0.1)',
    }
  },
  {
    id: 'steam',
    name: 'Steam',
    description: 'Azul Steam clásico con tonos grises oscuros',
    preview: 'linear-gradient(135deg, #1b2838 0%, #171a21 100%)',
    cssVars: {
      '--bg-primary': '#171a21',
      '--bg-secondary': '#1b2838',
      '--bg-tertiary': '#2a475e',
      '--bg-card': '#1e2d3d',
      '--bg-card-hover': '#233849',
      '--fg-primary': '#c7d5e0',
      '--fg-secondary': '#8f98a0',
      '--fg-muted': '#677077',
      '--accent': '#66c0f4',
      '--accent-dim': '#66c0f433',
      '--accent-strong': '#8ad0f8',
      '--border': '#2a475e',
      '--border-light': '#3a5a7a',
      '--danger': '#e84a3a',
      '--danger-dim': '#e84a3a33',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.4)',
      '--shadow-md': '0 4px 12px rgba(0,0,0,0.5)',
      '--shadow-lg': '0 8px 24px rgba(0,0,0,0.6)',
      '--glass-bg': 'rgba(30, 45, 61, 0.7)',
      '--glass-border': 'rgba(102, 192, 244, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.4)',
    }
  },
  {
    id: 'xbox',
    name: 'Xbox',
    description: 'Verde Xbox con fondo negro profundo',
    preview: 'linear-gradient(135deg, #000000 0%, #107c10 100%)',
    cssVars: {
      '--bg-primary': '#000000',
      '--bg-secondary': '#0a0a0a',
      '--bg-tertiary': '#1a1a1a',
      '--bg-card': '#111111',
      '--bg-card-hover': '#1a1a1a',
      '--fg-primary': '#ffffff',
      '--fg-secondary': '#b0b0b0',
      '--fg-muted': '#707070',
      '--accent': '#107c10',
      '--accent-dim': '#107c1033',
      '--accent-strong': '#15a015',
      '--border': '#2a2a2a',
      '--border-light': '#3a3a3a',
      '--danger': '#e81123',
      '--danger-dim': '#e8112333',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.5)',
      '--shadow-md': '0 4px 12px rgba(16,124,16,0.3)',
      '--shadow-lg': '0 8px 24px rgba(16,124,16,0.4)',
      '--glass-bg': 'rgba(20, 20, 20, 0.8)',
      '--glass-border': 'rgba(16, 124, 16, 0.2)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.5)',
    }
  },
  {
    id: 'nintendo',
    name: 'Nintendo Switch',
    description: 'Rojo Nintendo vibrante sobre blanco/gris suave',
    preview: 'linear-gradient(135deg, #e60012 0%, #ffffff 100%)',
    cssVars: {
      '--bg-primary': '#fafafa',
      '--bg-secondary': '#f0f0f0',
      '--bg-tertiary': '#e0e0e0',
      '--bg-card': '#ffffff',
      '--bg-card-hover': '#f5f5f5',
      '--fg-primary': '#1a1a1a',
      '--fg-secondary': '#4a4a4a',
      '--fg-muted': '#8a8a8a',
      '--accent': '#e60012',
      '--accent-dim': '#e6001222',
      '--accent-strong': '#ff0015',
      '--border': '#d0d0d0',
      '--border-light': '#c0c0c0',
      '--danger': '#e60012',
      '--danger-dim': '#e6001233',
      '--shadow-sm': '0 1px 3px rgba(0,0,0,0.08)',
      '--shadow-md': '0 4px 12px rgba(230,0,18,0.15)',
      '--shadow-lg': '0 8px 24px rgba(230,0,18,0.2)',
      '--glass-bg': 'rgba(255, 255, 255, 0.8)',
      '--glass-border': 'rgba(230, 0, 18, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.08)',
    }
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk 2077',
    description: 'Rosa neón y amarillo sobre negro profundo',
    preview: 'linear-gradient(135deg, #ff006e 0%, #fbff00 100%)',
    cssVars: {
      '--bg-primary': '#0a0012',
      '--bg-secondary': '#12001a',
      '--bg-tertiary': '#1a0025',
      '--bg-card': '#16001f',
      '--bg-card-hover': '#1f002a',
      '--fg-primary': '#fff0f5',
      '--fg-secondary': '#d0a0c0',
      '--fg-muted': '#805070',
      '--accent': '#ff006e',
      '--accent-dim': '#ff006e33',
      '--accent-strong': '#ff338a',
      '--border': '#3d0033',
      '--border-light': '#5a004a',
      '--danger': '#fbff00',
      '--danger-dim': '#fbff0033',
      '--shadow-sm': '0 1px 3px rgba(0,0,0,0.5)',
      '--shadow-md': '0 4px 20px rgba(255,0,110,0.3), 0 2px 8px rgba(0,0,0,0.4)',
      '--shadow-lg': '0 8px 40px rgba(255,0,110,0.4), 0 4px 16px rgba(0,0,0,0.5)',
      '--glass-bg': 'rgba(20, 0, 30, 0.7)',
      '--glass-border': 'rgba(255, 0, 110, 0.2)',
      '--glass-shadow': '0 8px 32px rgba(255, 0, 110, 0.15)',
    }
  },
  {
    id: 'retro',
    name: 'Retro CRT',
    description: 'Verde fosforescente estilo terminal CRT antigua',
    preview: 'linear-gradient(135deg, #003300 0%, #00ff00 100%)',
    cssVars: {
      '--bg-primary': '#001100',
      '--bg-secondary': '#001a00',
      '--bg-tertiary': '#002200',
      '--bg-card': '#001500',
      '--bg-card-hover': '#002000',
      '--fg-primary': '#00ff00',
      '--fg-secondary': '#00cc00',
      '--fg-muted': '#006600',
      '--accent': '#00ff00',
      '--accent-dim': '#00ff0022',
      '--accent-strong': '#33ff33',
      '--border': '#004400',
      '--border-light': '#006600',
      '--danger': '#ff0000',
      '--danger-dim': '#ff000033',
      '--shadow-sm': '0 1px 3px rgba(0,0,0,0.5)',
      '--shadow-md': '0 4px 20px rgba(0,255,0,0.2)',
      '--shadow-lg': '0 8px 40px rgba(0,255,0,0.3)',
      '--glass-bg': 'rgba(0, 20, 0, 0.8)',
      '--glass-border': 'rgba(0, 255, 0, 0.2)',
      '--glass-shadow': '0 8px 32px rgba(0, 255, 0, 0.1)',
    }
  },
  {
    id: 'minimal-dark',
    name: 'Minimal Dark',
    description: 'Negro puro, sin acentos de color - solo jerarquía visual',
    preview: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
    cssVars: {
      '--bg-primary': '#000000',
      '--bg-secondary': '#0a0a0a',
      '--bg-tertiary': '#141414',
      '--bg-card': '#0d0d0d',
      '--bg-card-hover': '#141414',
      '--fg-primary': '#ffffff',
      '--fg-secondary': '#aaaaaa',
      '--fg-muted': '#666666',
      '--accent': '#ffffff',
      '--accent-dim': '#ffffff22',
      '--accent-strong': '#ffffff',
      '--border': '#222222',
      '--border-light': '#333333',
      '--danger': '#ff3333',
      '--danger-dim': '#ff333333',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.5)',
      '--shadow-md': '0 4px 12px rgba(0,0,0,0.6)',
      '--shadow-lg': '0 8px 24px rgba(0,0,0,0.7)',
      '--glass-bg': 'rgba(13, 13, 13, 0.9)',
      '--glass-border': 'rgba(255,255,255,0.05)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.5)',
    }
  },
  {
    id: 'minimal-light',
    name: 'Minimal Light',
    description: 'Blanco puro, tipografía y espacio - cero color',
    preview: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
    cssVars: {
      '--bg-primary': '#ffffff',
      '--bg-secondary': '#fafafa',
      '--bg-tertiary': '#f0f0f0',
      '--bg-card': '#ffffff',
      '--bg-card-hover': '#f5f5f5',
      '--fg-primary': '#000000',
      '--fg-secondary': '#444444',
      '--fg-muted': '#888888',
      '--accent': '#000000',
      '--accent-dim': '#00000022',
      '--accent-strong': '#000000',
      '--border': '#e0e0e0',
      '--border-light': '#d0d0d0',
      '--danger': '#cc0000',
      '--danger-dim': '#cc000033',
      '--shadow-sm': '0 1px 3px rgba(0,0,0,0.06)',
      '--shadow-md': '0 4px 12px rgba(0,0,0,0.1)',
      '--shadow-lg': '0 8px 24px rgba(0,0,0,0.12)',
      '--glass-bg': 'rgba(255, 255, 255, 0.9)',
      '--glass-border': 'rgba(0,0,0,0.05)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.06)',
    }
  },
  {
    id: 'dracula',
    name: 'Dracula',
    description: 'Púrpura oscuro con acentos cian/rosa - tema popular',
    preview: 'linear-gradient(135deg, #282a36 0%, #bd93f9 100%)',
    cssVars: {
      '--bg-primary': '#282a36',
      '--bg-secondary': '#343746',
      '--bg-tertiary': '#44475a',
      '--bg-card': '#2d2f3d',
      '--bg-card-hover': '#3a3d4e',
      '--fg-primary': '#f8f8f2',
      '--fg-secondary': '#b0b0c8',
      '--fg-muted': '#7a7a9a',
      '--accent': '#8be9fd',
      '--accent-dim': '#8be9fd33',
      '--accent-strong': '#a0f0ff',
      '--border': '#44475a',
      '--border-light': '#5a5d7a',
      '--danger': '#ff5555',
      '--danger-dim': '#ff555533',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.3)',
      '--shadow-md': '0 4px 12px rgba(139,233,253,0.2)',
      '--shadow-lg': '0 8px 24px rgba(139,233,253,0.3)',
      '--glass-bg': 'rgba(45, 47, 61, 0.8)',
      '--glass-border': 'rgba(139, 233, 253, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.4)',
    }
  },
  {
    id: 'nord',
    name: 'Nord',
    description: 'Azul ártico frío y limpio - tonos polares',
    preview: 'linear-gradient(135deg, #2e3440 0%, #88c0d0 100%)',
    cssVars: {
      '--bg-primary': '#2e3440',
      '--bg-secondary': '#3b4252',
      '--bg-tertiary': '#434c5e',
      '--bg-card': '#343a4a',
      '--bg-card-hover': '#3e465a',
      '--fg-primary': '#eceff4',
      '--fg-secondary': '#b8c0d0',
      '--fg-muted': '#7a8498',
      '--accent': '#88c0d0',
      '--accent-dim': '#88c0d033',
      '--accent-strong': '#a0d0e0',
      '--border': '#434c5e',
      '--border-light': '#4c566a',
      '--danger': '#bf616a',
      '--danger-dim': '#bf616a33',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.3)',
      '--shadow-md': '0 4px 12px rgba(136,192,208,0.2)',
      '--shadow-lg': '0 8px 24px rgba(136,192,208,0.3)',
      '--glass-bg': 'rgba(52, 58, 74, 0.8)',
      '--glass-border': 'rgba(136, 192, 208, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.3)',
    }
  },
  {
    id: 'rose-pine',
    name: 'Rose Pine',
    description: 'Rosa suave y pino cálido - estética cozy',
    preview: 'linear-gradient(135deg, #191724 0%, #eb6f92 100%)',
    cssVars: {
      '--bg-primary': '#191724',
      '--bg-secondary': '#1f1d2e',
      '--bg-tertiary': '#26233a',
      '--bg-card': '#1f1d2e',
      '--bg-card-hover': '#26233a',
      '--fg-primary': '#e0def4',
      '--fg-secondary': '#908caa',
      '--fg-muted': '#6e6a86',
      '--accent': '#eb6f92',
      '--accent-dim': '#eb6f9233',
      '--accent-strong': '#f08ab0',
      '--border': '#26233a',
      '--border-light': '#393552',
      '--danger': '#eb6f92',
      '--danger-dim': '#eb6f9233',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.3)',
      '--shadow-md': '0 4px 12px rgba(235,111,146,0.2)',
      '--shadow-lg': '0 8px 24px rgba(235,111,146,0.3)',
      '--glass-bg': 'rgba(31, 29, 46, 0.8)',
      '--glass-border': 'rgba(235, 111, 146, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.3)',
    }
  },
  {
    id: 'catppuccin',
    name: 'Catppuccin Mocha',
    description: 'Tonos pastel cálidos - café con leche',
    preview: 'linear-gradient(135deg, #1e1e2e 0%, #f5e0dc 100%)',
    cssVars: {
      '--bg-primary': '#1e1e2e',
      '--bg-secondary': '#29293d',
      '--bg-tertiary': '#313244',
      '--bg-card': '#252537',
      '--bg-card-hover': '#2d2d42',
      '--fg-primary': '#cdd6f4',
      '--fg-secondary': '#bac2de',
      '--fg-muted': '#7f849c',
      '--accent': '#f5e0dc',
      '--accent-dim': '#f5e0dc33',
      '--accent-strong': '#f9e9e1',
      '--border': '#313244',
      '--border-light': '#45475a',
      '--danger': '#f38ba8',
      '--danger-dim': '#f38ba833',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.3)',
      '--shadow-md': '0 4px 12px rgba(245,224,220,0.2)',
      '--shadow-lg': '0 8px 24px rgba(245,224,220,0.3)',
      '--glass-bg': 'rgba(37, 37, 55, 0.8)',
      '--glass-border': 'rgba(245, 224, 220, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.3)',
    }
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    description: 'Azul nocturno vibrante - estilo VS Code popular',
    preview: 'linear-gradient(135deg, #1a1b26 0%, #7aa2f7 100%)',
    cssVars: {
      '--bg-primary': '#1a1b26',
      '--bg-secondary': '#24283b',
      '--bg-tertiary': '#292e42',
      '--bg-card': '#1f2335',
      '--bg-card-hover': '#252a3f',
      '--fg-primary': '#c0caf5',
      '--fg-secondary': '#9aa5ce',
      '--fg-muted': '#6b7280',
      '--accent': '#7aa2f7',
      '--accent-dim': '#7aa2f733',
      '--accent-strong': '#9ab5f7',
      '--border': '#292e42',
      '--border-light': '#3b4261',
      '--danger': '#f7768e',
      '--danger-dim': '#f7768e33',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.3)',
      '--shadow-md': '0 4px 12px rgba(122,162,247,0.2)',
      '--shadow-lg': '0 8px 24px rgba(122,162,247,0.3)',
      '--glass-bg': 'rgba(31, 35, 53, 0.8)',
      '--glass-border': 'rgba(122, 162, 247, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.3)',
    }
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox',
    description: 'Tierra cálida retro - marrones y naranjas suaves',
    preview: 'linear-gradient(135deg, #282828 0%, #fabd2f 100%)',
    cssVars: {
      '--bg-primary': '#282828',
      '--bg-secondary': '#32302f',
      '--bg-tertiary': '#3c3836',
      '--bg-card': '#2d2a29',
      '--bg-card-hover': '#353230',
      '--fg-primary': '#ebdbb2',
      '--fg-secondary': '#a89984',
      '--fg-muted': '#7c6f64',
      '--accent': '#fabd2f',
      '--accent-dim': '#fabd2f33',
      '--accent-strong': '#fad07a',
      '--border': '#3c3836',
      '--border-light': '#504945',
      '--danger': '#fb4934',
      '--danger-dim': '#fb493433',
      '--shadow-sm': '0 1px 2px rgba(0,0,0,0.3)',
      '--shadow-md': '0 4px 12px rgba(250,189,47,0.2)',
      '--shadow-lg': '0 8px 24px rgba(250,189,47,0.3)',
      '--glass-bg': 'rgba(45, 42, 41, 0.8)',
      '--glass-border': 'rgba(250, 189, 47, 0.15)',
      '--glass-shadow': '0 8px 32px rgba(0,0,0,0.3)',
    }
  },
]

export function applyTheme(theme: Theme, transparency: number = 85) {
  const root = document.documentElement
  const opacity = transparency / 100

  // Apply CSS variables
  Object.entries(theme.cssVars).forEach(([key, value]) => {
    if (key === '--glass-bg') {
      // Handle glass-bg with transparency - parse rgba or hex
      const rgb = parseRgb(value)
      if (rgb) {
        root.style.setProperty(key, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity * 0.7})`)
      } else {
        root.style.setProperty(key, value)
      }
    } else {
      root.style.setProperty(key, value)
    }
  })

  // Apply transparency to main backgrounds
  const bgPrimary = getComputedStyle(root).getPropertyValue('--bg-primary').trim()
  const bgSecondary = getComputedStyle(root).getPropertyValue('--bg-secondary').trim()
  const bgCard = getComputedStyle(root).getPropertyValue('--bg-card').trim()

  if (bgPrimary) root.style.setProperty('--bg-primary-runtime', applyOpacity(bgPrimary, opacity))
  if (bgSecondary) root.style.setProperty('--bg-secondary-runtime', applyOpacity(bgSecondary, opacity))
  if (bgCard) root.style.setProperty('--bg-card-runtime', applyOpacity(bgCard, opacity * 0.9))
}

export function parseRgb(color: string): { r: number; g: number; b: number } | null {
  // Handle rgba(r, g, b, a)
  const rgbaMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1]),
      g: parseInt(rgbaMatch[2]),
      b: parseInt(rgbaMatch[3]),
    }
  }
  // Handle #rrggbb or #rgb
  if (color.startsWith('#')) {
    const hex = color.slice(1)
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      }
    }
    if (hex.length === 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      }
    }
  }
  return null
}

export function applyOpacity(color: string, opacity: number): string {
  if (color.startsWith('rgba')) {
    return color.replace(/[\d.]+\)$/, `${opacity})`)
  }
  if (color.startsWith('rgb')) {
    return color.replace('rgb', 'rgba').replace(')', `, ${opacity})`)
  }
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16)
    const g = parseInt(color.slice(3, 5), 16)
    const b = parseInt(color.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${opacity})`
  }
  // Handle rgba string
  const rgb = parseRgb(color)
  if (rgb) {
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`
  }
  return color
}

export function getThemeById(id: string): Theme | undefined {
  return THEMES.find(t => t.id === id)
}