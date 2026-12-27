import { Hct, TonalPalette, argbFromHex, hexFromArgb } from '@material/material-color-utilities'

// Color math helpers used by the theme engine and contrast tools.

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(n)) return [0, 0, 0]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase()
}

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }
  return [h, s * 100, l * 100]
}

export function hslToHex(h: number, s: number, l: number) {
  s /= 100
  l /= 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255)
}

/**
 * Returns a Material 3 tone (0 = black, 100 = white) using the HCT color space.
 * Pass `chroma` to build low-chroma neutral palettes from the source hue.
 */
export function tone(hex: string, t: number, chroma?: number) {
  const src = Hct.fromInt(argbFromHex(hex))
  const pal = chroma === undefined ? TonalPalette.fromInt(argbFromHex(hex)) : TonalPalette.fromHueAndChroma(src.hue, chroma)
  return hexFromArgb(pal.tone(t)).toUpperCase()
}

export const TONE_STEPS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100]

export function palette(hex: string, chroma?: number) {
  return TONE_STEPS.map((t) => ({ tone: t, hex: tone(hex, t, chroma) }))
}

function channel(v: number) {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrast(a: string, b: string) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

export type ContrastGrade = { ratio: number; aaText: boolean; aaLarge: boolean; aaaText: boolean; ui: boolean }

export function grade(fg: string, bg: string): ContrastGrade {
  const ratio = contrast(fg, bg)
  return { ratio, aaText: ratio >= 4.5, aaLarge: ratio >= 3, aaaText: ratio >= 7, ui: ratio >= 3 }
}

export function isHex(v: string) {
  return /^#?[0-9a-fA-F]{6}$/.test(v.trim())
}
