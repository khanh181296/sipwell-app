export const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'warning',
  'border',
  'input',
  'ring',
  'overlay',
  'deep',
  'aqua',
  'foam',
  'coral',
  'wave',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '236 248 251',
    foreground: '10 52 72',
    card: '255 255 255',
    'card-foreground': '10 52 72',
    muted: '222 241 247',
    'muted-foreground': '74 112 130',
    primary: '0 136 196',
    'primary-foreground': '255 255 255',
    secondary: '204 238 246',
    'secondary-foreground': '6 78 110',
    destructive: '226 72 72',
    'destructive-foreground': '255 255 255',
    success: '32 168 128',
    warning: '236 156 40',
    border: '200 228 238',
    input: '180 214 228',
    ring: '0 136 196',
    overlay: '10 40 56',
    deep: '8 62 104',
    aqua: '56 206 220',
    foam: '236 252 255',
    coral: '255 122 102',
    wave: '120 210 240',
  },
  dark: {
    background: '6 26 40',
    foreground: '226 244 250',
    card: '12 40 58',
    'card-foreground': '226 244 250',
    muted: '18 52 72',
    'muted-foreground': '140 180 198',
    primary: '64 196 240',
    'primary-foreground': '4 30 44',
    secondary: '16 66 92',
    'secondary-foreground': '200 236 248',
    destructive: '255 110 110',
    'destructive-foreground': '45 10 10',
    success: '90 210 160',
    warning: '250 186 80',
    border: '26 70 94',
    input: '34 84 110',
    ring: '64 196 240',
    overlay: '0 0 0',
    deep: '4 20 34',
    aqua: '64 220 230',
    foam: '220 248 252',
    coral: '255 140 120',
    wave: '30 110 160',
  },
}

export function toRgb(channels: string, alpha = 1) {
  const [r, g, b] = channels.split(' ')
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getColors(scheme: ColorSchemeName) {
  return Object.fromEntries(
    COLOR_TOKENS.map((token) => [token, toRgb(palette[scheme][token])]),
  ) as Record<ColorToken, string>
}
