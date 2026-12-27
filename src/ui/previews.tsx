import { useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Plus, Pencil, Share2, Heart, Bell, Mail, Search, X, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Calendar, Clock, UploadCloud, FileText,
  Home, Inbox, Settings, Users, BarChart3, Menu as MenuIcon, MoreVertical, Star, ArrowUpDown, Info, CheckCircle2, AlertTriangle, AlertCircle,
  Trash2, Download, Archive, Filter, Folder, TrendingUp, RefreshCw, WifiOff, Command, Check, Copy, Tag, Layers, Bold, Italic, Underline, AlignLeft, PanelRight,
} from 'lucide-react'
import { useStore } from '../lib/store'
import {
  Avatar, Badge, Button, Card, Checkbox, Chip, Dialog, Drawer, IconButton, MenuItem, Popover, Progress, Radio, Segmented, SelectField, Slider, Switch, Tabs, TextField, Tooltip, cx,
  type ButtonVariant, type Size, type ForcedState, td, th,
} from './gds'
import { BarChart, Donut, LineChart, Ring, Sparkline } from './charts'

export type PreviewProps = { variant: string; size: Size; state: string }

export type PreviewConfig = { variants?: string[]; sizes?: boolean; states?: string[] }

const BUTTON_STATES = ['Default', 'Hover', 'Focus', 'Pressed', 'Disabled', 'Loading']
export const INPUT_STATES = ['Default', 'Hover', 'Focus', 'Filled', 'Disabled', 'Error', 'Success', 'Read-only']

export const PREVIEW_CONFIG: Record<string, PreviewConfig> = {
  button: { variants: ['Primary', 'Secondary', 'Tertiary', 'Outlined', 'Text', 'Destructive'], sizes: true, states: BUTTON_STATES },
  'icon-button': { variants: ['Standard', 'Filled', 'Tonal', 'Outlined'], sizes: true, states: ['Default', 'Hover', 'Focus', 'Pressed', 'Disabled'] },
  fab: { variants: ['Primary', 'Secondary', 'Tertiary', 'Extended'], sizes: true, states: ['Default', 'Hover', 'Focus', 'Pressed'] },
  'split-button': { variants: ['Primary', 'Outlined'], sizes: true, states: ['Default', 'Disabled'] },
  link: { variants: ['Inline', 'Standalone'], states: ['Default', 'Hover', 'Focus'] },
  'text-field': { variants: ['Standard', 'Leading icon', 'With prefix'], sizes: true, states: INPUT_STATES },
  'text-area': { states: INPUT_STATES },
  select: { sizes: true, states: ['Default', 'Disabled'] },
  search: { variants: ['Standard', 'With suggestions'] },
  checkbox: { states: ['Default', 'Disabled', 'Error'] },
  radio: { states: ['Default', 'Disabled'] },
  switch: { states: ['Default', 'Disabled'] },
  slider: { variants: ['Continuous', 'Stepped'], states: ['Default', 'Disabled'] },
  'date-picker': { variants: ['Single date', 'Date range'] },
  card: { variants: ['Elevated', 'Filled', 'Outlined'] },
  chip: { variants: ['Filter', 'Input', 'Assist', 'Suggestion'] },
  alert: { variants: ['Info', 'Success', 'Warning', 'Error'] },
  chart: { variants: ['Bar', 'Line', 'Donut'] },
  'progress-bar': { variants: ['Determinate', 'Indeterminate'] },
  avatar: { variants: ['Initials', 'Group'], sizes: true },
  badge: { variants: ['Count', 'Dot', 'Status'] },
  tabs: { variants: ['Primary', 'With counts'] },
  'status-indicator': { variants: ['Badge', 'Dot', 'Inline'] },
}

const forced = (state: string): ForcedState => (state === 'Hover' ? 'hover' : state === 'Focus' ? 'focus' : state === 'Pressed' ? 'pressed' : undefined)

function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('flex flex-wrap items-center justify-center gap-4', className)}>{children}</div>
}

/* ---------------- Actions ---------------- */

function ButtonPreview({ variant, size, state }: PreviewProps) {
  return (
    <Frame>
      <Button variant={variant.toLowerCase() as ButtonVariant} size={size} force={forced(state)} disabled={state === 'Disabled'} loading={state === 'Loading'} icon={variant === 'Destructive' ? Trash2 : Plus}>
        {variant === 'Destructive' ? 'Delete record' : 'Create request'}
      </Button>
      <Button variant={variant.toLowerCase() as ButtonVariant} size={size} force={forced(state)} disabled={state === 'Disabled'} loading={state === 'Loading'}>
        Label only
      </Button>
    </Frame>
  )
}

function IconButtonPreview({ variant, size, state }: PreviewProps) {
  const [fav, setFav] = useState(false)
  const v = variant.toLowerCase() as 'standard'
  return (
    <Frame>
      {[Pencil, Share2, Settings].map((I, i) => (
        <IconButton key={i} icon={I} label={['Edit', 'Share', 'Settings'][i]} variant={v} size={size} force={forced(state)} disabled={state === 'Disabled'} />
      ))}
      <IconButton icon={Heart} label={fav ? 'Remove favourite' : 'Add favourite'} aria-pressed={fav} variant={fav ? 'filled' : v} size={size} onClick={() => setFav(!fav)} disabled={state === 'Disabled'} />
    </Frame>
  )
}

function FabPreview({ variant, size, state }: PreviewProps) {
  const dim = size === 'sm' ? 'h-10 min-w-10 rounded-md' : size === 'lg' ? 'h-24 min-w-24 rounded-xl' : 'h-14 min-w-14 rounded-lg'
  const color = variant === 'Secondary' ? 'bg-secondary-container text-on-secondary-container' : variant === 'Tertiary' ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-primary-container text-on-primary-container'
  const ext = variant === 'Extended'
  return (
    <Frame className="checker h-48 w-full items-end justify-end rounded-md p-6">
      <button type="button" data-force={forced(state)} aria-label={ext ? undefined : 'Create'} className={cx('sl inline-flex items-center justify-center gap-3 font-medium shadow-e3 hover:shadow-e4', dim, color, ext && 'px-5')}>
        <Plus size={size === 'lg' ? 36 : 24} aria-hidden />
        {ext && 'New claim'}
      </button>
    </Frame>
  )
}

function ButtonGroupPreview() {
  const [view, setView] = useState('list')
  const [fmt, setFmt] = useState<string[]>(['bold'])
  return (
    <Frame className="flex-col">
      <Segmented label="View" value={view} onChange={setView} options={[{ id: 'list', label: 'List' }, { id: 'board', label: 'Board' }, { id: 'timeline', label: 'Timeline' }]} />
      <div role="group" aria-label="Text formatting" className="inline-flex gap-1 rounded-full bg-surface-container p-1">
        {[['bold', Bold], ['italic', Italic], ['underline', Underline]].map(([k, I]) => {
          const on = fmt.includes(k as string)
          const Icon = I as typeof Bold
          return <IconButton key={k as string} icon={Icon} label={k as string} aria-pressed={on} variant={on ? 'filled' : 'standard'} size="sm" onClick={() => setFmt(on ? fmt.filter((x) => x !== k) : [...fmt, k as string])} />
        })}
      </div>
      <div className="flex gap-2">
        <Button variant="text">Cancel</Button>
        <Button variant="outlined">Save draft</Button>
        <Button>Publish</Button>
      </div>
    </Frame>
  )
}

function LinkPreview({ variant, state }: PreviewProps) {
  const cls = cx('rounded-xs font-medium text-primary underline underline-offset-2 hover:decoration-2', state === 'Hover' && 'decoration-2', state === 'Focus' && 'outline-2 outline-offset-2 outline-primary')
  return variant === 'Standalone' ? (
    <Frame>
      <a href="#/ops/docs" className={cx(cls, 'inline-flex items-center gap-1 no-underline')}>
        View documentation <ChevronRight size={16} aria-hidden />
      </a>
    </Frame>
  ) : (
    <p className="mx-auto max-w-md text-sm text-on-surface-variant">
      Review the{' '}
      <a href="#/ops/governance" className={cls}>
        contribution guidelines
      </a>{' '}
      before submitting a token change request.
    </p>
  )
}

function SplitButtonPreview({ variant, size, state }: PreviewProps) {
  const s = useStore()
  const v = variant === 'Outlined' ? 'outlined' : 'primary'
  return (
    <Frame>
      <div className="inline-flex gap-0.5">
        <Button variant={v} size={size} disabled={state === 'Disabled'} className="rounded-r-xs" onClick={() => s.toast('Saved and published')}>
          Save & publish
        </Button>
        <Popover
          align="right"
          width={200}
          trigger={({ toggle, open }) => (
            <Button variant={v} size={size} disabled={state === 'Disabled'} className="rounded-l-xs px-2" aria-label="More save options" aria-expanded={open} onClick={toggle}>
              <ChevronDown size={16} aria-hidden />
            </Button>
          )}
        >
          {(close) => (
            <div role="menu" className="py-1">
              {['Save as draft', 'Schedule publish', 'Save as template'].map((o) => (
                <MenuItem key={o} onClick={() => (s.toast(o), close())}>
                  {o}
                </MenuItem>
              ))}
            </div>
          )}
        </Popover>
      </div>
    </Frame>
  )
}

/* ---------------- Forms ---------------- */

function fieldProps(state: string) {
  return {
    force: state === 'Hover' ? ('hover' as const) : state === 'Focus' ? ('focus' as const) : undefined,
    disabled: state === 'Disabled',
    readOnly: state === 'Read-only',
    error: state === 'Error' ? 'Enter a valid policy number, e.g. PN-204-118.' : undefined,
    success: state === 'Success' ? 'Policy found: Northwind Home Plus.' : undefined,
  }
}

function TextFieldPreview({ variant, size, state }: PreviewProps) {
  const [v, setV] = useState('')
  const filled = ['Filled', 'Error', 'Success', 'Read-only', 'Disabled'].includes(state)
  return (
    <div className="mx-auto grid w-full max-w-md gap-4">
      <TextField
        label="Policy number"
        required
        size={size}
        value={filled && !v ? (state === 'Error' ? 'PN-20' : 'PN-204-118') : v}
        onChange={setV}
        placeholder="PN-000-000"
        helper="Found on the first page of the policy document."
        leading={variant === 'Leading icon' ? Search : undefined}
        trailing={variant === 'With prefix' ? <span className="text-xs text-on-surface-variant">GBP</span> : undefined}
        {...fieldProps(state)}
      />
    </div>
  )
}

function TextAreaPreview({ state }: PreviewProps) {
  const [v, setV] = useState('')
  const max = 240
  const filled = ['Filled', 'Error', 'Success', 'Read-only', 'Disabled'].includes(state)
  const val = filled && !v ? 'Water damage reported in kitchen after pipe failure on 12 May.' : v
  return (
    <div className="mx-auto w-full max-w-md">
      <TextField label="Incident description" multiline rows={4} value={val} onChange={(x) => setV(x.slice(0, max))} helper={`${val.length} / ${max} characters`} {...fieldProps(state)} />
    </div>
  )
}

const PRODUCTS = ['Finance Platform', 'Claims Management', 'Analytics Dashboard', 'Logistics Platform', 'Supply Chain Management', 'Patient Portal', 'Care Coordination', 'Field Operations']

function SearchPreview({ variant }: PreviewProps) {
  const [q, setQ] = useState('')
  const res = PRODUCTS.filter((p) => q && p.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="flex h-12 items-center gap-3 rounded-full bg-surface-high px-4 focus-within:ring-2 focus-within:ring-primary">
        <Search size={20} className="text-on-surface-variant" aria-hidden />
        <input aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="flex-1 bg-transparent text-sm outline-none focus-visible:outline-none" />
        {q && <IconButton icon={X} label="Clear search" size="sm" onClick={() => setQ('')} />}
      </div>
      {variant === 'With suggestions' && q && (
        <ul className="mt-2 overflow-hidden rounded-lg border border-outline-variant bg-surface-container shadow-e2">
          {res.length ? res.map((r) => <li key={r} className="flex h-10 items-center gap-3 px-4 text-sm hover:bg-surface-high"><Search size={14} className="opacity-60" aria-hidden />{r}</li>) : <li className="px-4 py-3 text-sm text-on-surface-variant">No matches</li>}
        </ul>
      )}
    </div>
  )
}

function SelectPreview({ size, state }: PreviewProps) {
  const [v, setV] = useState('Medium')
  return (
    <div className="mx-auto w-full max-w-xs">
      <SelectField label="Priority" value={v} onChange={setV} options={['Low', 'Medium', 'High', 'Critical']} size={size === 'sm' ? 'sm' : 'md'} disabled={state === 'Disabled'} />
    </div>
  )
}

function MultiSelectPreview() {
  const [sel, setSel] = useState<string[]>(['Finance Platform', 'Patient Portal'])
  const [open, setOpen] = useState(false)
  return (
    <div className="mx-auto w-full max-w-md">
      <p className="mb-1 text-[13px] font-medium text-on-surface-variant">Impacted products</p>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border border-outline bg-surface-lowest px-2 py-1.5 text-left">
        {sel.length === 0 && <span className="px-1 text-sm text-on-surface-variant">Select products</span>}
        {sel.map((p) => (
          <span key={p} className="inline-flex h-6 items-center gap-1 rounded-xs bg-secondary-container pr-1 pl-2 text-xs text-on-secondary-container">
            {p}
            <span role="button" tabIndex={0} aria-label={`Remove ${p}`} onClick={(e) => (e.stopPropagation(), setSel(sel.filter((x) => x !== p)))} className="rounded-full p-0.5 hover:bg-black/10">
              <X size={12} aria-hidden />
            </span>
          </span>
        ))}
        <ChevronDown size={16} className="ml-auto text-on-surface-variant" aria-hidden />
      </button>
      {open && (
        <div className="mt-1 max-h-56 overflow-y-auto rounded-lg border border-outline-variant bg-surface-container p-2 shadow-e2">
          {PRODUCTS.map((p) => (
            <div key={p} className="px-2 py-1">
              <Checkbox checked={sel.includes(p)} onChange={(c) => setSel(c ? [...sel, p] : sel.filter((x) => x !== p))} label={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CheckboxPreview({ state }: PreviewProps) {
  const [items, setItems] = useState([true, false, true])
  const all = items.every(Boolean)
  const some = items.some(Boolean) && !all
  return (
    <fieldset className="mx-auto flex flex-col gap-3">
      <legend className="mb-2 text-sm font-semibold">Notification channels</legend>
      <Checkbox checked={all} indeterminate={some} onChange={(v) => setItems(items.map(() => v))} label="All channels" disabled={state === 'Disabled'} error={state === 'Error'} />
      <div className="ml-7 flex flex-col gap-3">
        {['Email', 'In-app', 'Slack'].map((l, i) => (
          <Checkbox key={l} checked={items[i]} onChange={(v) => setItems(items.map((x, j) => (j === i ? v : x)))} label={l} disabled={state === 'Disabled'} error={state === 'Error'} />
        ))}
      </div>
      {state === 'Error' && <p className="text-xs text-error">Select at least one channel to receive approvals.</p>}
    </fieldset>
  )
}

function RadioPreview({ state }: PreviewProps) {
  const [v, setV] = useState('weekly')
  return (
    <fieldset className="mx-auto flex flex-col gap-3">
      <legend className="mb-2 text-sm font-semibold">Digest frequency</legend>
      {['daily', 'weekly', 'monthly'].map((x) => (
        <Radio key={x} name="freq" checked={v === x} onChange={() => setV(x)} label={x[0].toUpperCase() + x.slice(1)} disabled={state === 'Disabled'} />
      ))}
    </fieldset>
  )
}

function SwitchPreview({ state }: PreviewProps) {
  const [a, setA] = useState(true)
  const [b, setB] = useState(false)
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col divide-y divide-outline-variant">
      {[
        ['Dark mode preview', a, setA],
        ['Compact density', b, setB],
      ].map(([l, v, set]) => (
        <div key={l as string} className="flex items-center justify-between py-3">
          <span className="text-sm">{l as string}</span>
          <Switch label={l as string} hideLabel checked={v as boolean} onChange={set as (x: boolean) => void} disabled={state === 'Disabled'} />
        </div>
      ))}
    </div>
  )
}

function SliderPreview({ variant, state }: PreviewProps) {
  const [v, setV] = useState(40)
  return (
    <div className="mx-auto w-full max-w-sm">
      <Slider label="Confidence threshold" value={v} onChange={setV} step={variant === 'Stepped' ? 10 : 1} disabled={state === 'Disabled'} />
      {variant === 'Stepped' && (
        <div className="mt-1 flex justify-between px-0.5 text-[10px] text-on-surface-variant" aria-hidden>
          {Array.from({ length: 11 }, (_, i) => <span key={i}>{i * 10}</span>)}
        </div>
      )}
    </div>
  )
}

function DatePickerPreview({ variant }: PreviewProps) {
  const [start, setStart] = useState<number | null>(14)
  const [end, setEnd] = useState<number | null>(variant === 'Date range' ? 20 : null)
  const range = variant === 'Date range'
  const first = 4 // May 2025 starts Thursday (0 = Sunday)
  const pick = (d: number) => {
    if (!range) return setStart(d)
    if (start === null || end !== null) {
      setStart(d)
      setEnd(null)
    } else if (d < start) setStart(d)
    else setEnd(d)
  }
  const label = range ? `${start ? `May ${start}` : '—'} – ${end ? `May ${end}` : '—'}, 2025` : start ? `05/${String(start).padStart(2, '0')}/2025` : ''
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
      <TextField label={range ? 'Coverage period' : 'Incident date'} value={label} readOnly leading={Calendar} helper="MM/DD/YYYY" />
      <Card className="p-3 shadow-e2">
        <div className="mb-2 flex items-center justify-between">
          <IconButton icon={ChevronLeft} label="Previous month" size="sm" />
          <span className="text-sm font-semibold">May 2025</span>
          <IconButton icon={ChevronRight} label="Next month" size="sm" />
        </div>
        <div role="grid" className="grid grid-cols-7 gap-y-1 text-center text-xs">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="py-1 text-on-surface-variant">{d}</span>)}
          {Array.from({ length: first }, (_, i) => <span key={'b' + i} />)}
          {Array.from({ length: 31 }, (_, i) => {
            const d = i + 1
            const sel = d === start || d === end
            const inRange = range && start && end && d > start && d < end
            return (
              <button key={d} type="button" onClick={() => pick(d)} aria-pressed={sel} aria-label={`May ${d}, 2025`} className={cx('sl mx-auto size-9 rounded-full text-sm', sel ? 'bg-primary text-on-primary' : inRange ? 'rounded-none bg-primary-container text-on-primary-container' : d === 16 ? 'border border-primary text-primary' : '')}>
                {d}
              </button>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

function TimePickerPreview() {
  const [h, setH] = useState('09')
  const [m, setM] = useState('30')
  const [p, setP] = useState('AM')
  return (
    <div className="mx-auto flex flex-wrap items-end gap-3">
      <SelectField label="Hour" value={h} onChange={setH} options={Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))} />
      <SelectField label="Minute" value={m} onChange={setM} options={['00', '15', '30', '45']} />
      <Segmented label="Period" value={p} onChange={setP} options={[{ id: 'AM', label: 'AM' }, { id: 'PM', label: 'PM' }]} />
      <p className="w-full text-xs text-on-surface-variant" aria-live="polite">
        <Clock size={12} className="mr-1 inline" aria-hidden />
        Selected {h}:{m} {p}
      </p>
    </div>
  )
}

function FileUploadPreview() {
  const ref = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<{ name: string; size: string; done: boolean }[]>([{ name: 'claim-photos.zip', size: '4.2 MB', done: true }])
  const [drag, setDrag] = useState(false)
  const add = (list: FileList | null) => {
    if (!list) return
    const next = Array.from(list).map((f) => ({ name: f.name, size: (f.size / 1024 / 1024).toFixed(1) + ' MB', done: false }))
    setFiles((x) => [...next, ...x])
    setTimeout(() => setFiles((x) => x.map((f) => ({ ...f, done: true }))), 1200)
  }
  return (
    <div className="mx-auto w-full max-w-md">
      <div
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => (e.preventDefault(), setDrag(false), add(e.dataTransfer.files))}
        className={cx('flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors', drag ? 'border-primary bg-primary-container/40' : 'border-outline-variant')}
      >
        <UploadCloud size={32} className="text-primary" aria-hidden />
        <p className="text-sm font-medium">Drag files here or</p>
        <Button variant="outlined" size="sm" onClick={() => ref.current?.click()}>
          Browse files
        </Button>
        <p className="text-xs text-on-surface-variant">PDF, PNG or ZIP up to 25 MB. Files stay in your browser.</p>
        <input ref={ref} type="file" multiple className="sr-only" onChange={(e) => add(e.target.files)} />
      </div>
      <ul className="mt-3 flex flex-col gap-2">
        {files.map((f, i) => (
          <li key={f.name + i} className="flex items-center gap-3 rounded-md border border-outline-variant px-3 py-2">
            <FileText size={18} className="text-on-surface-variant" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{f.name}</p>
              {f.done ? <p className="text-xs text-on-surface-variant">{f.size} · Uploaded</p> : <Progress indeterminate label={`Uploading ${f.name}`} className="mt-1" />}
            </div>
            <IconButton icon={X} label={`Remove ${f.name}`} size="sm" onClick={() => setFiles(files.filter((_, j) => j !== i))} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function AutocompletePreview() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [act, setAct] = useState(0)
  const opts = PRODUCTS.filter((p) => p.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <label htmlFor="ac" className="mb-1 block text-[13px] font-medium text-on-surface-variant">
        Product
      </label>
      <input
        id="ac"
        role="combobox"
        aria-expanded={open}
        aria-controls="ac-list"
        aria-autocomplete="list"
        aria-activedescendant={open && opts[act] ? `ac-${act}` : undefined}
        value={q}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => (setQ(e.target.value), setOpen(true), setAct(0))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') (e.preventDefault(), setAct((a) => Math.min(opts.length - 1, a + 1)))
          if (e.key === 'ArrowUp') (e.preventDefault(), setAct((a) => Math.max(0, a - 1)))
          if (e.key === 'Enter' && opts[act]) (setQ(opts[act]), setOpen(false))
          if (e.key === 'Escape') setOpen(false)
        }}
        placeholder="Start typing…"
        className="h-10 w-full rounded-md border border-outline bg-surface-lowest px-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
      />
      {open && (
        <ul id="ac-list" role="listbox" className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-outline-variant bg-surface-container py-1 shadow-e2">
          {opts.length ? (
            opts.map((o, i) => (
              <li key={o} id={`ac-${i}`} role="option" aria-selected={i === act} onMouseDown={() => (setQ(o), setOpen(false))} className={cx('cursor-pointer px-3 py-2 text-sm', i === act && 'bg-secondary-container text-on-secondary-container')}>
                {o}
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-sm text-on-surface-variant">No products match</li>
          )}
        </ul>
      )}
    </div>
  )
}

/* ---------------- Navigation ---------------- */

const NAV_ITEMS = [
  { label: 'Home', icon: Home },
  { label: 'Inbox', icon: Inbox },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Team', icon: Users },
  { label: 'Settings', icon: Settings },
]

function MiniSidebar({ active, setActive }: { active: number; setActive: (i: number) => void }) {
  return (
    <nav aria-label="Example sidebar" className="flex w-48 shrink-0 flex-col gap-0.5 border-r border-outline-variant bg-surface-low p-2">
      {NAV_ITEMS.map((n, i) => (
        <button key={n.label} type="button" onClick={() => setActive(i)} aria-current={i === active ? 'page' : undefined} className={cx('sl flex h-9 items-center gap-3 rounded-full px-3 text-sm', i === active ? 'bg-secondary-container font-semibold text-on-secondary-container' : 'text-on-surface-variant')}>
          <n.icon size={16} aria-hidden />
          {n.label}
          {i === 1 && <span className="ml-auto text-xs">12</span>}
        </button>
      ))}
    </nav>
  )
}

function MiniRail({ active, setActive }: { active: number; setActive: (i: number) => void }) {
  return (
    <nav aria-label="Example rail" className="flex w-20 shrink-0 flex-col items-center gap-3 border-r border-outline-variant bg-surface-low py-3">
      <IconButton icon={MenuIcon} label="Menu" size="sm" />
      {NAV_ITEMS.slice(0, 4).map((n, i) => (
        <button key={n.label} type="button" onClick={() => setActive(i)} aria-current={i === active ? 'page' : undefined} className="flex flex-col items-center gap-1 text-[11px] font-medium">
          <span className={cx('sl flex h-8 w-14 items-center justify-center rounded-full', i === active ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface-variant')}>
            <n.icon size={18} aria-hidden />
          </span>
          {n.label}
        </button>
      ))}
    </nav>
  )
}

function MiniTopBar({ title = 'Claims' }: { title?: string }) {
  return (
    <div className="flex h-14 items-center gap-2 border-b border-outline-variant bg-surface px-3">
      <IconButton icon={MenuIcon} label="Open menu" size="sm" />
      <span className="flex-1 text-base font-medium">{title}</span>
      <IconButton icon={Search} label="Search" size="sm" />
      <IconButton icon={Bell} label="Notifications" size="sm" badge={3} />
      <Avatar name="Alex Morgan" size={28} />
    </div>
  )
}

function AppNavPreview() {
  const [a, setA] = useState(0)
  return (
    <div className="flex h-64 w-full overflow-hidden rounded-md border border-outline-variant bg-surface">
      <MiniRail active={a} setActive={setA} />
      <div className="flex flex-1 flex-col">
        <MiniTopBar title={NAV_ITEMS[a].label} />
        <div className="flex-1 p-4">
          <div className="h-full rounded-md bg-surface-container-low" />
        </div>
      </div>
    </div>
  )
}

function SidebarPreview() {
  const [a, setA] = useState(0)
  return (
    <div className="flex h-64 w-full overflow-hidden rounded-md border border-outline-variant bg-surface">
      <MiniSidebar active={a} setActive={setA} />
      <div className="flex-1 p-4 text-sm text-on-surface-variant">{NAV_ITEMS[a].label} content</div>
    </div>
  )
}

function TopNavPreview() {
  return (
    <div className="w-full overflow-hidden rounded-md border border-outline-variant">
      <MiniTopBar />
      <div className="h-24 bg-surface-container-low" />
    </div>
  )
}

function RailPreview() {
  const [a, setA] = useState(0)
  return (
    <div className="flex h-72 w-full overflow-hidden rounded-md border border-outline-variant bg-surface">
      <MiniRail active={a} setActive={setA} />
      <div className="flex-1 p-4 text-sm text-on-surface-variant">{NAV_ITEMS[a].label}</div>
    </div>
  )
}

function TabsPreview({ variant }: PreviewProps) {
  const [t, setT] = useState('overview')
  const counts = variant === 'With counts'
  return (
    <div className="w-full">
      <Tabs label="Claim sections" value={t} onChange={setT} tabs={[{ id: 'overview', label: 'Overview' }, { id: 'docs', label: 'Documents', count: counts ? 4 : undefined }, { id: 'notes', label: 'Notes', count: counts ? 12 : undefined }, { id: 'history', label: 'History' }]} />
      <div role="tabpanel" className="p-4 text-sm text-on-surface-variant">
        Showing <strong className="text-on-surface">{t}</strong> panel. Use ← → to move between tabs.
      </div>
    </div>
  )
}

function BreadcrumbsPreview() {
  const crumbs = ['Home', 'Claims', 'CLM-20418', 'Documents']
  return (
    <nav aria-label="Breadcrumb example">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {crumbs.map((c, i) => (
          <li key={c} className="flex items-center gap-1">
            {i < crumbs.length - 1 ? (
              <a href="#/components/navigation/breadcrumbs" className="rounded-xs px-1 text-on-surface-variant hover:text-on-surface hover:underline">
                {c}
              </a>
            ) : (
              <span aria-current="page" className="px-1 font-medium">
                {c}
              </span>
            )}
            {i < crumbs.length - 1 && <ChevronRight size={14} className="text-on-surface-variant" aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  )
}

function PaginationPreview() {
  const [p, setP] = useState(3)
  const total = 12
  const pages = [1, 2, 3, 4, 5, '…', 12]
  return (
    <nav aria-label="Pagination example" className="flex flex-wrap items-center justify-center gap-1">
      <IconButton icon={ChevronLeft} label="Previous page" size="sm" disabled={p === 1} onClick={() => setP(p - 1)} />
      {pages.map((x, i) =>
        x === '…' ? (
          <span key={i} className="px-2 text-on-surface-variant">
            …
          </span>
        ) : (
          <button key={i} type="button" aria-current={p === x ? 'page' : undefined} onClick={() => setP(x as number)} className={cx('sl size-9 rounded-full text-sm', p === x ? 'bg-primary font-semibold text-on-primary' : 'text-on-surface')}>
            {x}
          </button>
        ),
      )}
      <IconButton icon={ChevronRight} label="Next page" size="sm" disabled={p === total} onClick={() => setP(p + 1)} />
      <span className="ml-3 text-xs text-on-surface-variant">
        {(p - 1) * 25 + 1}–{p * 25} of 290
      </span>
    </nav>
  )
}

function StepperPreview() {
  const steps = ['Details', 'Coverage', 'Documents', 'Review']
  const [cur, setCur] = useState(1)
  return (
    <div className="w-full max-w-xl">
      <ol className="flex items-center">
        {steps.map((s, i) => (
          <li key={s} className={cx('flex items-center', i < steps.length - 1 && 'flex-1')}>
            <span className="flex flex-col items-center gap-1.5">
              <span aria-current={i === cur ? 'step' : undefined} className={cx('flex size-8 items-center justify-center rounded-full text-sm font-semibold', i < cur ? 'bg-primary text-on-primary' : i === cur ? 'border-2 border-primary text-primary' : 'border border-outline text-on-surface-variant')}>
                {i < cur ? <Check size={16} aria-hidden /> : i + 1}
              </span>
              <span className={cx('text-xs', i === cur ? 'font-semibold' : 'text-on-surface-variant')}>{s}</span>
            </span>
            {i < steps.length - 1 && <span className={cx('mx-2 mb-5 h-0.5 flex-1 rounded-full', i < cur ? 'bg-primary' : 'bg-outline-variant')} />}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex justify-between">
        <Button variant="text" disabled={cur === 0} onClick={() => setCur(cur - 1)}>
          Back
        </Button>
        <Button onClick={() => setCur(Math.min(steps.length - 1, cur + 1))} disabled={cur === steps.length - 1}>
          {cur === steps.length - 2 ? 'Review' : 'Continue'}
        </Button>
      </div>
    </div>
  )
}

function MenuPreview() {
  const s = useStore()
  return (
    <Popover
      align="left"
      width={220}
      trigger={({ toggle, open }) => (
        <Button variant="outlined" iconRight={ChevronDown} onClick={toggle} aria-expanded={open} aria-haspopup="menu">
          Actions
        </Button>
      )}
    >
      {(close) => (
        <div role="menu" className="py-1">
          <MenuItem icon={Pencil} onClick={() => (s.toast('Edit selected'), close())} hint="⌘E">
            Edit
          </MenuItem>
          <MenuItem icon={Copy} onClick={() => (s.toast('Duplicated'), close())} hint="⌘D">
            Duplicate
          </MenuItem>
          <MenuItem icon={Archive} onClick={() => (s.toast('Archived'), close())}>
            Archive
          </MenuItem>
          <div className="my-1 h-px bg-outline-variant" />
          <MenuItem icon={Trash2} onClick={() => (s.toast('Deleted', 'error'), close())}>
            Delete
          </MenuItem>
        </div>
      )}
    </Popover>
  )
}

/* ---------------- Data display ---------------- */

function CardPreview({ variant }: PreviewProps) {
  const cls = variant === 'Elevated' ? 'bg-surface-low shadow-e1 border-transparent' : variant === 'Filled' ? 'bg-surface-highest border-transparent' : 'bg-surface-lowest border-outline-variant'
  return (
    <div className={cx('w-full max-w-sm overflow-hidden rounded-lg border', cls)}>
      <div className="h-28 bg-gradient-to-br from-primary-container to-tertiary-container" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-base font-semibold">Quarterly reconciliation</p>
            <p className="text-sm text-on-surface-variant">Finance Platform · Due 30 Jun</p>
          </div>
          <IconButton icon={MoreVertical} label="More options" size="sm" />
        </div>
        <p className="mt-2 text-sm text-on-surface-variant">14 accounts need review before the period can close.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="text" size="sm">
            Dismiss
          </Button>
          <Button size="sm">Review</Button>
        </div>
      </div>
    </div>
  )
}

const ROWS = [
  { id: 'CLM-20418', name: 'Water damage', owner: 'Priya Nair', amount: 12400, status: 'Approved' },
  { id: 'CLM-20419', name: 'Vehicle collision', owner: 'Daniel Okafor', amount: 8350, status: 'In review' },
  { id: 'CLM-20420', name: 'Theft – electronics', owner: 'Mei Tanaka', amount: 2190, status: 'Pending' },
  { id: 'CLM-20421', name: 'Storm roof repair', owner: 'Lucas Moreau', amount: 21780, status: 'Approved' },
  { id: 'CLM-20422', name: 'Liability claim', owner: 'Aisha Rahman', amount: 45000, status: 'Escalated' },
]
const STATUS_TONE: Record<string, 'success' | 'info' | 'neutral' | 'error'> = { Approved: 'success', 'In review': 'info', Pending: 'neutral', Escalated: 'error' }

function DataTablePreview({ selectable = false }: { selectable?: boolean }) {
  const s = useStore()
  const [sort, setSort] = useState<{ k: 'id' | 'amount' | 'name'; dir: 1 | -1 }>({ k: 'id', dir: 1 })
  const [sel, setSel] = useState<string[]>([])
  const compact = s.theme.density === 'compact'
  const rows = useMemo(() => [...ROWS].sort((a, b) => (a[sort.k] > b[sort.k] ? 1 : -1) * sort.dir), [sort])
  const SortH = ({ k, children, right }: { k: typeof sort.k; children: ReactNode; right?: boolean }) => (
    <th className={cx(th, right && 'text-right')} aria-sort={sort.k === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => setSort({ k, dir: sort.k === k ? (-sort.dir as 1 | -1) : 1 })} className="inline-flex items-center gap-1 rounded-xs hover:text-on-surface">
        {children}
        {sort.k === k ? sort.dir === 1 ? <ChevronUp size={14} aria-hidden /> : <ChevronDown size={14} aria-hidden /> : <ArrowUpDown size={12} className="opacity-50" aria-hidden />}
      </button>
    </th>
  )
  return (
    <div className="w-full overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest">
      {selectable && sel.length > 0 && (
        <div className="flex items-center gap-2 bg-secondary-container px-4 py-2 text-sm text-on-secondary-container">
          <span className="font-medium">{sel.length} selected</span>
          <span className="flex-1" />
          <Button variant="text" size="sm" icon={Download} onClick={() => s.toast(`Exported ${sel.length} claims`)}>
            Export
          </Button>
          <Button variant="text" size="sm" icon={Archive} onClick={() => (s.toast(`Archived ${sel.length} claims`), setSel([]))}>
            Archive
          </Button>
          <IconButton icon={X} label="Clear selection" size="sm" onClick={() => setSel([])} />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <thead className="bg-surface-container-low">
            <tr>
              {selectable && (
                <th className="w-12 pl-4">
                  <Checkbox checked={sel.length === ROWS.length} indeterminate={sel.length > 0 && sel.length < ROWS.length} onChange={(v) => setSel(v ? ROWS.map((r) => r.id) : [])} label={<span className="sr-only">Select all</span>} />
                </th>
              )}
              <SortH k="id">Claim</SortH>
              <SortH k="name">Type</SortH>
              <th className={th}>Owner</th>
              <SortH k="amount" right>
                Amount
              </SortH>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={cx('hover:bg-surface-container', sel.includes(r.id) && 'bg-primary-container/40')}>
                {selectable && (
                  <td className={cx(td, 'pl-4', compact && 'h-9')}>
                    <Checkbox checked={sel.includes(r.id)} onChange={(v) => setSel(v ? [...sel, r.id] : sel.filter((x) => x !== r.id))} label={<span className="sr-only">Select {r.id}</span>} />
                  </td>
                )}
                <td className={cx(td, 'font-mono text-xs', compact && 'h-9')}>{r.id}</td>
                <td className={cx(td, compact && 'h-9')}>{r.name}</td>
                <td className={cx(td, compact && 'h-9')}>
                  <span className="inline-flex items-center gap-2">
                    <Avatar name={r.owner} size={24} />
                    {r.owner}
                  </span>
                </td>
                <td className={cx(td, 'text-right tabular-nums', compact && 'h-9')}>£{r.amount.toLocaleString()}</td>
                <td className={cx(td, compact && 'h-9')}>
                  <Badge tone={STATUS_TONE[r.status]} dot>
                    {r.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-outline-variant px-4 py-2 text-xs text-on-surface-variant">Density: {s.theme.density} (from product theme)</p>
    </div>
  )
}

function DataGridPreview() {
  const [data, setData] = useState([
    ['Q1', '1200', '980'],
    ['Q2', '1350', '1105'],
    ['Q3', '1410', '1280'],
  ])
  return (
    <div className="w-full max-w-md overflow-hidden rounded-md border border-outline-variant">
      <table className="w-full text-sm">
        <thead className="bg-surface-container">
          <tr>
            {['Quarter', 'Budget', 'Actual'].map((h) => (
              <th key={h} className="border-r border-outline-variant px-3 py-2 text-left text-xs font-semibold last:border-0">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, r) => (
            <tr key={r}>
              {row.map((c, ci) => (
                <td key={ci} className="border-t border-r border-outline-variant p-0 last:border-r-0">
                  <input aria-label={`Row ${r + 1} column ${ci + 1}`} value={c} onChange={(e) => setData(data.map((x, i) => (i === r ? x.map((y, j) => (j === ci ? e.target.value : y)) : x)))} className="h-9 w-full bg-transparent px-3 tabular-nums outline-none focus:bg-primary-container/40 focus:ring-2 focus:ring-primary focus:ring-inset focus-visible:outline-none" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BadgePreview({ variant }: PreviewProps) {
  if (variant === 'Status')
    return (
      <Frame>
        <Badge tone="success" dot>Approved</Badge>
        <Badge tone="info" dot>In review</Badge>
        <Badge tone="warning" dot>Deprecated</Badge>
        <Badge tone="error" dot>Blocked</Badge>
        <Badge>Draft</Badge>
      </Frame>
    )
  return (
    <Frame>
      {[Bell, Mail, Inbox].map((I, i) => (
        <span key={i} className="relative inline-flex size-10 items-center justify-center text-on-surface-variant">
          <I size={22} aria-hidden />
          {variant === 'Dot' ? <span className="absolute top-2 right-2 size-2 rounded-full bg-error" /> : <span className="absolute top-0.5 right-0 flex min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] leading-4 font-semibold text-on-error">{[3, 12, '99+'][i]}</span>}
          <span className="sr-only">{variant === 'Dot' ? 'New items' : `${[3, 12, '99+'][i]} new`}</span>
        </span>
      ))}
    </Frame>
  )
}

function ChipPreview({ variant }: PreviewProps) {
  const [sel, setSel] = useState<string[]>(['Approved'])
  const [inputs, setInputs] = useState(['Finance', 'Claims', 'Analytics'])
  const s = useStore()
  if (variant === 'Input') return <Frame>{inputs.map((i) => <Chip key={i} onRemove={() => setInputs(inputs.filter((x) => x !== i))}>{i}</Chip>)}{inputs.length === 0 && <Button variant="text" size="sm" onClick={() => setInputs(['Finance', 'Claims', 'Analytics'])}>Reset chips</Button>}</Frame>
  if (variant === 'Assist') return <Frame><Chip icon={Calendar} onClick={() => s.toast('Added to calendar')}>Add to calendar</Chip><Chip icon={Share2} onClick={() => s.toast('Share link copied')}>Share</Chip></Frame>
  if (variant === 'Suggestion') return <Frame>{['Last 7 days', 'Assigned to me', 'High priority'].map((x) => <Chip key={x} onClick={() => s.toast(`Applied “${x}”`)}>{x}</Chip>)}</Frame>
  return (
    <Frame>
      {['Approved', 'In review', 'Draft', 'Deprecated'].map((x) => (
        <Chip key={x} selected={sel.includes(x)} onClick={() => setSel(sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x])}>
          {x}
        </Chip>
      ))}
    </Frame>
  )
}

function AvatarPreview({ variant, size }: PreviewProps) {
  const px = size === 'sm' ? 24 : size === 'lg' ? 56 : 40
  const people = ['Priya Nair', 'Daniel Okafor', 'Mei Tanaka', 'Lucas Moreau', 'Aisha Rahman']
  if (variant === 'Group')
    return (
      <div className="flex items-center">
        {people.slice(0, 4).map((p) => (
          <span key={p} className="-ml-2 rounded-full ring-2 ring-surface-lowest first:ml-0">
            <Avatar name={p} size={px} />
          </span>
        ))}
        <span className="-ml-2 inline-flex items-center justify-center rounded-full bg-surface-highest text-xs font-semibold ring-2 ring-surface-lowest" style={{ width: px, height: px }}>
          +8
        </span>
      </div>
    )
  return <Frame>{people.map((p) => <Avatar key={p} name={p} size={px} />)}</Frame>
}

function TooltipPreview() {
  return (
    <Frame className="pt-8">
      <Tooltip label="Duplicate component">
        <IconButton icon={Copy} label="Duplicate component" />
      </Tooltip>
      <Tooltip label="Add to favourites">
        <IconButton icon={Star} label="Add to favourites" />
      </Tooltip>
      <Tooltip label="Download spec">
        <Button variant="outlined" icon={Download}>
          Export
        </Button>
      </Tooltip>
    </Frame>
  )
}

function ListPreview() {
  const items = [
    ['Priya Nair', 'Requested design review on GDS-142', '2h'],
    ['Sofia Lindqvist', 'Approved contrast token change', '5h'],
    ['Lucas Moreau', 'Commented on Map Marker proposal', '1d'],
  ]
  return (
    <ul className="w-full max-w-md divide-y divide-outline-variant overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest">
      {items.map(([n, t, time]) => (
        <li key={n}>
          <button type="button" className="sl flex w-full items-center gap-3 px-4 py-3 text-left">
            <Avatar name={n} size={40} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{n}</span>
              <span className="block truncate text-[13px] text-on-surface-variant">{t}</span>
            </span>
            <span className="text-xs text-on-surface-variant">{time}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function AccordionPreview() {
  const [open, setOpen] = useState<number | null>(0)
  const items = [
    ['What can products override?', 'Accent color, radius base and density, within guardrails. Component anatomy is locked.'],
    ['How long does review take?', 'Median turnaround is 18 working days across all review stages (sample data).'],
    ['Who approves token changes?', 'The Core Team, after Accessibility review for any color token.'],
  ]
  return (
    <div className="w-full max-w-lg divide-y divide-outline-variant rounded-lg border border-outline-variant bg-surface-lowest">
      {items.map(([q, a], i) => (
        <div key={q}>
          <h3>
            <button type="button" aria-expanded={open === i} aria-controls={`acc-${i}`} onClick={() => setOpen(open === i ? null : i)} className="sl flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium">
              {q}
              <ChevronDown size={18} className={cx('shrink-0 transition-transform duration-250', open === i && 'rotate-180')} aria-hidden />
            </button>
          </h3>
          {open === i && (
            <div id={`acc-${i}`} className="animate-fade-up px-4 pb-4 text-sm text-on-surface-variant">
              {a}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ChartPreview({ variant }: PreviewProps) {
  if (variant === 'Line') return <div className="w-full max-w-xl"><LineChart labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']} series={[{ name: 'Approved', data: [12, 18, 22, 30, 35, 41] }, { name: 'Submitted', data: [20, 22, 28, 33, 38, 44] }]} height={180} /></div>
  if (variant === 'Donut') return <Donut label="120" sub="components" segments={[{ label: 'Approved', value: 86, color: 'var(--c-success)' }, { label: 'In review', value: 12, color: 'var(--c-info)' }, { label: 'Draft', value: 17, color: 'var(--c-outline)' }, { label: 'Deprecated', value: 5, color: 'var(--c-warning)' }]} />
  return <div className="w-full max-w-xl"><BarChart data={[{ label: 'Actions', value: 6 }, { label: 'Forms', value: 13 }, { label: 'Nav', value: 9 }, { label: 'Data', value: 11 }, { label: 'Feedback', value: 10 }, { label: 'Layout', value: 7 }, { label: 'Adv.', value: 11 }]} /></div>
}

function TimelinePreview() {
  const ev = [
    ['Submitted', 'Priya Nair', '2 May', true],
    ['Triage complete', 'Core Team', '5 May', true],
    ['Design review', 'Alex Morgan', 'In progress', false],
    ['Accessibility review', '—', 'Pending', false],
  ] as const
  return (
    <ol className="w-full max-w-sm">
      {ev.map(([t, who, when, done], i) => (
        <li key={t} className="relative flex gap-3 pb-5 last:pb-0">
          {i < ev.length - 1 && <span className={cx('absolute top-6 left-[11px] h-[calc(100%-20px)] w-0.5', done ? 'bg-primary' : 'bg-outline-variant')} aria-hidden />}
          <span className={cx('z-[1] mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full', done ? 'bg-primary text-on-primary' : 'border-2 border-outline-variant bg-surface-lowest')}>{done && <Check size={14} aria-hidden />}</span>
          <div>
            <p className="text-sm font-medium">{t}</p>
            <p className="text-xs text-on-surface-variant">
              {who} · {when}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/* ---------------- Feedback ---------------- */

export function Alert({ tone, title, children, onClose }: { tone: 'info' | 'success' | 'warning' | 'error'; title: string; children?: ReactNode; onClose?: () => void }) {
  const I = { info: Info, success: CheckCircle2, warning: AlertTriangle, error: AlertCircle }[tone]
  const cls = { info: 'bg-info-container text-on-info-container', success: 'bg-success-container text-on-success-container', warning: 'bg-warning-container text-on-warning-container', error: 'bg-error-container text-on-error-container' }[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex w-full gap-3 rounded-md p-4', cls)}>
      <I size={20} className="mt-px shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-0.5 opacity-90">{children}</div>}
      </div>
      {onClose && <IconButton icon={X} label="Dismiss" size="sm" onClick={onClose} className="-m-2 text-current" />}
    </div>
  )
}

function AlertPreview({ variant }: PreviewProps) {
  const [shown, setShown] = useState(true)
  const copy = {
    Info: ['Release v1.1.0 is in progress', 'New components will be available on 24 June.'],
    Success: ['Theme published', 'Claims Management now uses the updated accent color.'],
    Warning: ['Component deprecated', 'Toast will be removed in v2.0.0. Migrate to Snackbar.'],
    Error: ['Contrast check failed', 'on-primary on primary is 3.2:1. Minimum is 4.5:1.'],
  }[variant] ?? ['', '']
  return shown ? (
    <div className="w-full max-w-lg">
      <Alert tone={variant.toLowerCase() as 'info'} title={copy[0]} onClose={() => setShown(false)}>
        {copy[1]}
      </Alert>
    </div>
  ) : (
    <Button variant="outlined" icon={RefreshCw} onClick={() => setShown(true)}>
      Show alert again
    </Button>
  )
}

function SnackbarPreview() {
  const s = useStore()
  return (
    <Frame className="flex-col">
      <div className="flex min-h-12 w-full max-w-md items-center gap-3 rounded-sm bg-inverse-surface py-2 pr-2 pl-4 text-sm text-inverse-on-surface shadow-e3">
        <span className="flex-1">Contribution archived</span>
        <button type="button" className="sl rounded-sm px-3 py-1.5 font-semibold text-primary-container">
          Undo
        </button>
      </div>
      <Button onClick={() => s.toast('Changes saved', 'success', { label: 'Undo', onClick: () => s.toast('Change reverted') })}>Trigger live snackbar</Button>
    </Frame>
  )
}

function ToastPreview() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Alert tone="warning" title="Deprecated since v1.0.0">
        Use Snackbar. Toast is retained for backward compatibility and will be removed in v2.0.0.
      </Alert>
      <div className="flex items-center gap-3 rounded-md border border-outline-variant bg-surface-container p-3 text-sm opacity-70">
        <CheckCircle2 size={18} className="text-success" aria-hidden />
        Legacy toast appearance
      </div>
    </div>
  )
}

function DialogPreview() {
  const [open, setOpen] = useState(false)
  const s = useStore()
  return (
    <>
      <Button variant="destructive" icon={Trash2} onClick={() => setOpen(true)}>
        Delete theme
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete product theme?"
        description="Claims Management will fall back to the organisation theme. This cannot be undone."
        actions={
          <>
            <Button variant="text" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => (setOpen(false), s.toast('Theme deleted (preview only)'))}>
              Delete
            </Button>
          </>
        }
      />
    </>
  )
}

function DrawerPreview() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outlined" icon={PanelRight} onClick={() => setOpen(true)}>
        Open details drawer
      </Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="CLM-20418" actions={<Button onClick={() => setOpen(false)}>Done</Button>}>
        <p className="text-sm text-on-surface-variant">Drawers hold secondary detail without leaving the current context. Press Esc to close.</p>
      </Drawer>
    </>
  )
}

function ProgressPreview({ variant }: PreviewProps) {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex justify-between text-sm">
        <span>Uploading assets</span>
        <span className="tabular-nums text-on-surface-variant">{variant === 'Indeterminate' ? '' : '64%'}</span>
      </div>
      <Progress value={64} indeterminate={variant === 'Indeterminate'} label="Uploading assets" />
    </div>
  )
}

function CircularPreview() {
  return (
    <Frame>
      <Ring value={72} label="Docs" />
      <Ring value={45} tone="warning" label="Review" />
      <span role="progressbar" aria-label="Loading" className="size-10 animate-spin rounded-full border-4 border-surface-highest border-t-primary" />
    </Frame>
  )
}

function SkeletonPreview() {
  return (
    <div className="w-full max-w-sm rounded-lg border border-outline-variant p-4" aria-busy="true" aria-label="Loading content">
      <div className="flex items-center gap-3">
        <div className="animate-shimmer size-10 rounded-full bg-surface-highest" />
        <div className="flex-1 space-y-2">
          <div className="animate-shimmer h-3 w-1/2 rounded-full bg-surface-highest" />
          <div className="animate-shimmer h-3 w-1/3 rounded-full bg-surface-highest" />
        </div>
      </div>
      <div className="animate-shimmer mt-4 h-24 rounded-md bg-surface-highest" />
    </div>
  )
}

function EmptyPreview() {
  const s = useStore()
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <span className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-surface-container text-on-surface-variant">
        <Folder size={28} aria-hidden />
      </span>
      <p className="font-semibold">No contributions yet</p>
      <p className="mt-1 max-w-xs text-sm text-on-surface-variant">Propose a new component or improvement to start a review.</p>
      <Button className="mt-4" icon={Plus} onClick={() => s.toast('Opens contribution form')}>
        New contribution
      </Button>
    </div>
  )
}

function ErrorPreview() {
  const [loading, setLoading] = useState(false)
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <span className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-error-container text-on-error-container">
        <WifiOff size={28} aria-hidden />
      </span>
      <p className="font-semibold">We couldn’t load component usage</p>
      <p className="mt-1 max-w-xs text-sm text-on-surface-variant">Check your connection and try again. Error code: USG-503.</p>
      <Button className="mt-4" variant="outlined" icon={RefreshCw} loading={loading} onClick={() => (setLoading(true), setTimeout(() => setLoading(false), 1200))}>
        Retry
      </Button>
    </div>
  )
}

/* ---------------- Layout ---------------- */

function ContainerPreview() {
  return (
    <div className="w-full rounded-md bg-surface-container p-2">
      <div className="mx-auto flex h-24 max-w-md items-center justify-center rounded-sm border-2 border-dashed border-primary text-xs text-primary">max-width: 1440px · margin: responsive</div>
    </div>
  )
}

function GridPreview() {
  return (
    <div className="grid w-full grid-cols-4 gap-4 md:grid-cols-8 lg:grid-cols-12">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className={cx('flex h-16 items-center justify-center rounded-sm bg-primary-container text-xs text-on-primary-container', i >= 4 && 'hidden md:flex', i >= 8 && 'md:hidden lg:flex')}>
          {i + 1}
        </div>
      ))}
    </div>
  )
}

function StackPreview() {
  const [gap, setGap] = useState(16)
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Slider label="Gap (px)" value={gap} onChange={setGap} min={0} max={32} step={4} />
      <div className="flex flex-col rounded-md bg-surface-container p-3" style={{ gap }}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 rounded-sm bg-tertiary-container" />
        ))}
      </div>
      <p className="font-mono text-xs text-on-surface-variant">space.{gap / 4}</p>
    </div>
  )
}

function DividerPreview() {
  return (
    <div className="w-full max-w-sm text-sm">
      <p className="py-2">Account</p>
      <hr className="border-outline-variant" />
      <p className="py-2">Notifications</p>
      <div className="flex items-center gap-3 py-2 text-xs text-on-surface-variant">
        <hr className="flex-1 border-outline-variant" />
        OR
        <hr className="flex-1 border-outline-variant" />
      </div>
      <p className="py-2">Security</p>
    </div>
  )
}

function ToolbarPreview() {
  const s = useStore()
  return (
    <div role="toolbar" aria-label="Document actions" className="flex w-full flex-wrap items-center gap-1 rounded-lg border border-outline-variant bg-surface-low p-1.5">
      {[Bold, Italic, Underline, AlignLeft].map((I, i) => (
        <IconButton key={i} icon={I} label={['Bold', 'Italic', 'Underline', 'Align left'][i]} size="sm" onClick={() => s.toast(['Bold', 'Italic', 'Underline', 'Align left'][i])} />
      ))}
      <span className="mx-1 h-6 w-px bg-outline-variant" />
      <Button variant="text" size="sm" icon={Filter}>
        Filter
      </Button>
      <span className="flex-1" />
      <Button size="sm" icon={Share2}>
        Share
      </Button>
    </div>
  )
}

function ResponsivePanelPreview() {
  const [open, setOpen] = useState(true)
  return (
    <div className="flex h-56 w-full overflow-hidden rounded-md border border-outline-variant">
      <div className="flex-1 p-4">
        <Button variant="outlined" size="sm" onClick={() => setOpen(!open)}>
          {open ? 'Close panel' : 'Open panel'}
        </Button>
        <p className="mt-3 text-xs text-on-surface-variant">At ≥ 840px the panel docks beside content. Below, it becomes a bottom sheet.</p>
      </div>
      {open && (
        <aside className="animate-fade-up w-56 border-l border-outline-variant bg-surface-low p-4">
          <p className="text-sm font-semibold">Properties</p>
          <div className="mt-3 space-y-2">
            <div className="h-3 rounded-full bg-surface-highest" />
            <div className="h-3 w-2/3 rounded-full bg-surface-highest" />
          </div>
        </aside>
      )}
    </div>
  )
}

/* ---------------- Advanced ---------------- */

const FIELDS = ['Status', 'Owner', 'Amount', 'Product', 'Created']
const OPS = ['is', 'is not', 'contains', 'greater than', 'before']

function FilterBuilderPreview() {
  const [rows, setRows] = useState([{ f: 'Status', o: 'is', v: 'Approved' }, { f: 'Amount', o: 'greater than', v: '5000' }])
  const [logic, setLogic] = useState('AND')
  return (
    <div className="w-full max-w-2xl rounded-lg border border-outline-variant bg-surface-lowest p-4">
      <div className="mb-3 flex items-center gap-2 text-sm">
        Match
        <Segmented label="Logic" size="sm" value={logic} onChange={setLogic} options={[{ id: 'AND', label: 'All' }, { id: 'OR', label: 'Any' }]} />
        of the following
      </div>
      <div className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <div key={i} className="flex flex-wrap items-end gap-2">
            <span className="w-10 pb-2.5 text-xs font-semibold text-on-surface-variant">{i === 0 ? 'Where' : logic}</span>
            <SelectField label="Field" hideLabel size="sm" value={r.f} onChange={(v) => setRows(rows.map((x, j) => (j === i ? { ...x, f: v } : x)))} options={FIELDS} className="w-32" />
            <SelectField label="Operator" hideLabel size="sm" value={r.o} onChange={(v) => setRows(rows.map((x, j) => (j === i ? { ...x, o: v } : x)))} options={OPS} className="w-36" />
            <input aria-label="Value" value={r.v} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)))} className="h-8 min-w-0 flex-1 rounded-md border border-outline bg-surface-lowest px-3 text-sm" />
            <IconButton icon={X} label="Remove condition" size="sm" onClick={() => setRows(rows.filter((_, j) => j !== i))} />
          </div>
        ))}
      </div>
      <Button className="mt-3" variant="text" size="sm" icon={Plus} onClick={() => setRows([...rows, { f: 'Owner', o: 'is', v: '' }])}>
        Add condition
      </Button>
      <p className="mt-2 rounded-sm bg-surface-container px-3 py-2 font-mono text-xs text-on-surface-variant">{rows.map((r) => `${r.f} ${r.o} "${r.v}"`).join(` ${logic} `) || 'No conditions'}</p>
    </div>
  )
}

function GlobalSearchPreview() {
  const [q, setQ] = useState('cla')
  const groups = [
    ['Claims', ['CLM-20418 Water damage', 'CLM-20419 Vehicle collision']],
    ['People', ['Claire Dubois', 'Clayton Reid']],
    ['Pages', ['Claims settings']],
  ] as const
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-outline-variant bg-surface-high shadow-e2">
      <div className="flex items-center gap-3 border-b border-outline-variant px-4">
        <Search size={18} className="text-on-surface-variant" aria-hidden />
        <input aria-label="Search everything" value={q} onChange={(e) => setQ(e.target.value)} className="h-12 flex-1 bg-transparent text-sm outline-none focus-visible:outline-none" />
      </div>
      <div className="max-h-56 overflow-y-auto py-2">
        {groups.map(([g, items]) => {
          const f = items.filter((i) => i.toLowerCase().includes(q.toLowerCase()))
          if (!f.length) return null
          return (
            <div key={g}>
              <p className="px-4 pt-2 pb-1 text-[11px] font-semibold text-on-surface-variant uppercase">{g}</p>
              {f.map((i) => (
                <div key={i} className="mx-2 rounded-md px-2 py-2 text-sm hover:bg-surface-highest">
                  {i}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function BulkBarPreview() {
  const s = useStore()
  return (
    <div className="flex w-full max-w-xl flex-wrap items-center gap-2 rounded-full bg-inverse-surface py-1.5 pr-1.5 pl-5 text-sm text-inverse-on-surface shadow-e3">
      <span className="font-medium">3 items selected</span>
      <span className="flex-1" />
      {[
        ['Assign', Users],
        ['Tag', Tag],
        ['Export', Download],
      ].map(([l, I]) => {
        const Icon = I as typeof Users
        return (
          <button key={l as string} type="button" onClick={() => s.toast(`${l} applied to 3 items`)} className="sl inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-medium">
            <Icon size={16} aria-hidden />
            {l as string}
          </button>
        )
      })}
      <button type="button" onClick={() => s.toast('Deleted 3 items', 'error')} className="sl inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-medium text-error-container">
        <Trash2 size={16} aria-hidden /> Delete
      </button>
    </div>
  )
}

const DOT = { success: 'bg-success', warning: 'bg-warning', error: 'bg-error', info: 'bg-info', neutral: 'bg-outline' }

function StatusIndicatorPreview({ variant }: PreviewProps) {
  const st = [
    ['Operational', 'success'],
    ['Degraded', 'warning'],
    ['Outage', 'error'],
    ['Maintenance', 'info'],
    ['Unknown', 'neutral'],
  ] as const
  if (variant === 'Dot')
    return <Frame>{st.map(([l, t]) => <span key={l} className="inline-flex items-center gap-2 text-sm"><span className={cx('size-2.5 rounded-full', DOT[t])} aria-hidden />{l}</span>)}</Frame>
  if (variant === 'Inline')
    return (
      <ul className="w-full max-w-xs divide-y divide-outline-variant text-sm">
        {st.map(([l, t], i) => <li key={l} className="flex justify-between py-2"><span>{['API', 'Search', 'Payments', 'Exports', 'Webhooks'][i]}</span><Badge tone={t} dot>{l}</Badge></li>)}
      </ul>
    )
  return <Frame>{st.map(([l, t]) => <Badge key={l} tone={t} dot>{l}</Badge>)}</Frame>
}

function ApprovalPanelPreview() {
  const [decision, setDecision] = useState<string | null>(null)
  const [note, setNote] = useState('')
  return (
    <div className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-lowest p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-on-surface-variant">GDS-131</p>
          <p className="font-semibold">Date Picker range announcement fix</p>
        </div>
        <Badge tone={decision === 'Approved' ? 'success' : decision === 'Rejected' ? 'error' : decision ? 'warning' : 'info'} dot>
          {decision ?? 'Awaiting decision'}
        </Badge>
      </div>
      <div className="mt-3 flex gap-4 text-xs text-on-surface-variant">
        <span>Design ✓</span>
        <span>A11y ✓</span>
        <span>Eng ✓</span>
      </div>
      <TextField className="mt-3" label="Decision rationale" multiline rows={2} value={note} onChange={setNote} />
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <Button variant="text" size="sm" onClick={() => setDecision('Changes requested')}>
          Request changes
        </Button>
        <Button variant="outlined" size="sm" onClick={() => setDecision('Rejected')}>
          Reject
        </Button>
        <Button size="sm" onClick={() => setDecision('Approved')}>
          Approve
        </Button>
      </div>
    </div>
  )
}

function ActivityFeedPreview() {
  const s = useStore()
  return (
    <ol className="w-full max-w-md space-y-3">
      {s.activity.slice(0, 4).map((a) => (
        <li key={a.id} className="flex gap-3 text-sm">
          <Avatar name={a.actor} size={32} />
          <div>
            <span className="font-medium">{a.actor}</span> <span className="text-on-surface-variant">{a.text}</span>
            <p className="text-xs text-on-surface-variant">{a.time}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function KpiCardPreview() {
  return (
    <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      {[
        ['Open claims', '1,284', '+4.2%', [8, 9, 7, 10, 12, 11, 13]],
        ['Avg. settlement', '£6,420', '-1.8%', [12, 11, 12, 10, 9, 10, 9]],
      ].map(([l, v, d, data]) => (
        <Card key={l as string} className="p-4">
          <p className="text-[13px] text-on-surface-variant">{l as string}</p>
          <div className="mt-1 flex items-end justify-between gap-2">
            <span className="text-2xl font-semibold tabular-nums">{v as string}</span>
            <Sparkline data={data as number[]} color={(d as string).startsWith('-') ? 'var(--c-error)' : 'var(--c-success)'} />
          </div>
          <p className={cx('mt-1 inline-flex items-center gap-1 text-xs font-medium', (d as string).startsWith('-') ? 'text-error' : 'text-success')}>
            <TrendingUp size={12} aria-hidden />
            {d as string} vs last month
          </p>
        </Card>
      ))}
    </div>
  )
}

function DashboardWidgetPreview() {
  const s = useStore()
  const [range, setRange] = useState('7d')
  return (
    <Card className="w-full max-w-lg">
      <div className="flex items-center justify-between gap-2 border-b border-outline-variant px-4 py-3">
        <p className="text-sm font-semibold">Claims by status</p>
        <div className="flex items-center gap-1">
          <Segmented label="Range" size="sm" value={range} onChange={setRange} options={[{ id: '7d', label: '7d' }, { id: '30d', label: '30d' }]} />
          <IconButton icon={RefreshCw} label="Refresh widget" size="sm" onClick={() => s.toast('Widget refreshed')} />
        </div>
      </div>
      <div className="p-4">
        <BarChart height={120} data={[{ label: 'New', value: range === '7d' ? 42 : 180 }, { label: 'Review', value: range === '7d' ? 28 : 96 }, { label: 'Approved', value: range === '7d' ? 61 : 240 }, { label: 'Paid', value: range === '7d' ? 35 : 150 }]} />
      </div>
    </Card>
  )
}

function CommandPalettePreview() {
  const s = useStore()
  return (
    <Frame className="flex-col">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-surface-high shadow-e5">
        <div className="flex h-12 items-center gap-3 border-b border-outline-variant px-4 text-sm text-on-surface-variant">
          <Command size={16} aria-hidden /> Type a command…
        </div>
        {['Go to Releases', 'Create token', 'Toggle dark mode'].map((x, i) => (
          <div key={x} className={cx('mx-2 my-1 rounded-md px-3 py-2 text-sm', i === 0 && 'bg-secondary-container text-on-secondary-container')}>
            {x}
          </div>
        ))}
      </div>
      <Button variant="outlined" icon={Command} onClick={() => s.setPaletteOpen(true)}>
        Open the live palette (⌘K)
      </Button>
    </Frame>
  )
}

function LegacyPreview({ name, replacement }: { name: string; replacement: string }) {
  return (
    <div className="w-full max-w-md">
      <Alert tone="warning" title={`${name} is deprecated`}>
        Replace with {replacement}. Removal planned for v2.0.0.
      </Alert>
    </div>
  )
}

const REGISTRY: Record<string, (p: PreviewProps) => ReactNode> = {
  button: ButtonPreview,
  'icon-button': IconButtonPreview,
  fab: FabPreview,
  'button-group': ButtonGroupPreview,
  link: LinkPreview,
  'split-button': SplitButtonPreview,
  'text-field': TextFieldPreview,
  'text-area': TextAreaPreview,
  search: SearchPreview,
  select: SelectPreview,
  'multi-select': MultiSelectPreview,
  checkbox: CheckboxPreview,
  radio: RadioPreview,
  switch: SwitchPreview,
  slider: SliderPreview,
  'date-picker': DatePickerPreview,
  'time-picker': TimePickerPreview,
  'file-upload': FileUploadPreview,
  autocomplete: AutocompletePreview,
  'app-navigation': AppNavPreview,
  sidebar: SidebarPreview,
  'top-navigation': TopNavPreview,
  tabs: TabsPreview,
  breadcrumbs: BreadcrumbsPreview,
  pagination: PaginationPreview,
  stepper: StepperPreview,
  menu: MenuPreview,
  'navigation-rail': RailPreview,
  card: CardPreview,
  'data-table': () => <DataTablePreview />,
  'data-grid': DataGridPreview,
  badge: BadgePreview,
  chip: ChipPreview,
  avatar: AvatarPreview,
  tooltip: TooltipPreview,
  list: ListPreview,
  accordion: AccordionPreview,
  chart: ChartPreview,
  timeline: TimelinePreview,
  alert: AlertPreview,
  snackbar: SnackbarPreview,
  toast: ToastPreview,
  dialog: DialogPreview,
  drawer: DrawerPreview,
  'progress-bar': ProgressPreview,
  'circular-progress': CircularPreview,
  skeleton: SkeletonPreview,
  'empty-state': EmptyPreview,
  'error-state': ErrorPreview,
  container: ContainerPreview,
  grid: GridPreview,
  stack: StackPreview,
  divider: DividerPreview,
  toolbar: ToolbarPreview,
  'responsive-panel': ResponsivePanelPreview,
  'legacy-panel': () => <LegacyPreview name="Legacy Panel" replacement="Responsive Panel" />,
  'advanced-data-table': () => <DataTablePreview selectable />,
  'filter-builder': FilterBuilderPreview,
  'global-search': GlobalSearchPreview,
  'bulk-action-bar': BulkBarPreview,
  'status-indicator': StatusIndicatorPreview,
  'approval-panel': ApprovalPanelPreview,
  'activity-feed': ActivityFeedPreview,
  'kpi-card': KpiCardPreview,
  'dashboard-widget': DashboardWidgetPreview,
  'command-palette': CommandPalettePreview,
  'legacy-filter-bar': () => <LegacyPreview name="Legacy Filter Bar" replacement="Filter Builder" />,
}

export function ComponentPreview({ id, ...p }: PreviewProps & { id: string }) {
  const R = REGISTRY[id]
  if (!R) return <p className="text-sm text-on-surface-variant">Preview not available.</p>
  return <R {...p} />
}

/** Small static thumbnail used in library cards. */
export function ComponentThumb({ id }: { id: string }) {
  const R = REGISTRY[id]
  return (
    <div className="pointer-events-none flex h-full w-full origin-center scale-[0.62] items-center justify-center" aria-hidden inert>
      {R ? <R variant={PREVIEW_CONFIG[id]?.variants?.[0] ?? ''} size="md" state="Default" /> : <Layers />}
    </div>
  )
}
