// Illustrative sample analytics. Values are deterministic so the UI is stable between reloads.
export type Range = '30d' | '90d' | '12m'

const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May']

function wave(n: number, base: number, growth: number, seed: number) {
  return Array.from({ length: n }, (_, i) => Math.round(base + growth * i + Math.sin(i * 1.3 + seed) * base * 0.06))
}

export function adoptionSeries(range: Range, scale = 1) {
  if (range === '30d') {
    const labels = ['W1', 'W2', 'W3', 'W4']
    return { labels, series: [
      { name: 'Component instances (k)', data: wave(4, 41 * scale, 1.2, 1) },
      { name: 'Detached instances (k)', data: wave(4, 4 * scale, -0.2, 2) },
    ] }
  }
  if (range === '90d') {
    const labels = ['Mar', 'Apr', 'May']
    return { labels, series: [
      { name: 'Component instances (k)', data: wave(3, 36 * scale, 3, 1) },
      { name: 'Detached instances (k)', data: wave(3, 5 * scale, -0.4, 2) },
    ] }
  }
  return { labels: MONTHS, series: [
    { name: 'Component instances (k)', data: wave(12, 14 * scale, 2.5, 1) },
    { name: 'Detached instances (k)', data: wave(12, 8 * scale, -0.35, 2) },
  ] }
}

export const MOST_REUSED = [
  { label: 'Button', value: 9820 },
  { label: 'Text Field', value: 6410 },
  { label: 'Data Table', value: 3980 },
  { label: 'Card', value: 3560 },
  { label: 'Chip', value: 2890 },
]

export const LEAST_ADOPTED = [
  { label: 'Time Picker', value: 12, sub: '1 product · Draft' },
  { label: 'Data Grid', value: 18, sub: '1 product · Draft' },
  { label: 'Navigation Rail', value: 46, sub: '2 products' },
  { label: 'Split Button', value: 51, sub: '2 products · In Review' },
]

export const HEALTH = [
  { label: 'Component status', value: 72, detail: '86 of 120 approved', tone: 'primary' as const },
  { label: 'Accessibility review', value: 64, detail: 'Manual review complete for 55 components', tone: 'warning' as const },
  { label: 'Token consistency', value: 91, detail: '218 of 240 tokens referenced correctly', tone: 'success' as const },
  { label: 'Documentation coverage', value: 78, detail: '94 component pages complete', tone: 'primary' as const },
  { label: 'Design-to-code alignment', value: 83, detail: '17 prop mismatches open', tone: 'success' as const },
]

export const A11Y_TREND = { labels: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'], series: [
  { name: 'Open issues', data: [48, 44, 39, 31, 27, 22] },
  { name: 'Resolved', data: [6, 10, 14, 21, 26, 31] },
] }

export const TURNAROUND = [
  { label: 'Triage', value: 2 },
  { label: 'Design', value: 5 },
  { label: 'A11y', value: 4 },
  { label: 'Eng', value: 6 },
  { label: 'Approval', value: 2 },
  { label: 'Release', value: 7 },
]

export const RELEASE_ACTIVITY = [
  { label: 'Dec', value: 2 }, { label: 'Jan', value: 3 }, { label: 'Feb', value: 4 }, { label: 'Mar', value: 6 }, { label: 'Apr', value: 3 }, { label: 'May', value: 5 },
]
