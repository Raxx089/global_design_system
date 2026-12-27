import { useMemo, useState } from 'react'
import { ArrowLeftRight, Download, ScanSearch, CheckCircle2, XCircle, CircleDashed, Monitor, Tablet, Smartphone, Laptop, Search } from 'lucide-react'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { grade, isHex } from '../lib/color'
import { CATEGORIES } from '../data/components'
import { SEMANTIC_TOKENS } from '../data/foundations'
import { A11Y_TREND } from '../data/analytics'
import { Badge, Button, Card, Checkbox, Chip, Kpi, PageHeader, Panel, SampleNote, Segmented, SelectField, Tabs, TextField, td, th, cx, Progress } from '../ui/gds'
import { LineChart } from '../ui/charts'
import { ComponentPreview } from '../ui/previews'
import { A11yBadge } from './Components'
import { RunAuditDialog } from './dialogs'

export default function QualityPage({ section }: { section: string }) {
  if (section === 'responsive') return <ResponsiveAudit />
  if (section === 'qa') return <DesignQA />
  if (section === 'audit') return <ComponentAudit />
  return <AccessibilityPage />
}

const CHECKLISTS: Record<string, { label: string; items: string[] }> = {
  keyboard: { label: 'Keyboard', items: ['All interactive elements reachable with Tab in logical order', 'No keyboard traps; Esc closes overlays', 'Composite widgets use arrow keys (tabs, menus, grids)', 'Skip link moves focus to main content', 'Shortcuts can be turned off or remapped'] },
  focus: { label: 'Focus states', items: ['Focus ring visible on every interactive element', 'Ring meets 3:1 against adjacent colors', 'Focus not obscured by sticky headers (2.4.11)', 'Focus returns to trigger when dialogs close'] },
  forms: { label: 'Forms', items: ['Every input has a visible, programmatic label', 'Required fields indicated in text, not color alone', 'Errors identified in text and linked via aria-describedby', 'Error summary on submit with links to fields', 'No CAPTCHA-only authentication (3.3.8)'] },
  sr: { label: 'Screen readers', items: ['Icon-only buttons have accessible names', 'Status messages use live regions', 'Images have meaningful alt or are marked decorative', 'Tables use header cells and captions where needed'] },
  touch: { label: 'Touch targets', items: ['Targets at least 24×24px (2.5.8)', 'Primary touch targets 48×48px recommended', 'Dragging actions have a single-pointer alternative (2.5.7)'] },
  semantic: { label: 'Semantic structure', items: ['One h1 per page; headings nest logically', 'Landmarks: header, nav, main present', 'Lists use ul/ol; buttons are buttons, links are links', 'Language attribute set on html'] },
  motion: { label: 'Motion', items: ['prefers-reduced-motion respected', 'No flashing more than 3 times per second', 'Auto-moving content can be paused'] },
}

function AccessibilityPage() {
  const s = useStore()
  const [fg, setFg] = useState(s.theme.tokens['on-primary'])
  const [bg, setBg] = useState(s.theme.tokens.primary)
  const [list, setList] = useState('keyboard')
  const [filter, setFilter] = useState<'all' | 'issues' | 'unverified' | 'verified'>('all')
  const norm = (v: string) => (v.startsWith('#') ? v : '#' + v)
  const valid = isHex(fg) && isHex(bg)
  const g = valid ? grade(norm(fg), norm(bg)) : null
  const pairs = SEMANTIC_TOKENS.filter((t) => s.theme.tokens[t.on]).map((t) => ({ t, g: grade(s.theme.tokens[t.on], s.theme.tokens[t.key]) }))
  const comps = s.components.filter((c) => (filter === 'all' ? true : filter === 'issues' ? c.a11y.automated === 'issues' || c.a11y.manual === 'partial' : filter === 'unverified' ? c.a11y.manual === 'unverified' : c.a11y.manual === 'verified'))
  const cl = CHECKLISTS[list]
  const totalItems = Object.entries(CHECKLISTS).reduce((a, [, v]) => a + v.items.length, 0)
  const doneItems = Object.entries(CHECKLISTS).reduce((a, [k, v]) => a + v.items.filter((_, i) => s.checks[`a11y-${k}-${i}`]).length, 0)
  const ResultRow = ({ label, pass, need }: { label: string; pass: boolean; need: string }) => (
    <li className="flex items-center justify-between gap-2 py-2 text-sm">
      <span>
        {label} <span className="text-xs text-on-surface-variant">({need})</span>
      </span>
      <Badge tone={pass ? 'success' : 'error'}>
        {pass ? <CheckCircle2 size={12} aria-hidden /> : <XCircle size={12} aria-hidden />}
        {pass ? 'Pass' : 'Fail'}
      </Badge>
    </li>
  )
  return (
    <>
      <PageHeader title="Accessibility" description="WCAG 2.2 AA baseline. Automated checks, manual checks and unverified requirements are tracked separately. No component is claimed compliant without recorded evidence." meta={<SampleNote>Component review records are illustrative sample data.</SampleNote>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Automated: no failures" value={s.components.filter((c) => c.a11y.automated === 'pass').length} hint="components" tone="success" />
        <Kpi label="Automated: issues" value={s.components.filter((c) => c.a11y.automated === 'issues').length} hint="components" tone="error" />
        <Kpi label="Manually verified" value={s.components.filter((c) => c.a11y.manual === 'verified').length} hint="with evidence" tone="primary" />
        <Kpi label="Unverified" value={s.components.filter((c) => c.a11y.manual === 'unverified').length} hint="need manual review" tone="neutral" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Color contrast checker" description="Check any pair, or pick from the active theme">
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex flex-1 items-end gap-2">
              <input type="color" aria-label="Foreground picker" value={isHex(fg) ? norm(fg) : '#000000'} onChange={(e) => setFg(e.target.value.toUpperCase())} className="h-10 w-11 rounded-md border border-outline p-1" />
              <TextField className="flex-1" label="Foreground" value={fg} onChange={setFg} error={isHex(fg) ? undefined : 'Invalid hex'} />
            </div>
            <Button variant="text" icon={ArrowLeftRight} aria-label="Swap colors" onClick={() => (setFg(bg), setBg(fg))}>
              Swap
            </Button>
            <div className="flex flex-1 items-end gap-2">
              <input type="color" aria-label="Background picker" value={isHex(bg) ? norm(bg) : '#FFFFFF'} onChange={(e) => setBg(e.target.value.toUpperCase())} className="h-10 w-11 rounded-md border border-outline p-1" />
              <TextField className="flex-1" label="Background" value={bg} onChange={setBg} error={isHex(bg) ? undefined : 'Invalid hex'} />
            </div>
          </div>
          <SelectField
            className="mt-3"
            label="Load theme pair"
            value=""
            onChange={(k) => {
              const t = SEMANTIC_TOKENS.find((x) => x.key === k)
              if (t) (setFg(s.theme.tokens[t.on]), setBg(s.theme.tokens[t.key]))
            }}
            options={[{ value: '', label: 'Choose a token pair…' }, ...SEMANTIC_TOKENS.filter((t) => s.theme.tokens[t.on]).map((t) => ({ value: t.key, label: `${t.on} on ${t.key}` }))]}
          />
          {g && (
            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_200px]">
              <div className="flex flex-col justify-center rounded-md p-5" style={{ background: norm(bg), color: norm(fg) }}>
                <p className="text-2xl font-semibold">Large text 24px</p>
                <p className="text-sm">Body text at 14px should be easy to read for everyone.</p>
              </div>
              <div>
                <p className="text-4xl font-semibold tabular-nums">
                  {g.ratio.toFixed(2)}
                  <span className="text-lg text-on-surface-variant">:1</span>
                </p>
                <ul className="divide-y divide-outline-variant">
                  <ResultRow label="AA normal" need="4.5" pass={g.aaText} />
                  <ResultRow label="AA large" need="3" pass={g.aaLarge} />
                  <ResultRow label="AAA normal" need="7" pass={g.aaaText} />
                  <ResultRow label="UI / graphics" need="3" pass={g.ui} />
                </ul>
              </div>
            </div>
          )}
        </Panel>
        <Panel title="Theme token contrast" description={`Automated check · ${s.org.name} · ${s.product.name} · ${s.dark ? 'dark' : 'light'}`}>
          <ul className="divide-y divide-outline-variant">
            {pairs.map(({ t, g }) => (
              <li key={t.token} className="flex items-center gap-3 py-2">
                <span className="flex h-8 w-14 shrink-0 items-center justify-center rounded-sm text-xs font-semibold" style={{ background: s.theme.tokens[t.key], color: s.theme.tokens[t.on] }}>
                  Aa
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-xs">
                  {t.on} / {t.key}
                </span>
                <span className="font-mono text-xs tabular-nums">{g.ratio.toFixed(2)}</span>
                <Badge tone={g.aaText ? 'success' : g.aaLarge ? 'warning' : 'error'}>{g.aaText ? 'AA' : g.aaLarge ? 'Large only' : 'Fail'}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="mt-4" title="Manual review checklists" description={`${doneItems} of ${totalItems} checks recorded for ${s.product.name}. Saved in this browser.`} action={<Progress value={(doneItems / totalItems) * 100} label="Checklist progress" className="w-40" />}>
        <Tabs label="Checklist" value={list} onChange={setList} tabs={Object.entries(CHECKLISTS).map(([id, v]) => ({ id, label: v.label, count: v.items.filter((_, i) => s.checks[`a11y-${id}-${i}`]).length }))} />
        <ul className="mt-3 flex flex-col">
          {cl.items.map((it, i) => {
            const key = `a11y-${list}-${i}`
            return (
              <li key={key} className="flex items-center gap-3 border-b border-outline-variant py-3 last:border-0">
                <Checkbox checked={!!s.checks[key]} onChange={(v) => s.set('checks', (c) => ({ ...c, [key]: v }))} label={it} />
                <span className="flex-1" />
                <Badge tone="tertiary">Manual</Badge>
              </li>
            )
          })}
        </ul>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_380px]">
        <Panel
          title="Component accessibility status"
          bodyClass="px-0 pb-2"
          action={
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'issues', 'unverified', 'verified'] as const).map((f) => (
                <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
                  {f[0].toUpperCase() + f.slice(1)}
                </Chip>
              ))}
            </div>
          }
        >
          <div className="max-h-[420px] overflow-auto">
            <table className="w-full min-w-[560px]">
              <thead className="sticky top-0 z-10 bg-surface-lowest">
                <tr>
                  <th className={th}>Component</th>
                  <th className={th}>Automated</th>
                  <th className={th}>Manual</th>
                  <th className={th}>Evidence</th>
                </tr>
              </thead>
              <tbody>
                {comps.map((c) => (
                  <tr key={c.id} className="cursor-pointer hover:bg-surface-container" onClick={() => navigate(`components/${c.category}/${c.id}`)}>
                    <td className={cx(td, 'font-medium')}>{c.name}</td>
                    <td className={td}>
                      <A11yBadge v={c.a11y.automated} />
                    </td>
                    <td className={td}>
                      <A11yBadge v={c.a11y.manual} />
                    </td>
                    <td className={cx(td, 'text-xs text-on-surface-variant')}>{c.a11y.manual === 'verified' ? 'Audit record A-' + (c.id.length * 7) : c.a11y.manual === 'partial' ? 'Keyboard only' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title="Issue trend" description="Sample data">
            <LineChart {...A11Y_TREND} height={180} />
          </Panel>
          <Card className="p-4 text-sm">
            <p className="mb-2 font-semibold">How to read status</p>
            <ul className="flex flex-col gap-2 text-[13px] text-on-surface-variant">
              <li className="flex gap-2">
                <Badge tone="info">Automated</Badge> Tool-detectable rules only (~30–40% of WCAG).
              </li>
              <li className="flex gap-2">
                <Badge tone="tertiary">Manual</Badge> Requires human testing with keyboard and assistive tech.
              </li>
              <li className="flex gap-2">
                <Badge>
                  <CircleDashed size={12} aria-hidden /> Unverified
                </Badge>
                No evidence recorded. Treat as unknown, not as passing.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  )
}

const BPS = [
  { id: 'compact', label: 'Compact', icon: Smartphone, width: 375 },
  { id: 'medium', label: 'Medium', icon: Tablet, width: 700 },
  { id: 'expanded', label: 'Expanded', icon: Laptop, width: 960 },
  { id: 'large', label: 'Large', icon: Monitor, width: 1280 },
] as const

function respStatus(id: string, bp: number): 'Pass' | 'Issue' | 'Not tested' {
  const h = (id.length * 31 + bp * 17 + id.charCodeAt(0)) % 11
  if (h === 0) return 'Issue'
  if (h === 1 || h === 2) return 'Not tested'
  return 'Pass'
}

function ResponsiveAudit() {
  const s = useStore()
  const [cat, setCat] = useState('actions')
  const [comp, setComp] = useState('data-table')
  const [bp, setBp] = useState<(typeof BPS)[number]['id']>('compact')
  const list = s.components.filter((c) => c.category === cat)
  const w = BPS.find((b) => b.id === bp)!.width
  return (
    <>
      <PageHeader title="Responsive audit" description="Component behaviour across breakpoints. Use the simulator to inspect layout at each width." meta={<SampleNote />} />
      <Panel
        title="Viewport simulator"
        action={
          <div className="flex flex-wrap items-end gap-2">
            <SelectField label="Component" hideLabel size="sm" value={comp} onChange={setComp} options={s.components.map((c) => ({ value: c.id, label: c.name }))} className="w-48" />
            <Segmented label="Breakpoint" size="sm" value={bp} onChange={setBp} options={BPS.map((b) => ({ id: b.id, label: b.label, icon: b.icon }))} />
          </div>
        }
      >
        <div className="checker overflow-x-auto rounded-md border border-outline-variant p-4">
          <div className="mx-auto flex min-h-64 items-center justify-center overflow-hidden rounded-md border border-outline-variant bg-surface p-4 shadow-e1 transition-[width] duration-400" style={{ width: w, maxWidth: '100%' }}>
            <ComponentPreview id={comp} variant="" size="md" state="Default" />
          </div>
        </div>
        <p className="mt-2 text-xs text-on-surface-variant">Simulated container width {w}px. Media-query behaviour depends on the real viewport; resize your browser to verify.</p>
      </Panel>
      <Panel className="mt-4" title="Breakpoint matrix" bodyClass="px-0 pb-2" action={<SelectField label="Category" hideLabel size="sm" value={cat} onChange={setCat} options={CATEGORIES.map((c) => ({ value: c.id, label: c.name }))} className="w-48" />}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <th className={th}>Component</th>
                {BPS.map((b) => (
                  <th key={b.id} className={th}>
                    {b.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <td className={cx(td, 'font-medium')}>
                    <button type="button" className="hover:underline" onClick={() => setComp(c.id)}>
                      {c.name}
                    </button>
                  </td>
                  {BPS.map((b, i) => {
                    const st = respStatus(c.id, i)
                    return (
                      <td key={b.id} className={td}>
                        <Badge tone={st === 'Pass' ? 'success' : st === 'Issue' ? 'error' : 'neutral'}>{st}</Badge>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}

const QA_ISSUES = [
  { id: 'qa-1', title: 'Hard-coded #1A73E8 used for links', area: 'Color tokens', severity: 'High', screen: 'Invoices list' },
  { id: 'qa-2', title: 'Card padding 18px (not on 4px scale)', area: 'Spacing', severity: 'Medium', screen: 'Dashboard' },
  { id: 'qa-3', title: 'Detached Button instance with custom radius', area: 'Component usage', severity: 'High', screen: 'Settings' },
  { id: 'qa-4', title: 'Missing focus state on custom tab', area: 'States', severity: 'Critical', screen: 'Reports' },
  { id: 'qa-5', title: 'Title uses 19px font size', area: 'Typography', severity: 'Low', screen: 'Claim detail' },
  { id: 'qa-6', title: 'Error message lacks recovery guidance', area: 'Content', severity: 'Medium', screen: 'New claim form' },
]

const QA_CHECKS = ['Only semantic color tokens used', 'Spacing on 4px scale', 'Type styles from scale only', 'No detached component instances', 'All interactive states designed', 'Empty, loading and error states included', 'Content follows voice & tone guidelines', 'Responsive layouts for compact and expanded']

function DesignQA() {
  const s = useStore()
  const [audit, setAudit] = useState(false)
  const [sev, setSev] = useState('All')
  const open = QA_ISSUES.filter((i) => !s.checks['qa-res-' + s.product.id + i.id])
  const shown = QA_ISSUES.filter((i) => sev === 'All' || i.severity === sev)
  const done = QA_CHECKS.filter((_, i) => s.checks[`qa-${s.product.id}-${i}`]).length
  return (
    <>
      <PageHeader title="Design QA" description={`Pre-handoff review for ${s.product.name}. Checks and resolutions are saved per product.`} actions={<Button icon={ScanSearch} onClick={() => setAudit(true)}>Run design audit</Button>} meta={<SampleNote />} />
      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <Panel title="Handoff checklist" description={`${done} of ${QA_CHECKS.length} complete`}>
          <Progress value={(done / QA_CHECKS.length) * 100} label="QA progress" className="mb-3" />
          <ul className="flex flex-col gap-3">
            {QA_CHECKS.map((c, i) => {
              const k = `qa-${s.product.id}-${i}`
              return (
                <li key={k}>
                  <Checkbox checked={!!s.checks[k]} onChange={(v) => s.set('checks', (x) => ({ ...x, [k]: v }))} label={c} />
                </li>
              )
            })}
          </ul>
        </Panel>
        <Panel
          title="Findings"
          description={`${open.length} open · ${QA_ISSUES.length - open.length} resolved`}
          bodyClass="px-0 pb-2"
          action={<SelectField label="Severity" hideLabel size="sm" value={sev} onChange={setSev} options={['All', 'Critical', 'High', 'Medium', 'Low']} className="w-36" />}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr>
                  <th className={th}>Finding</th>
                  <th className={th}>Area</th>
                  <th className={th}>Severity</th>
                  <th className={th}>Status</th>
                  <th className={th}>
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((i) => {
                  const k = 'qa-res-' + s.product.id + i.id
                  const res = !!s.checks[k]
                  return (
                    <tr key={i.id} className={cx(res && 'opacity-60')}>
                      <td className={td}>
                        <p className={cx('font-medium', res && 'line-through')}>{i.title}</p>
                        <p className="text-xs text-on-surface-variant">{i.screen}</p>
                      </td>
                      <td className={td}>{i.area}</td>
                      <td className={td}>
                        <Badge tone={i.severity === 'Critical' ? 'error' : i.severity === 'High' ? 'warning' : i.severity === 'Medium' ? 'info' : 'neutral'}>{i.severity}</Badge>
                      </td>
                      <td className={td}>{res ? <Badge tone="success">Resolved</Badge> : <Badge>Open</Badge>}</td>
                      <td className={td}>
                        <Button variant="text" size="sm" onClick={() => (s.set('checks', (x) => ({ ...x, [k]: !res })), s.toast(res ? 'Finding reopened' : 'Finding resolved', 'success'))}>
                          {res ? 'Reopen' : 'Resolve'}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <RunAuditDialog open={audit} onClose={() => setAudit(false)} />
    </>
  )
}

function ComponentAudit() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [flag, setFlag] = useState<'all' | 'docs' | 'a11y' | 'adoption'>('all')
  const rows = useMemo(
    () =>
      s.components
        .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
        .filter((c) => (flag === 'docs' ? c.docs < 70 : flag === 'a11y' ? c.a11y.automated !== 'pass' || c.a11y.manual !== 'verified' : flag === 'adoption' ? c.usage <= 2 : true)),
    [s.components, q, flag],
  )
  const exportCsv = () => {
    const head = 'id,name,category,status,version,owner,products,docs,a11y_automated,a11y_manual'
    const body = rows.map((c) => [c.id, c.name, c.category, c.status, c.version, c.owner, c.usage, c.docs, c.a11y.automated, c.a11y.manual].join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([head + '\n' + body], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'gds-component-audit.csv'
    a.click()
    URL.revokeObjectURL(url)
    s.toast(`Exported ${rows.length} components`, 'success')
  }
  const missing = (c: (typeof rows)[number]) => {
    const m: string[] = []
    if (c.docs < 90) m.push('Usage examples')
    if (c.docs < 75) m.push('Do/don’t')
    if (c.docs < 60) m.push('Specs')
    if (c.a11y.manual !== 'verified') m.push('A11y evidence')
    return m
  }
  return (
    <>
      <PageHeader title="Component audit" description="Documentation completeness, accessibility evidence and adoption for every component." actions={<Button variant="outlined" icon={Download} onClick={exportCsv}>Export CSV</Button>} meta={<SampleNote />} />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <TextField className="w-full max-w-xs" label="Search" leading={Search} value={q} onChange={setQ} />
        <div className="flex flex-wrap gap-2">
          {([['all', 'All'], ['docs', 'Docs < 70%'], ['a11y', 'A11y gaps'], ['adoption', 'Low adoption']] as const).map(([k, l]) => (
            <Chip key={k} selected={flag === k} onClick={() => setFlag(k)}>
              {l}
            </Chip>
          ))}
        </div>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr>
              <th className={th}>Component</th>
              <th className={th}>Status</th>
              <th className={th}>Docs</th>
              <th className={th}>Missing</th>
              <th className={th}>A11y</th>
              <th className={th}>Adoption</th>
              <th className={th}>Owner</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-surface-container">
                <td className={td}>
                  <a href={`#/components/${c.category}/${c.id}`} className="font-medium hover:underline">
                    {c.name}
                  </a>
                </td>
                <td className={td}>
                  <Badge tone={c.status === 'Approved' ? 'success' : c.status === 'Deprecated' ? 'warning' : c.status === 'In Review' ? 'info' : 'neutral'}>{c.status}</Badge>
                </td>
                <td className={td}>
                  <div className="flex w-32 items-center gap-2">
                    <Progress value={c.docs} tone={c.docs < 70 ? 'warning' : 'primary'} label={`${c.name} docs`} />
                    <span className="text-xs tabular-nums">{c.docs}%</span>
                  </div>
                </td>
                <td className={cx(td, 'text-xs text-on-surface-variant')}>{missing(c).join(', ') || '—'}</td>
                <td className={td}>
                  <A11yBadge v={c.a11y.automated === 'issues' ? 'issues' : c.a11y.manual} />
                </td>
                <td className={td}>{c.usage} / 8</td>
                <td className={td}>{c.owner}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}
