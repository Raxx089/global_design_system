import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Lock, Check, ImagePlus, RotateCcw, Save, Plus, ShieldCheck, ShieldAlert, Unlock, X, Info } from 'lucide-react'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { ORGANISATIONS, OVERRIDE_POLICY, type FontFamily, type Organisation, type Product } from '../data/themes'
import { overrideGuardrail, resolveTheme, themeToCssVars } from '../lib/theme'
import { grade, isHex } from '../lib/color'
import { Badge, Button, Card, Checkbox, Chip, Dialog, PageHeader, Panel, Segmented, SelectField, Slider, Switch, TextField, td, th, cx, Avatar, Progress } from '../ui/gds'
import { Alert } from '../ui/previews'

export default function ThemesPage({ section }: { section: string }) {
  if (section === 'brand') return <BrandThemes />
  if (section === 'product') return <ProductThemes />
  if (section === 'compare') return <Compare />
  return <Organisations />
}

/** Renders children with a fully scoped theme so several brands can be displayed side by side. */
export function ThemeScope({ org, product, dark, children, className }: { org: Organisation; product?: Product; dark: boolean; children: React.ReactNode; className?: string }) {
  const vars = useMemo(() => themeToCssVars(resolveTheme(org, product, dark)), [org, product, dark])
  return (
    <div style={vars as CSSProperties} className={cx('bg-surface font-sans text-on-surface', className)}>
      {children}
    </div>
  )
}

export function ThemeSample({ title = 'Claim CLM-20418' }: { title?: string }) {
  const [on, setOn] = useState(true)
  const [chip, setChip] = useState('Open')
  const [note, setNote] = useState('Site visit booked')
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="rounded-lg border border-outline-variant bg-surface-lowest p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold">{title}</p>
            <p className="text-xs text-on-surface-variant">Water damage · Submitted 12 May</p>
          </div>
          <Badge tone="info" dot>
            In review
          </Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {['Open', 'Assigned', 'Closed'].map((c) => (
            <Chip key={c} selected={chip === c} onClick={() => setChip(c)}>
              {c}
            </Chip>
          ))}
        </div>
        <TextField className="mt-3" label="Adjuster note" value={note} onChange={setNote} />
        <div className="mt-3 flex items-center justify-between">
          <Switch label="Notify customer" checked={on} onChange={setOn} />
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variant="text" size="sm">
            Cancel
          </Button>
          <Button variant="outlined" size="sm">
            Save draft
          </Button>
          <Button size="sm">Approve</Button>
        </div>
      </div>
      <Alert tone="success" title="Payment scheduled" />
      <Progress value={64} label="Progress" />
    </div>
  )
}

function Organisations() {
  const s = useStore()
  return (
    <>
      <PageHeader title="Organisations" description="Independent brands sharing one global component structure. Each organisation configures brand tokens; products inherit and may apply approved overrides." />
      <div className="grid gap-4 lg:grid-cols-2">
        {s.orgs.map((o) => {
          const active = o.id === s.org.id
          return (
            <Card key={o.id} className={cx('flex flex-col overflow-hidden', active && 'ring-2 ring-primary')}>
              <div className="flex items-start gap-4 p-5">
                <button type="button" onClick={() => s.toast('Logo upload is a placeholder in this prototype')} className="group relative flex size-16 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-outline-variant text-lg font-bold" style={{ color: o.primary }} aria-label={`${o.name} logo placeholder`}>
                  {o.monogram}
                  <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-surface/90 opacity-0 transition-opacity group-hover:opacity-100">
                    <ImagePlus size={20} className="text-on-surface-variant" aria-hidden />
                  </span>
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-on-surface-variant">{o.label}</p>
                  <h2 className="text-lg font-semibold">{o.name}</h2>
                  <p className="text-sm text-on-surface-variant">{o.description}</p>
                </div>
                {active ? <Badge tone="primary">Active</Badge> : <Button variant="outlined" size="sm" onClick={() => (s.selectOrg(o.id), s.toast(`Switched to ${o.name}`))}>Activate</Button>}
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-outline-variant px-5 py-4 text-sm sm:grid-cols-4">
                <div>
                  <p className="mb-1.5 text-xs text-on-surface-variant">Brand colors</p>
                  <div className="flex gap-1">
                    {[o.primary, o.secondary, o.tertiary].map((c) => (
                      <span key={c} title={c} className="size-6 rounded-full border border-outline-variant" style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-xs text-on-surface-variant">Typography</p>
                  <p className="font-medium" style={{ fontFamily: o.font }}>
                    {o.font}
                  </p>
                </div>
                <div>
                  <p className="mb-1.5 text-xs text-on-surface-variant">Radius base</p>
                  <p className="font-medium">{o.radius}px</p>
                </div>
                <div>
                  <p className="mb-1.5 text-xs text-on-surface-variant">Modes</p>
                  <p className="font-medium">Light · Dark</p>
                </div>
              </div>
              <div className="mt-auto border-t border-outline-variant px-5 py-4">
                <p className="mb-2 text-xs font-medium text-on-surface-variant">Products ({o.products.length})</p>
                <div className="flex flex-wrap gap-2">
                  {o.products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (!active) s.selectOrg(o.id)
                        s.selectProduct(p.id)
                        s.toast(`Theme: ${o.name} · ${p.name}`)
                      }}
                      className={cx('sl inline-flex h-8 items-center gap-2 rounded-sm border px-3 text-[13px] font-medium', active && p.id === s.product.id ? 'border-transparent bg-secondary-container text-on-secondary-container' : 'border-outline-variant')}
                    >
                      <span className="size-2.5 rounded-full" style={{ background: p.overrides.primary ?? o.primary }} />
                      {p.name}
                      {Object.keys(p.overrides).length > 0 && <span className="text-[10px] text-on-surface-variant">({Object.keys(p.overrides).length} override{Object.keys(p.overrides).length > 1 && 's'})</span>}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
      <Panel className="mt-4" title="Override policy" description="What product teams can and cannot change. Structural changes require a Product Extension request." bodyClass="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <th className={th}>Property</th>
                <th className={th}>Product override</th>
                <th className={th}>Rule</th>
              </tr>
            </thead>
            <tbody>
              {OVERRIDE_POLICY.map((r) => (
                <tr key={r.key}>
                  <td className={cx(td, 'font-medium')}>{r.label}</td>
                  <td className={td}>
                    {r.allowed ? (
                      <Badge tone="success">
                        <Unlock size={12} aria-hidden /> Allowed
                      </Badge>
                    ) : (
                      <Badge tone="neutral">
                        <Lock size={12} aria-hidden /> Locked
                      </Badge>
                    )}
                  </td>
                  <td className={cx(td, 'text-on-surface-variant')}>{r.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const valid = isHex(draft)
  return (
    <div className="flex items-end gap-2">
      <input type="color" aria-label={`${label} picker`} value={valid ? (draft.startsWith('#') ? draft : '#' + draft) : value} onChange={(e) => onChange(e.target.value.toUpperCase())} className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-outline bg-transparent p-1" />
      <TextField
        className="flex-1"
        label={label}
        value={draft}
        onChange={(v) => {
          setDraft(v)
          if (isHex(v)) onChange((v.startsWith('#') ? v : '#' + v).toUpperCase())
        }}
        error={valid ? undefined : 'Use a 6-digit hex value'}
      />
    </div>
  )
}

function BrandThemes() {
  const s = useStore()
  const [orgId, setOrgId] = useState(s.org.id)
  const saved = s.orgs.find((o) => o.id === orgId)!
  const [draft, setDraft] = useState<Organisation>(saved)
  useEffect(() => setDraft(s.orgs.find((o) => o.id === orgId)!), [orgId, s.orgs])
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const light = resolveTheme(draft, undefined, false).tokens
  const dark = resolveTheme(draft, undefined, true).tokens
  const checks = [
    ['on-primary / primary (light)', grade(light['on-primary'], light.primary)],
    ['on-primary / primary (dark)', grade(dark['on-primary'], dark.primary)],
    ['primary / surface (light)', grade(light.primary, light.surface)],
    ['on-secondary-container / container', grade(light['on-secondary-container'], light['secondary-container'])],
  ] as const
  return (
    <>
      <PageHeader
        title="Brand themes"
        description="Configure organisation-level brand tokens. Material 3 tonal palettes, color roles and dark mode are generated automatically with Material's HCT color system."
        actions={
          <>
            <SelectField label="Organisation" hideLabel value={orgId} onChange={setOrgId} options={s.orgs.map((o) => ({ value: o.id, label: o.name }))} className="w-56" />
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <Panel title="Brand configuration" description={draft.label}>
          <div className="flex flex-col gap-4">
            <TextField label="Organisation name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
            <ColorInput label="Primary" value={draft.primary} onChange={(v) => setDraft({ ...draft, primary: v })} />
            <ColorInput label="Secondary" value={draft.secondary} onChange={(v) => setDraft({ ...draft, secondary: v })} />
            <ColorInput label="Tertiary" value={draft.tertiary} onChange={(v) => setDraft({ ...draft, tertiary: v })} />
            <SelectField<FontFamily> label="Font family" value={draft.font} onChange={(v) => setDraft({ ...draft, font: v })} options={['Poppins', 'Inter', 'Roboto', 'Manrope']} />
            <Slider label="Radius base (px)" value={draft.radius} min={0} max={16} step={2} onChange={(v) => setDraft({ ...draft, radius: v })} />
            <div>
              <p className="mb-2 text-[13px] font-medium text-on-surface-variant">Contrast checks</p>
              <ul className="flex flex-col gap-1.5">
                {checks.map(([l, g]) => (
                  <li key={l} className="flex items-center justify-between gap-2 text-xs">
                    <span>{l}</span>
                    <span className="flex items-center gap-1.5">
                      <span className="font-mono">{g.ratio.toFixed(2)}</span>
                      <Badge tone={g.aaText ? 'success' : g.aaLarge ? 'warning' : 'error'}>{g.aaText ? 'AA' : g.aaLarge ? 'AA Large' : 'Fail'}</Badge>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-outline-variant pt-4">
              <Button
                icon={Save}
                disabled={!dirty}
                onClick={() => {
                  s.updateOrg(draft.id, draft)
                  s.logActivity({ kind: 'token', text: `updated brand theme for ${draft.name}`, actor: 'Alex Morgan' })
                  s.toast('Brand theme saved', 'success')
                }}
              >
                Save theme
              </Button>
              <Button variant="text" disabled={!dirty} onClick={() => setDraft(saved)}>
                Discard
              </Button>
              <Button
                variant="text"
                icon={RotateCcw}
                onClick={() => {
                  const d = ORGANISATIONS.find((o) => o.id === orgId)!
                  setDraft({ ...d, products: saved.products })
                }}
              >
                Defaults
              </Button>
            </div>
          </div>
        </Panel>
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {[false, true].map((d) => (
              <Card key={String(d)} className="overflow-hidden">
                <p className="border-b border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface-variant">{d ? 'Dark theme' : 'Light theme'}</p>
                <ThemeScope org={draft} dark={d}>
                  <ThemeSample title={draft.name} />
                </ThemeScope>
              </Card>
            ))}
          </div>
          <Panel title="Generated roles" description="Semantic tokens derived from brand inputs">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {['primary', 'primary-container', 'secondary', 'secondary-container', 'tertiary', 'tertiary-container', 'surface', 'surface-container', 'outline', 'outline-variant', 'error', 'success'].map((k) => (
                <div key={k} className="overflow-hidden rounded-md border border-outline-variant">
                  <div className="flex h-10">
                    <span className="flex-1" style={{ background: light[k] }} />
                    <span className="flex-1" style={{ background: dark[k] }} />
                  </div>
                  <p className="truncate px-2 py-1 font-mono text-[10px]">{k}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  )
}

function ProductThemes() {
  const s = useStore()
  const [pid, setPid] = useState(s.product.id)
  const product = s.org.products.find((p) => p.id === pid) ?? s.org.products[0]
  const [ov, setOv] = useState(product.overrides)
  const [newOpen, setNewOpen] = useState(false)
  const [nf, setNf] = useState({ name: '', description: '', tried: false })
  useEffect(() => setOv(product.overrides), [product])
  useEffect(() => {
    if (sessionStorage.getItem('gds-intent') === 'new-product') {
      sessionStorage.removeItem('gds-intent')
      setNewOpen(true)
    }
  }, [])
  const guard = ov.primary ? overrideGuardrail(ov.primary) : null
  const dirty = JSON.stringify(ov) !== JSON.stringify(product.overrides)
  const draftProduct = { ...product, overrides: ov }
  const save = () => {
    if (guard && !guard.pass) return
    s.updateProduct(s.org.id, product.id, { overrides: ov })
    s.logActivity({ kind: 'token', text: `updated product theme ${product.name}`, actor: 'Alex Morgan' })
    s.toast(`${product.name} theme saved`, 'success')
  }
  const create = () => {
    setNf({ ...nf, tried: true })
    if (!nf.name.trim()) return
    const id = nf.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-3)
    const p: Product = { id, name: nf.name.trim(), description: nf.description, overrides: {}, adoption: 0, componentsUsed: 0, owner: 'Alex Morgan' }
    s.updateOrg(s.org.id, { products: [...s.org.products, p] })
    setPid(id)
    setNewOpen(false)
    setNf({ name: '', description: '', tried: false })
    s.toast(`${p.name} created under ${s.org.name}`, 'success')
  }
  return (
    <>
      <PageHeader
        title="Product themes"
        description={`Products under ${s.org.name} inherit the brand theme and may apply approved overrides only. Global component structure is locked.`}
        actions={<Button icon={Plus} onClick={() => setNewOpen(true)}>New product theme</Button>}
      />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Products">
        {s.org.products.map((p) => (
          <Chip key={p.id} selected={p.id === product.id} onClick={() => setPid(p.id)}>
            {p.name}
          </Chip>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[400px_1fr]">
        <Panel title={product.name} description={product.description || 'No description'}>
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 rounded-md border border-outline-variant p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Unlock size={14} aria-hidden /> Product accent color
                </p>
                <Switch label="Override accent" hideLabel checked={!!ov.primary} onChange={(v) => setOv({ ...ov, primary: v ? s.org.primary : undefined })} />
              </div>
              {ov.primary ? (
                <>
                  <ColorInput label="Accent" value={ov.primary} onChange={(v) => setOv({ ...ov, primary: v })} />
                  {guard && (
                    <div className={cx('flex items-start gap-2 rounded-sm p-2.5 text-xs', guard.pass ? 'bg-success-container text-on-success-container' : 'bg-error-container text-on-error-container')} role="status">
                      {guard.pass ? <ShieldCheck size={16} aria-hidden /> : <ShieldAlert size={16} aria-hidden />}
                      <span>
                        Guardrail {guard.pass ? 'passed' : 'failed'}: on-primary {guard.onPrimary.toFixed(2)}:1 (min 4.5), surface {guard.vsSurface.toFixed(2)}:1 (min 3).
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-on-surface-variant">Inherits brand primary {s.org.primary}</p>
              )}
            </div>
            <div className="flex flex-col gap-3 rounded-md border border-outline-variant p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Unlock size={14} aria-hidden /> Radius base
                </p>
                <Switch label="Override radius" hideLabel checked={ov.radius !== undefined} onChange={(v) => setOv({ ...ov, radius: v ? s.org.radius : undefined })} />
              </div>
              {ov.radius !== undefined ? <Slider label="Radius (px)" value={ov.radius} min={0} max={16} step={2} onChange={(v) => setOv({ ...ov, radius: v })} /> : <p className="text-xs text-on-surface-variant">Inherits {s.org.radius}px</p>}
            </div>
            <div className="flex flex-col gap-3 rounded-md border border-outline-variant p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Unlock size={14} aria-hidden /> Density
              </p>
              <Segmented label="Density" size="sm" value={ov.density ?? 'comfortable'} onChange={(v) => setOv({ ...ov, density: v === 'comfortable' ? undefined : v })} options={[{ id: 'comfortable', label: 'Comfortable' }, { id: 'compact', label: 'Compact' }]} />
            </div>
            <div className="rounded-md bg-surface-container p-4">
              <p className="mb-2 text-sm font-semibold">Locked by global system</p>
              <ul className="flex flex-col gap-1.5">
                {OVERRIDE_POLICY.filter((r) => !r.allowed).map((r) => (
                  <li key={r.key} className="flex items-center gap-2 text-[13px] text-on-surface-variant">
                    <Lock size={13} aria-hidden /> {r.label}
                  </li>
                ))}
              </ul>
              <Button className="mt-3" variant="text" size="sm" onClick={() => navigate('ops/contributions')}>
                Request a product extension
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button icon={Save} disabled={!dirty || (guard ? !guard.pass : false)} onClick={save}>
                Save overrides
              </Button>
              <Button variant="text" disabled={!dirty} onClick={() => setOv(product.overrides)}>
                Discard
              </Button>
              <Button variant="text" disabled={Object.keys(ov).filter((k) => ov[k as keyof typeof ov] !== undefined).length === 0} onClick={() => setOv({})}>
                Clear all overrides
              </Button>
              {product.id !== s.product.id && (
                <Button variant="outlined" onClick={() => (s.selectProduct(product.id), s.toast(`Workspace now previews ${product.name}`))}>
                  Apply to workspace
                </Button>
              )}
            </div>
          </div>
        </Panel>
        <div className="grid gap-4 lg:grid-cols-2">
          {[false, true].map((d) => (
            <Card key={String(d)} className="overflow-hidden">
              <p className="flex items-center justify-between border-b border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface-variant">
                {d ? 'Dark' : 'Light'} · {product.name}
                {dirty && <Badge tone="warning">Unsaved preview</Badge>}
              </p>
              <ThemeScope org={s.org} product={draftProduct} dark={d}>
                <ThemeSample />
              </ThemeScope>
            </Card>
          ))}
        </div>
      </div>
      <Dialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New product theme"
        description={`Creates a product under ${s.org.name} that inherits its brand theme.`}
        actions={
          <>
            <Button variant="text" onClick={() => setNewOpen(false)}>
              Cancel
            </Button>
            <Button onClick={create}>Create product</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <TextField label="Product name" required value={nf.name} onChange={(v) => setNf({ ...nf, name: v })} error={nf.tried && !nf.name.trim() ? 'Enter a product name.' : undefined} />
          <TextField label="Description" multiline rows={2} value={nf.description} onChange={(v) => setNf({ ...nf, description: v })} />
          <p className="flex items-start gap-2 text-xs text-on-surface-variant">
            <Info size={14} className="mt-px shrink-0" aria-hidden /> You can add approved overrides after creation.
          </p>
        </div>
      </Dialog>
    </>
  )
}

function Compare() {
  const s = useStore()
  const all = s.orgs.flatMap((o) => o.products.map((p) => ({ key: `${o.id}:${p.id}`, org: o, product: p })))
  const [sel, setSel] = useState<string[]>(() => s.orgs.slice(0, 3).map((o) => `${o.id}:${o.products[0].id}`))
  const [mode, setMode] = useState<'light' | 'dark'>(s.dark ? 'dark' : 'light')
  const chosen = all.filter((a) => sel.includes(a.key))
  const toggle = (k: string) => {
    if (sel.includes(k)) setSel(sel.filter((x) => x !== k))
    else if (sel.length < 4) setSel([...sel, k])
    else s.toast('Compare up to 4 themes at once', 'error')
  }
  return (
    <>
      <PageHeader title="Theme comparison" description="The same global components rendered across brands. Structure is identical; only visual tokens change." actions={<Segmented label="Mode" value={mode} onChange={setMode} options={[{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }]} />} />
      <Card className="mb-4 p-4">
        <p className="mb-2 text-[13px] font-medium text-on-surface-variant">Select 2–4 themes ({sel.length} selected)</p>
        <div className="flex flex-wrap gap-2">
          {all.map((a) => (
            <Chip key={a.key} selected={sel.includes(a.key)} onClick={() => toggle(a.key)}>
              {a.org.name.split(' ')[0]} · {a.product.name}
            </Chip>
          ))}
        </div>
      </Card>
      {chosen.length < 2 ? (
        <Card className="p-10 text-center text-sm text-on-surface-variant">Select at least two themes to compare.</Card>
      ) : (
        <>
          <div className={cx('grid gap-4', chosen.length === 2 ? 'md:grid-cols-2' : chosen.length === 3 ? 'md:grid-cols-2 xl:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-4')}>
            {chosen.map((c) => (
              <Card key={c.key} className="overflow-hidden">
                <div className="flex items-center gap-2 border-b border-outline-variant px-4 py-2.5">
                  <Avatar name={c.org.name} size={24} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{c.org.name}</p>
                    <p className="truncate text-xs text-on-surface-variant">{c.product.name}</p>
                  </div>
                </div>
                <ThemeScope org={c.org} product={c.product} dark={mode === 'dark'}>
                  <ThemeSample />
                </ThemeScope>
              </Card>
            ))}
          </div>
          <Panel className="mt-4" title="Token differences" bodyClass="px-0 pb-2">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th className={th}>Token</th>
                    {chosen.map((c) => (
                      <th key={c.key} className={th}>
                        {c.product.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {['primary', 'primary-container', 'secondary', 'surface', 'outline'].map((k) => (
                    <tr key={k}>
                      <td className={cx(td, 'font-mono text-xs')}>color.{k}</td>
                      {chosen.map((c) => {
                        const v = resolveTheme(c.org, c.product, mode === 'dark').tokens[k]
                        return (
                          <td key={c.key} className={td}>
                            <span className="inline-flex items-center gap-2 font-mono text-xs">
                              <span className="size-4 rounded-xs border border-outline-variant" style={{ background: v }} />
                              {v}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                  <tr>
                    <td className={cx(td, 'font-mono text-xs')}>radius.md</td>
                    {chosen.map((c) => <td key={c.key} className={cx(td, 'font-mono text-xs')}>{c.product.overrides.radius ?? c.org.radius}px</td>)}
                  </tr>
                  <tr>
                    <td className={cx(td, 'font-mono text-xs')}>font.family</td>
                    {chosen.map((c) => <td key={c.key} className={td}>{c.org.font}</td>)}
                  </tr>
                  <tr>
                    <td className={cx(td, 'font-mono text-xs')}>component.structure</td>
                    {chosen.map((c) => (
                      <td key={c.key} className={td}>
                        <Badge tone="success">
                          <Check size={12} aria-hidden /> Global v1.0.0
                        </Badge>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}
    </>
  )
}
