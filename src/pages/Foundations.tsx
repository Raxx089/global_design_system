import { useMemo, useState } from 'react'
import {
  AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, BarChart3, Bell, Bookmark, Calendar, Check, CheckCircle2, ChevronDown, ChevronRight, Clock, Copy, CreditCard, Download, Eye, EyeOff, File, FileText, Filter, Flag, Folder, Globe, Grid3x3, Hash, Heart, HelpCircle, Home, Image, Info, Layers, Link, List, Lock, LogOut, Mail, MapPin, Menu, MessageSquare, Minus, MoreHorizontal, MoreVertical, Package, Paperclip, Pencil, Phone, PieChart, Plus, RefreshCw, Search, Settings, Share2, Shield, ShoppingCart, SlidersHorizontal, Star, Table2, Trash2, TrendingUp, Truck, Unlock, Upload, User, Users, Wallet, X, XCircle,
  type LucideIcon,
} from 'lucide-react'
import { Play, Search as SearchIcon } from 'lucide-react'
import { useStore, useCopy } from '../lib/store'
import { palette, grade } from '../lib/color'
import { resolveTheme, radiusScale, STATUS_SEEDS } from '../lib/theme'
import { BREAKPOINTS, COMPONENT_TOKENS, EASING, ELEVATION, FOCUS_RING, ICON_SIZES, MOTION_DURATION, RADIUS, SEMANTIC_TOKENS, SPACING, TYPE_SCALE, Z_INDEX } from '../data/foundations'
import { Badge, Button, Card, CopyValue, PageHeader, Panel, Segmented, Tabs, TextField, TokenName, td, th, cx, EmptyState } from '../ui/gds'
import { AddTokenDialog } from './dialogs'

export default function FoundationPage({ section }: { section: string }) {
  switch (section) {
    case 'color':
      return <ColorPage />
    case 'typography':
      return <TypographyPage />
    case 'spacing':
      return <SpacingPage />
    case 'grid':
      return <GridPage />
    case 'elevation':
      return <ElevationPage />
    case 'radius':
      return <RadiusPage />
    case 'iconography':
      return <IconPage />
    case 'motion':
      return <MotionPage />
  }
  return <ColorPage />
}

function ContrastBadge({ fg, bg }: { fg: string; bg: string }) {
  const g = grade(fg, bg)
  return (
    <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap">
      <span className="font-mono tabular-nums">{g.ratio.toFixed(2)}:1</span>
      <Badge tone={g.aaText ? 'success' : g.aaLarge ? 'warning' : 'error'}>{g.aaaText ? 'AAA' : g.aaText ? 'AA' : g.aaLarge ? 'AA Large' : 'Fail'}</Badge>
    </span>
  )
}

function ColorPage() {
  const s = useStore()
  const copy = useCopy()
  const [layer, setLayer] = useState<'primitive' | 'semantic' | 'component' | 'custom'>('semantic')
  const [dialog, setDialog] = useState(false)
  const light = useMemo(() => resolveTheme(s.org, s.product, false).tokens, [s.org, s.product])
  const dark = useMemo(() => resolveTheme(s.org, s.product, true).tokens, [s.org, s.product])
  const src = s.theme.primarySource
  const palettes = [
    { name: 'Primary', key: 'primary', hex: src },
    { name: 'Secondary', key: 'secondary', hex: s.org.secondary },
    { name: 'Tertiary', key: 'tertiary', hex: s.org.tertiary },
    { name: 'Neutral', key: 'neutral', hex: src, sat: 4 },
    { name: 'Neutral variant', key: 'neutral-variant', hex: src, sat: 8 },
    { name: 'Success', key: 'success', hex: STATUS_SEEDS.success },
    { name: 'Warning', key: 'warning', hex: STATUS_SEEDS.warning },
    { name: 'Error', key: 'error', hex: STATUS_SEEDS.error },
    { name: 'Information', key: 'info', hex: STATUS_SEEDS.info },
  ]
  const ModeCell = ({ hex, on }: { hex: string; on?: string }) => (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => copy(hex)} className="size-8 shrink-0 rounded-sm border border-outline-variant" style={{ background: hex }} aria-label={`Copy ${hex}`} />
      <div className="flex flex-col">
        <CopyValue value={hex} />
        {on && <ContrastBadge fg={on} bg={hex} />}
      </div>
    </div>
  )
  return (
    <>
      <PageHeader
        title="Color"
        description={`Three-layer token architecture. Values shown resolve for ${s.org.name} · ${s.product.name}. Switch organisation or product in the header to see tokens re-resolve.`}
        actions={<Button icon={Plus} onClick={() => setDialog(true)}>Add token</Button>}
      />
      <Tabs
        label="Token layer"
        value={layer}
        onChange={setLayer}
        tabs={[
          { id: 'primitive', label: '1 · Primitive', count: palettes.length * 13 },
          { id: 'semantic', label: '2 · Semantic', count: SEMANTIC_TOKENS.length },
          { id: 'component', label: '3 · Component', count: COMPONENT_TOKENS.length },
          { id: 'custom', label: 'Draft tokens', count: s.customTokens.length },
        ]}
      />
      <div className="mt-5">
        {layer === 'primitive' && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-on-surface-variant">Primitive tonal palettes are generated from brand seed colors in Material 3's HCT color space, so every tone keeps a consistent hue and perceived lightness. Tone 0 is black and tone 100 is white. Products should never reference primitives directly. Click any swatch to copy.</p>
            {palettes.map((p) => (
              <Card key={p.key} className="p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{p.name}</h3>
                  <span className="text-xs text-on-surface-variant">
                    Seed <CopyValue value={p.hex} />
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1 sm:grid-cols-[repeat(13,minmax(0,1fr))]">
                  {palette(p.hex, p.sat).map((t) => (
                    <button
                      key={t.tone}
                      type="button"
                      onClick={() => copy(t.hex, `color.${p.key}.${t.tone} ${t.hex}`)}
                      className="group flex flex-col overflow-hidden rounded-sm border border-outline-variant text-left focus-visible:outline-2"
                      aria-label={`color.${p.key}.${t.tone}, ${t.hex}. Copy`}
                    >
                      <span className="flex h-12 items-end p-1.5 text-[10px] font-semibold" style={{ background: t.hex, color: t.tone > 55 ? '#000' : '#fff' }}>
                        {t.tone}
                      </span>
                      <span className="truncate px-1.5 py-1 font-mono text-[10px] text-on-surface-variant group-hover:text-on-surface">{t.hex}</span>
                    </button>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
        {(layer === 'semantic' || layer === 'component') && (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr>
                  <th className={th}>Token</th>
                  {layer === 'component' && <th className={th}>References</th>}
                  <th className={th}>Light mode</th>
                  <th className={th}>Dark mode</th>
                  <th className={th}>Usage</th>
                </tr>
              </thead>
              <tbody>
                {layer === 'semantic'
                  ? SEMANTIC_TOKENS.map((t) => (
                      <tr key={t.token} className="hover:bg-surface-container">
                        <td className={td}>
                          <TokenName name={t.token} value={s.theme.tokens[t.key]} />
                        </td>
                        <td className={td}>
                          <ModeCell hex={light[t.key]} on={light[t.on]} />
                        </td>
                        <td className={td}>
                          <ModeCell hex={dark[t.key]} on={dark[t.on]} />
                        </td>
                        <td className={cx(td, 'max-w-xs text-on-surface-variant')}>{t.use}</td>
                      </tr>
                    ))
                  : COMPONENT_TOKENS.map((t) => (
                      <tr key={t.token} className="hover:bg-surface-container">
                        <td className={td}>
                          <TokenName name={t.token} value={s.theme.tokens[t.key]} />
                        </td>
                        <td className={td}>
                          <span className="font-mono text-xs text-primary">{`{${t.ref}}`}</span>
                        </td>
                        <td className={td}>
                          <ModeCell hex={light[t.key]} />
                        </td>
                        <td className={td}>
                          <ModeCell hex={dark[t.key]} />
                        </td>
                        <td className={cx(td, 'max-w-xs text-on-surface-variant')}>{t.use}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </Card>
        )}
        {layer === 'custom' && (
          <Card className="overflow-x-auto">
            {s.customTokens.length === 0 ? (
              <EmptyState icon={Hash} title="No draft tokens" body="Tokens you add are stored locally as drafts until approved through governance." action={<Button icon={Plus} onClick={() => setDialog(true)}>Add token</Button>} />
            ) : (
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr>
                    <th className={th}>Token</th>
                    <th className={th}>Layer</th>
                    <th className={th}>Value</th>
                    <th className={th}>Status</th>
                    <th className={th}>Description</th>
                    <th className={th}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {s.customTokens.map((t) => (
                    <tr key={t.token}>
                      <td className={td}>
                        <TokenName name={t.token} value={t.value} />
                      </td>
                      <td className={td}>{t.layer}</td>
                      <td className={td}>
                        <span className="inline-flex items-center gap-2">
                          {t.value.startsWith('#') && <span className="size-5 rounded-xs border border-outline-variant" style={{ background: t.value }} />}
                          <CopyValue value={t.value} />
                        </span>
                      </td>
                      <td className={td}>
                        <Badge tone="neutral" dot>
                          Draft
                        </Badge>
                      </td>
                      <td className={cx(td, 'text-on-surface-variant')}>{t.description || '—'}</td>
                      <td className={td}>
                        <Button
                          variant="text"
                          size="sm"
                          onClick={() => {
                            const removed = t
                            s.set('customTokens', (all) => all.filter((x) => x.token !== t.token))
                            s.toast(`Deleted ${t.token}`, 'default', { label: 'Undo', onClick: () => s.set('customTokens', (all) => [removed, ...all]) })
                          }}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        )}
      </div>
      <AddTokenDialog open={dialog} onClose={() => setDialog(false)} />
    </>
  )
}

function TypographyPage() {
  const s = useStore()
  const copy = useCopy()
  const [text, setText] = useState('')
  return (
    <>
      <PageHeader title="Typography" description={`15-style type scale in five roles. Font family is configured per organisation: ${s.org.name} uses ${s.theme.font}.`} />
      <div className="mb-4 max-w-md">
        <TextField label="Preview text" value={text} onChange={setText} placeholder="Type to preview across all styles" />
      </div>
      <Card className="divide-y divide-outline-variant">
        {TYPE_SCALE.map((t, i) => (
          <div key={t.token} className="grid gap-3 px-5 py-4 md:grid-cols-[220px_1fr]">
            <div>
              {(i === 0 || TYPE_SCALE[i - 1].group !== t.group) && <p className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-primary uppercase">{t.group}</p>}
              <p className="text-sm font-semibold">{t.name}</p>
              <TokenName name={t.token} value={`${t.size}/${t.line} ${t.weight}`} className="-ml-1" />
              <p className="mt-1 font-mono text-[11px] text-on-surface-variant">
                {s.theme.font} · {t.weight} · {t.size}px / {t.line}px · {t.tracking}px
              </p>
            </div>
            <button
              type="button"
              onClick={() => copy(`font: ${t.weight} ${t.size}px/${t.line}px '${s.theme.font}'; letter-spacing: ${t.tracking}px;`, `${t.name} CSS`)}
              className="min-w-0 truncate rounded-sm text-left hover:bg-surface-container"
              style={{ fontSize: t.size, lineHeight: `${t.line}px`, fontWeight: t.weight, letterSpacing: t.tracking }}
              title="Copy CSS"
            >
              {text || t.sample}
            </button>
          </div>
        ))}
      </Card>
    </>
  )
}

function SpacingPage() {
  return (
    <>
      <PageHeader title="Spacing" description="A 4px base scale. Use tokens for padding, gaps and margins; never arbitrary values." />
      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <Card className="divide-y divide-outline-variant">
          {SPACING.map((sp) => (
            <div key={sp.token} className="grid grid-cols-[110px_60px_1fr] items-center gap-3 px-5 py-3 md:grid-cols-[120px_60px_200px_1fr]">
              <TokenName name={sp.token} value={sp.px + 'px'} />
              <span className="font-mono text-xs text-on-surface-variant">{sp.px}px</span>
              <div className="h-4 rounded-xs bg-primary" style={{ width: Math.max(sp.px * 2, 2) }} aria-hidden />
              <p className="col-span-3 text-[13px] text-on-surface-variant md:col-span-1">{sp.use}</p>
            </div>
          ))}
        </Card>
        <Panel title="In context" description="Card anatomy annotated with spacing tokens">
          <div className="checker rounded-md p-6">
            <div className="relative rounded-lg border border-outline-variant bg-surface-lowest p-6 outline-2 outline-dashed outline-offset-[-24px] outline-tertiary/40">
              <p className="text-base font-semibold">Claims summary</p>
              <p className="mt-2 text-sm text-on-surface-variant">space.2 between title and body</p>
              <div className="mt-6 flex gap-2">
                <span className="h-8 flex-1 rounded-md bg-primary-container" />
                <span className="h-8 flex-1 rounded-md bg-primary" />
              </div>
            </div>
          </div>
          <ul className="mt-4 flex flex-col gap-1.5 text-[13px] text-on-surface-variant">
            <li>
              <span className="font-mono text-on-surface">space.6</span> card padding (dashed)
            </li>
            <li>
              <span className="font-mono text-on-surface">space.6</span> content to actions
            </li>
            <li>
              <span className="font-mono text-on-surface">space.2</span> between actions
            </li>
          </ul>
        </Panel>
      </div>
    </>
  )
}

function GridPage() {
  const [bp, setBp] = useState(3)
  const b = BREAKPOINTS[bp]
  return (
    <>
      <PageHeader title="Grid & Layout" description="Responsive column grids, margins and navigation behaviour per breakpoint." />
      <Panel title="Grid visualiser" action={<Segmented label="Breakpoint" size="sm" value={String(bp)} onChange={(v) => setBp(Number(v))} options={BREAKPOINTS.map((x, i) => ({ id: String(i), label: x.token.split('.')[1] }))} />}>
        <div className="rounded-md border border-outline-variant bg-surface-container-low" style={{ padding: `16px ${b.margin}px` }}>
          <div className="grid h-40" style={{ gridTemplateColumns: `repeat(${b.columns}, 1fr)`, gap: b.gutter }}>
            {Array.from({ length: b.columns }, (_, i) => (
              <div key={i} className="flex items-end justify-center rounded-xs bg-error/10 pb-1 text-[10px] text-error">
                {i + 1}
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 text-sm text-on-surface-variant">
          <span className="font-mono text-on-surface">{b.token}</span> · {b.range} · {b.columns} columns · {b.margin}px margin · {b.gutter}px gutter · {b.nav}
        </p>
      </Panel>
      <Card className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr>
              {['Token', 'Range', 'Columns', 'Margin', 'Gutter', 'Navigation'].map((h) => (
                <th key={h} className={th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BREAKPOINTS.map((x, i) => (
              <tr key={x.token} className={cx(i === bp && 'bg-secondary-container/50')}>
                <td className={td}>
                  <TokenName name={x.token} value={x.range} />
                </td>
                <td className={td}>{x.range}</td>
                <td className={td}>{x.columns}</td>
                <td className={td}>{x.margin}px</td>
                <td className={td}>{x.gutter}px</td>
                <td className={td}>{x.nav}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}

function ElevationPage() {
  return (
    <>
      <PageHeader title="Elevation, shadows & layering" description="Elevation combines tonal surface color and shadow. Z-index tokens keep overlays predictable." />
      <div className="checker grid grid-cols-2 gap-6 rounded-lg p-6 md:grid-cols-3 xl:grid-cols-6">
        {ELEVATION.map((e) => (
          <div key={e.level} className="flex flex-col gap-2">
            <div className="flex h-28 items-center justify-center rounded-lg text-2xl font-semibold" style={{ background: `var(--c-${e.surface})`, boxShadow: e.shadow === 'none' ? 'none' : `var(--shadow-${e.shadow})` }}>
              {e.level}
            </div>
            <TokenName name={e.token} value={e.shadow} />
            <p className="text-xs text-on-surface-variant">{e.use}</p>
          </div>
        ))}
      </div>
      <Panel className="mt-4" title="Layering & z-index" bodyClass="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead>
              <tr>
                <th className={th}>Token</th>
                <th className={th}>Value</th>
                <th className={th}>Use</th>
              </tr>
            </thead>
            <tbody>
              {Z_INDEX.map((z) => (
                <tr key={z.token}>
                  <td className={td}>
                    <TokenName name={z.token} value={String(z.value)} />
                  </td>
                  <td className={cx(td, 'font-mono text-xs')}>{z.value}</td>
                  <td className={cx(td, 'text-on-surface-variant')}>{z.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}

function RadiusPage() {
  const s = useStore()
  const r = radiusScale(s.theme.radius)
  const val = (k: string) => (k === 'none' ? 0 : k === 'full' ? 9999 : r[k as keyof typeof r])
  return (
    <>
      <PageHeader title="Radius & focus ring" description={`Radius scale derives from the organisation base (${s.theme.radius}px for ${s.org.name}). Ratios are locked globally.`} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-7">
        {RADIUS.map((x) => (
          <Card key={x.token} className="flex flex-col gap-3 p-4">
            <div className="h-20 border-2 border-primary bg-primary-container" style={{ borderRadius: val(x.key) }} />
            <TokenName name={x.token} value={x.key === 'full' ? '9999px' : val(x.key) + 'px'} className="-ml-1" />
            <span className="font-mono text-xs text-on-surface-variant">{x.key === 'full' ? '9999px' : val(x.key) + 'px'}</span>
            <p className="text-xs text-on-surface-variant">{x.use}</p>
          </Card>
        ))}
      </div>
      <Panel className="mt-4" title="Focus ring standards" description="Tab through the examples to see the ring follow component shape.">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
          <div className="flex flex-wrap items-center gap-4 rounded-md bg-surface-container p-6">
            <Button>Focusable button</Button>
            <Button variant="outlined" force="focus">
              Forced focus
            </Button>
            <a href="#/foundations/radius" className="rounded-xs text-sm font-medium text-primary underline">
              Text link
            </a>
          </div>
          <ul className="flex flex-col gap-2">
            {FOCUS_RING.map((f) => (
              <li key={f.token} className="flex flex-wrap items-baseline gap-2 text-sm">
                <TokenName name={f.token} value={f.value} />
                <span className="font-mono text-xs">{f.value}</span>
                <span className="text-on-surface-variant">— {f.use}</span>
              </li>
            ))}
          </ul>
        </div>
      </Panel>
    </>
  )
}

const ICON_MAP: Record<string, LucideIcon> = { Home, Search, Settings, User, Users, Bell, Mail, Calendar, Clock, File, FileText, Folder, Download, Upload, Share2, Link, Lock, Unlock, Eye, EyeOff, Pencil, Trash2, Plus, Minus, X, Check, ChevronDown, ChevronRight, ArrowLeft, ArrowRight, Filter, SlidersHorizontal, MoreVertical, MoreHorizontal, Star, Heart, Bookmark, Flag, Info, AlertTriangle, AlertCircle, CheckCircle2, XCircle, HelpCircle, Menu, Grid3x3, List, Table2, BarChart3, PieChart, TrendingUp, CreditCard, Wallet, ShoppingCart, Truck, Package, MapPin, Globe, Phone, MessageSquare, Paperclip, Image, Copy, RefreshCw, LogOut, Shield }
const ICON_LIST = Object.keys(ICON_MAP)

function IconPage() {
  const copy = useCopy()
  const [q, setQ] = useState('')
  const [size, setSize] = useState(24)
  const list = ICON_LIST.filter((n) => n.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <PageHeader title="Iconography" description="Outlined, 2px-stroke icons on a 24px grid. Icons inherit text color and must have a text label or aria-label when interactive." />
      <div className="grid gap-4 md:grid-cols-5">
        {ICON_SIZES.map((i) => (
          <Card key={i.token} className="flex flex-col gap-2 p-4">
            <div className="flex h-14 items-center">
              <Layers style={{ width: i.px, height: i.px }} className="text-primary" aria-hidden />
            </div>
            <TokenName name={i.token} value={i.px + 'px'} className="-ml-1" />
            <p className="text-xs text-on-surface-variant">
              {i.px}px · {i.use}
            </p>
          </Card>
        ))}
      </div>
      <Panel className="mt-4" title="Icon set" description="Click to copy the component name" action={<Segmented label="Preview size" size="sm" value={String(size)} onChange={(v) => setSize(Number(v))} options={[{ id: '16', label: '16' }, { id: '20', label: '20' }, { id: '24', label: '24' }, { id: '32', label: '32' }]} />}>
        <div className="mb-4 max-w-sm">
          <TextField label="Search icons" value={q} onChange={setQ} leading={SearchIcon} placeholder="e.g. arrow" />
        </div>
        {list.length === 0 ? (
          <p className="py-8 text-center text-sm text-on-surface-variant">No icons match “{q}”.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8 xl:grid-cols-11">
            {list.map((n) => {
              const I = ICON_MAP[n]
              if (!I) return null
              return (
                <button key={n} type="button" onClick={() => copy(n, `${n} icon`)} className="sl flex flex-col items-center gap-2 rounded-md border border-outline-variant px-2 py-3 text-on-surface">
                  <I size={size} aria-hidden />
                  <span className="w-full truncate text-center text-[10px] text-on-surface-variant">{n}</span>
                </button>
              )
            })}
          </div>
        )}
      </Panel>
    </>
  )
}

function Bezier({ curve }: { curve: string }) {
  const m = curve.match(/cubic-bezier\(([^)]+)\)/)
  const [x1, y1, x2, y2] = m ? m[1].split(',').map(Number) : [0, 0, 1, 1]
  const P = (x: number, y: number) => `${8 + x * 64},${72 - y * 64}`
  return (
    <svg viewBox="0 0 80 80" className="size-20 shrink-0 rounded-md bg-surface-container" aria-hidden>
      <line x1="8" y1="72" x2={P(x1, y1).split(',')[0]} y2={P(x1, y1).split(',')[1]} stroke="var(--c-outline)" strokeWidth="1" />
      <line x1="72" y1="8" x2={P(x2, y2).split(',')[0]} y2={P(x2, y2).split(',')[1]} stroke="var(--c-outline)" strokeWidth="1" />
      <path d={`M8,72 C${P(x1, y1)} ${P(x2, y2)} 72,8`} fill="none" stroke="var(--c-primary)" strokeWidth="2.5" />
    </svg>
  )
}

function MotionPage() {
  const [run, setRun] = useState<Record<string, boolean>>({})
  const play = (k: string) => setRun((r) => ({ ...r, [k]: !r[k] }))
  return (
    <>
      <PageHeader title="Motion" description="Restrained, purposeful motion. All transitions respect prefers-reduced-motion." />
      <Panel title="Duration" description="Press play to compare durations with the standard easing">
        <ul className="flex flex-col gap-4">
          {MOTION_DURATION.map((d) => (
            <li key={d.token} className="grid items-center gap-3 md:grid-cols-[240px_1fr_auto]">
              <div>
                <TokenName name={d.token} value={d.ms + 'ms'} className="-ml-1" />
                <p className="text-xs text-on-surface-variant">
                  {d.ms}ms · {d.use}
                </p>
              </div>
              <div className="relative h-8 rounded-full bg-surface-container">
                <span className="absolute top-1 size-6 rounded-full bg-primary" style={{ left: run[d.token] ? 'calc(100% - 28px)' : 4, transition: `left ${d.ms}ms cubic-bezier(0.2,0,0,1)` }} />
              </div>
              <Button variant="outlined" size="sm" icon={Play} onClick={() => play(d.token)}>
                Play
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel className="mt-4" title="Easing">
        <div className="grid gap-4 md:grid-cols-2">
          {EASING.map((e) => (
            <Card key={e.token} className="flex gap-4 p-4">
              <Bezier curve={e.curve} />
              <div className="min-w-0 flex-1">
                <TokenName name={e.token} value={e.curve} className="-ml-1" />
                <p className="mt-0.5 font-mono text-[11px] text-on-surface-variant">{e.curve}</p>
                <p className="mt-1 text-xs text-on-surface-variant">{e.use}</p>
                <div className="relative mt-3 h-6 rounded-full bg-surface-container">
                  <span className="absolute top-1 size-4 rounded-full bg-tertiary" style={{ left: run[e.token] ? 'calc(100% - 20px)' : 4, transition: `left 700ms ${e.curve}` }} />
                </div>
                <Button className="mt-2" variant="text" size="sm" icon={Play} onClick={() => play(e.token)}>
                  Play
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </Panel>
    </>
  )
}
