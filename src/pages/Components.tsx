import { useMemo, useState } from 'react'
import { Search, LayoutGrid, List, Copy, GitPullRequest, CheckCircle2, XCircle, ThumbsUp, ThumbsDown, AlertCircle, CircleDashed, ArrowRight, Moon, Sun, Boxes } from 'lucide-react'
import { useStore, useCopy } from '../lib/store'
import { navigate } from '../lib/router'
import { CATEGORIES, categoryName, type Lifecycle } from '../data/components'
import { getDocs } from '../data/componentDocs'
import { Badge, Button, Card, Chip, DefinitionList, EmptyState, PageHeader, Panel, Segmented, SelectField, StatusBadge, Tabs, TextField, td, th, cx, LIFECYCLE_TONE, type Size } from '../ui/gds'
import { ComponentPreview, ComponentThumb, PREVIEW_CONFIG } from '../ui/previews'
import { NewContributionDialog } from './dialogs'
import { resolveTheme, themeToCssVars } from '../lib/theme'

const STATUSES: Lifecycle[] = ['Approved', 'In Review', 'Draft', 'Deprecated', 'Archived']

export function ComponentCategoryPage({ category }: { category: string }) {
  const s = useStore()
  const cat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0]
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const [statuses, setStatuses] = useState<Lifecycle[]>([])
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [sort, setSort] = useState<'name' | 'usage' | 'status'>('name')
  const list = useMemo(() => {
    const r = s.components
      .filter((c) => (all && q ? true : c.category === cat.id))
      .filter((c) => !q || (c.name + c.description).toLowerCase().includes(q.toLowerCase()))
      .filter((c) => !statuses.length || statuses.includes(c.status))
    return r.sort((a, b) => (sort === 'usage' ? b.usage - a.usage : sort === 'status' ? STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) : a.name.localeCompare(b.name)))
  }, [s.components, cat.id, q, statuses, sort, all])
  const counts = (st: Lifecycle) => s.components.filter((c) => c.category === cat.id && c.status === st).length
  return (
    <>
      <PageHeader title={cat.name} description={cat.description} meta={<Badge tone="primary">{s.components.filter((c) => c.category === cat.id).length} components</Badge>} />
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <TextField className="w-full max-w-sm" label="Search components" value={q} onChange={setQ} leading={Search} placeholder="Name or description" />
          <label className="flex h-10 items-center gap-2 text-sm text-on-surface-variant">
            <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="size-4 accent-[var(--c-primary)]" />
            Search all categories
          </label>
          <span className="flex-1" />
          <SelectField label="Sort by" value={sort} onChange={setSort} options={[{ value: 'name', label: 'Name' }, { value: 'usage', label: 'Most used' }, { value: 'status', label: 'Status' }]} className="w-40" />
          <Segmented label="View" value={view} onChange={setView} options={[{ id: 'grid', label: 'Grid', icon: LayoutGrid }, { id: 'list', label: 'List', icon: List }]} />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {STATUSES.filter((x) => x !== 'Archived').map((st) => (
            <Chip key={st} selected={statuses.includes(st)} onClick={() => setStatuses(statuses.includes(st) ? statuses.filter((x) => x !== st) : [...statuses, st])}>
              {st} ({counts(st)})
            </Chip>
          ))}
          {statuses.length > 0 && (
            <Button variant="text" size="sm" onClick={() => setStatuses([])}>
              Clear filters
            </Button>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {list.length} components shown
      </p>
      {list.length === 0 ? (
        <Card>
          <EmptyState icon={Boxes} title="No components match" body="Try a different search term or clear status filters." action={<Button variant="outlined" onClick={() => (setQ(''), setStatuses([]))}>Reset</Button>} />
        </Card>
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {list.map((c) => (
            <a key={c.id} href={`#/components/${c.category}/${c.id}`} className="group flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest transition-shadow hover:shadow-e2">
              <div className="relative h-40 overflow-hidden border-b border-outline-variant bg-surface-container-low">
                <ComponentThumb id={c.id} />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold group-hover:text-primary">{c.name}</h3>
                  <StatusBadge status={c.status} />
                </div>
                <p className="line-clamp-2 text-[13px] text-on-surface-variant">{c.description}</p>
                <div className="mt-auto flex items-center gap-3 pt-1 text-xs text-on-surface-variant">
                  <span className="font-mono">v{c.version}</span>
                  <span>·</span>
                  <span>{c.usage} of 8 products</span>
                  {all && q && (
                    <>
                      <span>·</span>
                      <span>{categoryName(c.category)}</span>
                    </>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr>
                <th className={th}>Component</th>
                <th className={th}>Status</th>
                <th className={th}>Version</th>
                <th className={th}>Owner</th>
                <th className={th}>Products</th>
                <th className={th}>Docs</th>
                <th className={th}>A11y (automated)</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="cursor-pointer hover:bg-surface-container" onClick={() => navigate(`components/${c.category}/${c.id}`)}>
                  <td className={td}>
                    <a href={`#/components/${c.category}/${c.id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
                      {c.name}
                    </a>
                    <p className="text-xs text-on-surface-variant">{c.description}</p>
                  </td>
                  <td className={td}>
                    <StatusBadge status={c.status} />
                  </td>
                  <td className={cx(td, 'font-mono text-xs')}>{c.version}</td>
                  <td className={td}>{c.owner}</td>
                  <td className={td}>{c.usage} / 8</td>
                  <td className={td}>{c.docs}%</td>
                  <td className={td}>
                    <A11yBadge v={c.a11y.automated} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  )
}

export function A11yBadge({ v }: { v: 'pass' | 'issues' | 'not-run' | 'verified' | 'partial' | 'unverified' }) {
  const m = {
    pass: ['success', 'No automated failures'],
    issues: ['error', 'Issues found'],
    'not-run': ['neutral', 'Not run'],
    verified: ['success', 'Manually verified'],
    partial: ['warning', 'Partially verified'],
    unverified: ['neutral', 'Unverified'],
  } as const
  return <Badge tone={m[v][0]}>{m[v][1]}</Badge>
}

function Section({ n, title, children, desc }: { n: number; title: string; children: React.ReactNode; desc?: string }) {
  return (
    <section className="scroll-mt-4" aria-labelledby={`sec-${n}`}>
      <h2 id={`sec-${n}`} className="mb-1 flex items-baseline gap-2 text-lg font-semibold">
        <span className="font-mono text-xs text-on-surface-variant">{String(n).padStart(2, '0')}</span>
        {title}
      </h2>
      {desc && <p className="mb-3 text-sm text-on-surface-variant">{desc}</p>}
      <div className={desc ? '' : 'mt-3'}>{children}</div>
    </section>
  )
}

function PreviewBox({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-36 items-center justify-center overflow-hidden rounded-md border border-outline-variant bg-surface-container-low p-5">{children}</div>
      {label && <p className="text-center text-xs font-medium text-on-surface-variant">{label}</p>}
    </div>
  )
}

type DetailTab = 'overview' | 'usage' | 'a11y' | 'specs' | 'history'

export function ComponentDetailPage({ id }: { id: string }) {
  const s = useStore()
  const copy = useCopy()
  const c = s.components.find((x) => x.id === id)
  const [tab, setTab] = useState<DetailTab>('overview')
  const cfg = PREVIEW_CONFIG[id] ?? {}
  const [variant, setVariant] = useState(cfg.variants?.[0] ?? '')
  const [size, setSize] = useState<Size>('md')
  const [state, setState] = useState(cfg.states?.[0] ?? 'Default')
  const [canvasDark, setCanvasDark] = useState<boolean | null>(null)
  const [req, setReq] = useState(false)
  const darkTheme = useMemo(() => themeToCssVars(resolveTheme(s.org, s.product, !s.dark)), [s.org, s.product, s.dark])
  if (!c) return <EmptyState icon={Boxes} title="Component not found" body="It may have been archived." />
  const docs = getDocs(c)
  const canvasStyle = canvasDark !== null && canvasDark !== s.dark ? (darkTheme as React.CSSProperties) : undefined
  const setStatus = (st: Lifecycle) => {
    s.set('statusOverrides', (o) => ({ ...o, [c.id]: st }))
    s.logActivity({ kind: st === 'Deprecated' ? 'deprecated' : st === 'Approved' ? 'approved' : 'submission', text: `set ${c.name} to ${st}`, actor: 'Alex Morgan' })
    s.toast(`${c.name} is now ${st}`, 'success')
  }
  return (
    <>
      <PageHeader
        title={c.name}
        description={c.description}
        meta={
          <>
            <StatusBadge status={c.status} />
            <Badge>v{c.version}</Badge>
            <Badge>{categoryName(c.category)}</Badge>
            <span className="text-xs text-on-surface-variant">Owner: {c.owner}</span>
          </>
        }
        actions={
          <>
            <Button variant="outlined" icon={Copy} onClick={() => copy(`import { ${c.name.replace(/\s/g, '')} } from '@gds/core'`, 'import statement')}>
              Copy import
            </Button>
            <Button icon={GitPullRequest} onClick={() => setReq(true)}>
              Request change
            </Button>
          </>
        }
      />
      {c.status === 'Deprecated' && (
        <div className="mb-4 flex items-center gap-3 rounded-md bg-warning-container p-4 text-sm text-on-warning-container" role="status">
          <AlertCircle size={18} aria-hidden /> This component is deprecated. Use {c.related.map((r) => s.components.find((x) => x.id === r)?.name).join(', ')} instead.
        </div>
      )}
      <Tabs
        label="Component documentation"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Overview & preview' },
          { id: 'usage', label: 'Usage' },
          { id: 'a11y', label: 'Accessibility' },
          { id: 'specs', label: 'Specs & code' },
          { id: 'history', label: 'Lifecycle & history' },
        ]}
      />
      <div className="mt-6 flex flex-col gap-10" role="tabpanel">
        {tab === 'overview' && (
          <>
            <Section n={1} title="Component overview">
              <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <p className="text-[15px] leading-6 text-on-surface-variant">
                  {c.description} {c.name} is part of the global {categoryName(c.category)} set. Its structure is locked globally; visual tokens resolve from the active organisation and product theme, so it renders consistently across all {s.orgs.filter((o) => !o.baseline).length} organisations and the Material 3 baseline.
                </p>
                <Card className="p-4">
                  <DefinitionList
                    items={[
                      ['Status', <StatusBadge key="s" status={c.status} />],
                      ['Version', <span key="v" className="font-mono text-xs">{c.version}</span>],
                      ['Used by', `${c.usage} of 8 products`],
                      ['Docs', `${c.docs}% complete`],
                      ['A11y', <A11yBadge key="a" v={c.a11y.manual} />],
                    ]}
                  />
                </Card>
              </div>
            </Section>
            <Section n={2} title="Live preview" desc={`Rendering with ${s.org.name} · ${s.product.name}. Interact with the component directly.`}>
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-end gap-3 border-b border-outline-variant bg-surface-low p-3">
                  {cfg.variants && <SelectField label="Variant" value={variant} onChange={setVariant} options={cfg.variants} size="sm" className="w-44" />}
                  {cfg.sizes && <Segmented label="Size" size="sm" value={size} onChange={setSize} options={[{ id: 'sm', label: 'Small' }, { id: 'md', label: 'Medium' }, { id: 'lg', label: 'Large' }]} />}
                  {cfg.states && <SelectField label="State" value={state} onChange={setState} options={cfg.states} size="sm" className="w-40" />}
                  <span className="flex-1" />
                  <Button variant="text" size="sm" icon={(canvasDark ?? s.dark) ? Sun : Moon} onClick={() => setCanvasDark(!(canvasDark ?? s.dark))}>
                    {(canvasDark ?? s.dark) ? 'Light canvas' : 'Dark canvas'}
                  </Button>
                </div>
                <div style={canvasStyle} className="checker flex min-h-[280px] items-center justify-center bg-surface p-8 text-on-surface">
                  <ComponentPreview id={c.id} variant={variant} size={size} state={state} />
                </div>
              </Card>
            </Section>
            <Section n={3} title="Anatomy" desc="Structural parts. Anatomy is defined globally and cannot be altered at product level.">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex min-h-48 items-center justify-center rounded-md border-2 border-dashed border-tertiary/50 bg-surface-container-low p-6">
                  <ComponentPreview id={c.id} variant={cfg.variants?.[0] ?? ''} size="lg" state="Default" />
                </div>
                <ol className="flex flex-col gap-3">
                  {docs.anatomy.map((a, i) => (
                    <li key={a.label} className="flex gap-3">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-tertiary text-xs font-semibold text-[var(--c-on-tertiary)]">{i + 1}</span>
                      <div>
                        <p className="text-sm font-semibold">{a.label}</p>
                        <p className="text-[13px] text-on-surface-variant">{a.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </Section>
            <Section n={4} title="Variants">
              {cfg.variants ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {cfg.variants.map((v) => (
                    <PreviewBox key={v} label={v}>
                      <ComponentPreview id={c.id} variant={v} size="md" state="Default" />
                    </PreviewBox>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-on-surface-variant">{c.name} has a single global variant. Visual differences come from theme tokens only.</p>
              )}
            </Section>
            <Section n={5} title="Sizes">
              {cfg.sizes ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  {(['sm', 'md', 'lg'] as Size[]).map((sz) => (
                    <PreviewBox key={sz} label={{ sm: 'Small', md: 'Medium', lg: 'Large' }[sz]}>
                      <ComponentPreview id={c.id} variant={cfg.variants?.[0] ?? ''} size={sz} state="Default" />
                    </PreviewBox>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-on-surface-variant">Size adapts to its container and density setting ({s.theme.density}). No discrete size scale.</p>
              )}
            </Section>
            <Section n={6} title="States">
              {cfg.states ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {cfg.states.map((st) => (
                    <PreviewBox key={st} label={st}>
                      <ComponentPreview id={c.id} variant={cfg.variants?.[0] ?? ''} size="md" state={st} />
                    </PreviewBox>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-on-surface-variant">States (hover, focus, pressed, disabled) are inherited from the global state-layer system. Interact with the live preview to see them.</p>
              )}
            </Section>
          </>
        )}

        {tab === 'usage' && (
          <>
            <Section n={11} title="Usage guidelines">
              <div className="grid gap-4 md:grid-cols-2">
                <Panel title="When to use">
                  <ul className="list-disc space-y-1.5 pl-5 text-sm">{docs.usage.when.map((u) => <li key={u}>{u}</li>)}</ul>
                </Panel>
                <Panel title="When not to use">
                  <ul className="list-disc space-y-1.5 pl-5 text-sm">{docs.usage.avoid.map((u) => <li key={u}>{u}</li>)}</ul>
                </Panel>
              </div>
            </Section>
            <Section n={12} title="Do and don’t">
              <div className="flex flex-col gap-4">
                {docs.dos.map((d) => (
                  <div key={d.do} className="grid gap-4 md:grid-cols-2">
                    <Card className="overflow-hidden border-t-4 border-t-success">
                      <div className="p-4">
                        <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-success">
                          <ThumbsUp size={16} aria-hidden /> Do
                        </p>
                        <p className="text-sm">{d.do}</p>
                      </div>
                    </Card>
                    <Card className="overflow-hidden border-t-4 border-t-error">
                      <div className="p-4">
                        <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-error">
                          <ThumbsDown size={16} aria-hidden /> Don’t
                        </p>
                        <p className="text-sm">{d.dont}</p>
                      </div>
                    </Card>
                  </div>
                ))}
                {c.id === 'button' && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-end gap-2 rounded-md bg-surface-container-low p-6">
                      <Button variant="text">Cancel</Button>
                      <Button>Save changes</Button>
                    </div>
                    <div className="flex items-center justify-end gap-2 rounded-md bg-surface-container-low p-6">
                      <Button>Cancel</Button>
                      <Button>Save changes</Button>
                    </div>
                  </div>
                )}
              </div>
            </Section>
            <Section n={8} title="Interaction behaviour">
              <ul className="list-disc space-y-1.5 pl-5 text-sm">{docs.interaction.map((u) => <li key={u}>{u}</li>)}</ul>
            </Section>
            <Section n={9} title="Responsive behaviour">
              <ul className="list-disc space-y-1.5 pl-5 text-sm">{docs.responsive.map((u) => <li key={u}>{u}</li>)}</ul>
            </Section>
            <Section n={13} title="Related components">
              <div className="flex flex-wrap gap-2">
                {c.related.length === 0 && <p className="text-sm text-on-surface-variant">No related components.</p>}
                {c.related.map((r) => {
                  const rc = s.components.find((x) => x.id === r)
                  if (!rc) return null
                  return (
                    <a key={r} href={`#/components/${rc.category}/${rc.id}`} className="sl inline-flex h-10 items-center gap-2 rounded-md border border-outline-variant px-3 text-sm font-medium">
                      {rc.name}
                      <StatusBadge status={rc.status} />
                      <ArrowRight size={14} aria-hidden />
                    </a>
                  )
                })}
              </div>
            </Section>
          </>
        )}

        {tab === 'a11y' && (
          <Section n={10} title="Accessibility requirements" desc="Baseline WCAG 2.2 AA. Automated results cover only a subset of criteria; manual verification is required before claiming conformance.">
            <div className="mb-3 flex flex-wrap gap-2 text-xs">
              <Badge tone="success">
                <CheckCircle2 size={12} aria-hidden /> Pass (evidence recorded)
              </Badge>
              <Badge tone="error">
                <XCircle size={12} aria-hidden /> Issue
              </Badge>
              <Badge>
                <CircleDashed size={12} aria-hidden /> Unverified
              </Badge>
            </div>
            <Card className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr>
                    <th className={th}>Criterion</th>
                    <th className={th}>Requirement</th>
                    <th className={th}>Check type</th>
                    <th className={th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.a11y.map((r) => (
                    <tr key={r.criterion}>
                      <td className={cx(td, 'font-medium whitespace-nowrap')}>{r.criterion}</td>
                      <td className={cx(td, 'text-on-surface-variant')}>{r.requirement}</td>
                      <td className={td}>
                        <Badge tone={r.check === 'Automated' ? 'info' : 'tertiary'}>{r.check}</Badge>
                      </td>
                      <td className={td}>
                        <Badge tone={r.status === 'Pass' ? 'success' : r.status === 'Issue' ? 'error' : 'neutral'}>{r.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <p className="mt-3 text-xs text-on-surface-variant">Status reflects sample review records in this workspace. It is not a certification of WCAG compliance.</p>
          </Section>
        )}

        {tab === 'specs' && (
          <>
            <Section n={14} title="Design specifications">
              <Card className="overflow-x-auto">
                <table className="w-full min-w-[560px]">
                  <thead>
                    <tr>
                      <th className={th}>Property</th>
                      <th className={th}>Token</th>
                      <th className={th}>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.specs.map((r) => (
                      <tr key={r.property}>
                        <td className={td}>{r.property}</td>
                        <td className={td}>
                          <button type="button" onClick={() => copy(r.token)} className="rounded-xs font-mono text-xs text-primary hover:underline">
                            {r.token}
                          </button>
                        </td>
                        <td className={cx(td, 'font-mono text-xs')}>{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </Section>
            <Section n={7} title="Component properties">
              <Card className="overflow-x-auto">
                <table className="w-full min-w-[720px]">
                  <thead>
                    <tr>
                      <th className={th}>Prop</th>
                      <th className={th}>Type</th>
                      <th className={th}>Default</th>
                      <th className={th}>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.props.map((p) => (
                      <tr key={p.name}>
                        <td className={cx(td, 'font-mono text-xs font-medium')}>{p.name}</td>
                        <td className={cx(td, 'font-mono text-xs text-tertiary')}>{p.type}</td>
                        <td className={cx(td, 'font-mono text-xs')}>{p.default}</td>
                        <td className={cx(td, 'text-on-surface-variant')}>{p.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </Section>
            <Section n={15} title="Engineering notes">
              <div className="relative overflow-hidden rounded-lg bg-inverse-surface">
                <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-5 text-inverse-on-surface">
                  <code>{docs.engineering.code}</code>
                </pre>
                <button type="button" onClick={() => copy(docs.engineering.code, 'code snippet')} aria-label="Copy code" className="sl absolute top-2 right-2 rounded-md p-2 text-inverse-on-surface">
                  <Copy size={16} aria-hidden />
                </button>
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">{docs.engineering.notes.map((n) => <li key={n}>{n}</li>)}</ul>
              <p className="mt-2 text-xs text-on-surface-variant">Package and import paths are illustrative; this workspace is not linked to a code repository.</p>
            </Section>
          </>
        )}

        {tab === 'history' && (
          <>
            <Section n={16} title="Lifecycle status" desc="Maintainers can move a component through the lifecycle. Changes are saved locally and logged.">
              <ol className="mb-4 flex flex-wrap items-center gap-2">
                {(['Draft', 'In Review', 'Approved', 'Deprecated', 'Archived'] as Lifecycle[]).map((st, i, arr) => (
                  <li key={st} className="flex items-center gap-2">
                    <Badge tone={st === c.status ? LIFECYCLE_TONE[st] : 'neutral'} className={cx(st === c.status && 'ring-2 ring-current')}>
                      {st}
                    </Badge>
                    {i < arr.length - 1 && <ArrowRight size={14} className="text-on-surface-variant" aria-hidden />}
                  </li>
                ))}
              </ol>
              <SelectField label="Change status" value={c.status} onChange={setStatus} options={STATUSES} className="max-w-xs" />
            </Section>
            <Section n={17} title="Version history">
              <Card className="overflow-x-auto">
                <table className="w-full min-w-[520px]">
                  <thead>
                    <tr>
                      <th className={th}>Version</th>
                      <th className={th}>Date</th>
                      <th className={th}>Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.history.map((h) => (
                      <tr key={h.version + h.date}>
                        <td className={cx(td, 'font-mono text-xs')}>{h.version}</td>
                        <td className={td}>{h.date}</td>
                        <td className={cx(td, 'text-on-surface-variant')}>{h.change}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </Section>
          </>
        )}
      </div>
      <NewContributionDialog open={req} onClose={() => setReq(false)} presetType="Component modification" />
    </>
  )
}
