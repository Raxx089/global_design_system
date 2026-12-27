import { useState } from 'react'
import { cx } from './gds'

const SERIES_COLORS = ['var(--c-primary)', 'var(--c-tertiary)', 'var(--c-secondary)', 'var(--c-warning)', 'var(--c-success)', 'var(--c-error)']

export function LineChart({ labels, series, height = 200, unit = '' }: { labels: string[]; series: { name: string; data: number[] }[]; height?: number; unit?: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 600
  const H = height
  const pad = { l: 36, r: 12, t: 12, b: 24 }
  const max = Math.max(...series.flatMap((s) => s.data)) * 1.1 || 1
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, labels.length - 1)
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t))
  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label={`Line chart: ${series.map((s) => s.name).join(', ')}`} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--c-outline-variant)" strokeDasharray="2 4" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="10" fill="var(--c-on-surface-variant)">
              {t}
            </text>
          </g>
        ))}
        {labels.map((l, i) => (
          <text key={l + i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="var(--c-on-surface-variant)">
            {l}
          </text>
        ))}
        {series.map((s, si) => {
          const d = s.data.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
          return (
            <g key={s.name}>
              {si === 0 && <path d={`${d} L${x(s.data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={SERIES_COLORS[si]} opacity={0.08} />}
              <path d={d} fill="none" stroke={SERIES_COLORS[si % SERIES_COLORS.length]} strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
              {hover !== null && <circle cx={x(hover)} cy={y(s.data[hover])} r={4} fill="var(--c-surface-container-lowest)" stroke={SERIES_COLORS[si % SERIES_COLORS.length]} strokeWidth={2} />}
            </g>
          )
        })}
        {labels.map((_, i) => (
          <rect key={i} x={x(i) - (W - pad.l - pad.r) / labels.length / 2} y={0} width={(W - pad.l - pad.r) / labels.length} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="var(--c-outline)" strokeWidth={1} pointerEvents="none" />}
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-surface-variant">
        {series.map((s, i) => (
          <span key={s.name} className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full" style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} />
            {s.name}
            {hover !== null && <strong className="font-semibold text-on-surface tabular-nums">{s.data[hover]}{unit}</strong>}
          </span>
        ))}
        {hover !== null && <span className="ml-auto">{labels[hover]}</span>}
      </figcaption>
    </figure>
  )
}

export function BarChart({ data, height = 180, unit = '', color = 'var(--c-primary)' }: { data: { label: string; value: number }[]; height?: number; unit?: string; color?: string }) {
  const max = Math.max(...data.map((d) => d.value)) || 1
  return (
    <div className="flex items-end gap-2" style={{ height }} role="img" aria-label={`Bar chart: ${data.map((d) => `${d.label} ${d.value}${unit}`).join(', ')}`}>
      {data.map((d) => (
        <div key={d.label} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
          <span className="text-[11px] font-medium text-on-surface-variant tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
            {d.value}
            {unit}
          </span>
          <div className="w-full max-w-10 rounded-t-sm transition-[height] duration-500" style={{ height: `${(d.value / max) * 78}%`, background: color }} />
          <span className="w-full truncate text-center text-[11px] text-on-surface-variant">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export function HBarList({ items, max, unit = '', tone = 'primary' }: { items: { label: string; value: number; sub?: string }[]; max?: number; unit?: string; tone?: 'primary' | 'tertiary' | 'warning' | 'error' }) {
  const m = max ?? Math.max(...items.map((i) => i.value))
  const color = { primary: 'bg-primary', tertiary: 'bg-tertiary', warning: 'bg-warning', error: 'bg-error' }[tone]
  return (
    <ul className="flex flex-col gap-3">
      {items.map((i) => (
        <li key={i.label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate">{i.label}</span>
            <span className="shrink-0 text-xs text-on-surface-variant tabular-nums">
              {i.sub ?? `${i.value}${unit}`}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-highest">
            <div className={cx('h-full rounded-full', color)} style={{ width: `${(i.value / m) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function Donut({ segments, size = 140, label, sub }: { segments: { label: string; value: number; color: string }[]; size?: number; label?: string; sub?: string }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1
  const r = 42
  const c = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(', ')}>
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--c-surface-container-highest)" strokeWidth="10" />
          {segments.map((s) => {
            const len = (s.value / total) * c
            const el = <circle key={s.label} cx="50" cy="50" r={r} fill="none" stroke={s.color} strokeWidth="10" strokeDasharray={`${Math.max(0, len - 1.5)} ${c}`} strokeDashoffset={-acc} />
            acc += len
            return el
          })}
        </svg>
        {label && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-semibold tabular-nums">{label}</span>
            {sub && <span className="text-[11px] text-on-surface-variant">{sub}</span>}
          </div>
        )}
      </div>
      <ul className="flex flex-col gap-1.5 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="size-2.5 rounded-xs" style={{ background: s.color }} />
            <span className="text-on-surface-variant">{s.label}</span>
            <span className="ml-auto pl-3 font-medium tabular-nums">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Sparkline({ data, color = 'var(--c-primary)', width = 80, height = 24 }: { data: number[]; color?: string; width?: number; height?: number }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${(i / (data.length - 1)) * width},${height - ((v - min) / (max - min || 1)) * (height - 2) - 1}`).join(' ')
  return (
    <svg width={width} height={height} aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Ring({ value, size = 56, tone = 'primary', label }: { value: number; size?: number; tone?: 'primary' | 'success' | 'warning' | 'error'; label?: string }) {
  const r = 22
  const c = 2 * Math.PI * r
  const color = `var(--c-${tone})`
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label ?? ''} ${value}%`}>
      <svg viewBox="0 0 50 50" className="size-full -rotate-90">
        <circle cx="25" cy="25" r={r} fill="none" stroke="var(--c-surface-container-highest)" strokeWidth="4" />
        <circle cx="25" cy="25" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums">{value}%</span>
    </div>
  )
}
