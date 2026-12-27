import { DynamicScheme, Hct, TonalPalette, Variant, argbFromHex, hexFromArgb } from '@material/material-color-utilities'
import { contrast, tone } from './color'
import type { Density, FontFamily, Organisation, Product } from '../data/themes'

export const STATUS_SEEDS = { error: '#B3261E', success: '#2E7D32', warning: '#B26A00', info: '#0061A4' }

/** Official Material Design 3 baseline scheme (source #6750A4). */
export const M3_BASELINE: Record<'light' | 'dark', Record<string, string>> = {
  light: {
    primary: '#6750A4', 'on-primary': '#FFFFFF', 'primary-container': '#EADDFF', 'on-primary-container': '#21005D',
    secondary: '#625B71', 'on-secondary': '#FFFFFF', 'secondary-container': '#E8DEF8', 'on-secondary-container': '#1D192B',
    tertiary: '#7D5260', 'on-tertiary': '#FFFFFF', 'tertiary-container': '#FFD8E4', 'on-tertiary-container': '#31111D',
    error: '#B3261E', 'on-error': '#FFFFFF', 'error-container': '#F9DEDC', 'on-error-container': '#410E0B',
    surface: '#FEF7FF', 'surface-dim': '#DED8E1', 'surface-container-lowest': '#FFFFFF', 'surface-container-low': '#F7F2FA',
    'surface-container': '#F3EDF7', 'surface-container-high': '#ECE6F0', 'surface-container-highest': '#E6E0E9',
    'on-surface': '#1D1B20', 'on-surface-variant': '#49454F', outline: '#79747E', 'outline-variant': '#CAC4D0',
    'inverse-surface': '#322F35', 'inverse-on-surface': '#F5EFF7',
  },
  dark: {
    primary: '#D0BCFF', 'on-primary': '#381E72', 'primary-container': '#4F378B', 'on-primary-container': '#EADDFF',
    secondary: '#CCC2DC', 'on-secondary': '#332D41', 'secondary-container': '#4A4458', 'on-secondary-container': '#E8DEF8',
    tertiary: '#EFB8C8', 'on-tertiary': '#492532', 'tertiary-container': '#633B48', 'on-tertiary-container': '#FFD8E4',
    error: '#F2B8B5', 'on-error': '#601410', 'error-container': '#8C1D18', 'on-error-container': '#F9DEDC',
    surface: '#141218', 'surface-dim': '#141218', 'surface-container-lowest': '#0F0D13', 'surface-container-low': '#1D1B20',
    'surface-container': '#211F26', 'surface-container-high': '#2B2930', 'surface-container-highest': '#36343B',
    'on-surface': '#E6E0E9', 'on-surface-variant': '#CAC4D0', outline: '#938F99', 'outline-variant': '#49454F',
    'inverse-surface': '#E6E0E9', 'inverse-on-surface': '#322F35',
  },
}

export type ResolvedTheme = {
  tokens: Record<string, string>
  font: FontFamily
  radius: number
  density: Density
  primarySource: string
}

const hex = (argb: number) => hexFromArgb(argb).toUpperCase()

/** M3 tone mapping for an extra role family (success / warning / info) that Material does not define. */
function statusRoles(seed: string, name: string, dark: boolean) {
  const p = TonalPalette.fromInt(argbFromHex(seed))
  const [a, b, c, d] = dark ? [80, 20, 30, 90] : [40, 100, 90, 10]
  return { [name]: hex(p.tone(a)), ['on-' + name]: hex(p.tone(b)), [name + '-container']: hex(p.tone(c)), ['on-' + name + '-container']: hex(p.tone(d)) }
}

/** Builds a Material 3 DynamicScheme that keeps each brand color as its own key palette. */
function brandScheme(primary: string, secondary: string, tertiary: string, dark: boolean) {
  const src = Hct.fromInt(argbFromHex(primary))
  return new DynamicScheme({
    sourceColorHct: src,
    variant: Variant.FIDELITY,
    contrastLevel: 0,
    isDark: dark,
    primaryPalette: TonalPalette.fromInt(argbFromHex(primary)),
    secondaryPalette: TonalPalette.fromInt(argbFromHex(secondary)),
    tertiaryPalette: TonalPalette.fromInt(argbFromHex(tertiary)),
    neutralPalette: TonalPalette.fromHueAndChroma(src.hue, 4),
    neutralVariantPalette: TonalPalette.fromHueAndChroma(src.hue, 8),
    errorPalette: TonalPalette.fromInt(argbFromHex(STATUS_SEEDS.error)),
  })
}

export function resolveTheme(org: Organisation, product: Product | undefined, dark: boolean): ResolvedTheme {
  const o = product?.overrides ?? {}
  const primarySrc = o.primary ?? org.primary
  const status = { ...statusRoles(STATUS_SEEDS.success, 'success', dark), ...statusRoles(STATUS_SEEDS.warning, 'warning', dark), ...statusRoles(STATUS_SEEDS.info, 'info', dark) }
  let tokens: Record<string, string>
  const untouched = org.primary.toUpperCase() === '#6750A4' && org.secondary.toUpperCase() === '#625B71' && org.tertiary.toUpperCase() === '#7D5260'
  if (org.baseline && untouched && !o.primary) {
    tokens = { ...M3_BASELINE[dark ? 'dark' : 'light'], ...status }
  } else {
    const s = brandScheme(primarySrc, org.secondary, org.tertiary, dark)
    tokens = {
      primary: hex(s.primary), 'on-primary': hex(s.onPrimary), 'primary-container': hex(s.primaryContainer), 'on-primary-container': hex(s.onPrimaryContainer),
      secondary: hex(s.secondary), 'on-secondary': hex(s.onSecondary), 'secondary-container': hex(s.secondaryContainer), 'on-secondary-container': hex(s.onSecondaryContainer),
      tertiary: hex(s.tertiary), 'on-tertiary': hex(s.onTertiary), 'tertiary-container': hex(s.tertiaryContainer), 'on-tertiary-container': hex(s.onTertiaryContainer),
      error: hex(s.error), 'on-error': hex(s.onError), 'error-container': hex(s.errorContainer), 'on-error-container': hex(s.onErrorContainer),
      surface: hex(s.surface), 'surface-dim': hex(s.surfaceDim), 'surface-container-lowest': hex(s.surfaceContainerLowest), 'surface-container-low': hex(s.surfaceContainerLow),
      'surface-container': hex(s.surfaceContainer), 'surface-container-high': hex(s.surfaceContainerHigh), 'surface-container-highest': hex(s.surfaceContainerHighest),
      'on-surface': hex(s.onSurface), 'on-surface-variant': hex(s.onSurfaceVariant), outline: hex(s.outline), 'outline-variant': hex(s.outlineVariant),
      'inverse-surface': hex(s.inverseSurface), 'inverse-on-surface': hex(s.inverseOnSurface),
      ...status,
    }
  }
  return { tokens, font: org.font, radius: o.radius ?? org.radius, density: o.density ?? 'comfortable', primarySource: primarySrc }
}

/** Material 3 shape scale. At the default base of 12px: 4 / 8 / 12 / 16 / 28. */
export function radiusScale(base: number) {
  return { xs: Math.round(base / 3), sm: Math.round((base * 2) / 3), md: base, lg: Math.round((base * 4) / 3), xl: Math.round((base * 7) / 3) }
}

export function themeToCssVars(theme: ResolvedTheme): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [k, v] of Object.entries(theme.tokens)) vars['--c-' + k] = v
  const r = radiusScale(theme.radius)
  vars['--r-xs'] = r.xs + 'px'
  vars['--r-sm'] = r.sm + 'px'
  vars['--r-md'] = r.md + 'px'
  vars['--r-lg'] = r.lg + 'px'
  vars['--r-xl'] = r.xl + 'px'
  vars['--app-font'] = `'${theme.font}'`
  return vars
}

export function overrideGuardrail(primary: string) {
  const lightPrimary = tone(primary, 40)
  const onPrimary = contrast(lightPrimary, '#FFFFFF')
  const vsSurface = contrast(lightPrimary, tone(primary, 98, 4))
  return { onPrimary, vsSurface, pass: onPrimary >= 4.5 && vsSurface >= 3 }
}
