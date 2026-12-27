import { useState } from 'react'
import { ChevronDown, Download, Copy, Tag, Plus, RefreshCw, Trash2, Search } from 'lucide-react'
import { useStore, useCopy } from '../lib/store'
import { RELEASES, type Release, type ReleaseKind } from '../data/governance'
import { Badge, Button, Card, Chip, PageHeader, Panel, SelectField, TextField, cx, type Tone } from '../ui/gds'

const KIND_TONE: Record<ReleaseKind, Tone> = { major: 'error', minor: 'primary', patch: 'neutral' }
const STATUS_TONE: Record<Release['status'], Tone> = { Released: 'success', 'In progress': 'info', Planned: 'neutral' }

function notes(r: Release) {
  return [`# GDS v${r.version} — ${r.title}`, `Released: ${r.date} (${r.status})`, `Owner: ${r.owner}`, '', r.summary, '', '## New components', ...r.newComponents.map((x) => `- ${x}`), '', '## Updated', ...r.updated.map((x) => `- ${x}`), '', '## Deprecated', ...r.deprecated.map((x) => `- ${x}`), '', '## Migration', ...r.migration.map((x) => `- ${x}`)].join('\n')
}

function ReleaseCard({ r, defaultOpen }: { r: Release; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const copy = useCopy()
  const s = useStore()
  const download = () => {
    const url = URL.createObjectURL(new Blob([notes(r)], { type: 'text/markdown' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `gds-v${r.version}-release-notes.md`
    a.click()
    URL.revokeObjectURL(url)
    s.toast(`Downloaded v${r.version} notes`, 'success')
  }
  const Group = ({ title, items, tone }: { title: string; items: string[]; tone: Tone }) => (
    <div>
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
        {title} <Badge tone={tone}>{items.length}</Badge>
      </p>
      {items.length ? <ul className="list-disc space-y-1 pl-5 text-[13px] text-on-surface-variant">{items.map((i) => <li key={i}>{i}</li>)}</ul> : <p className="text-[13px] text-on-surface-variant">None</p>}
    </div>
  )
  return (
    <Card>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="sl flex w-full flex-wrap items-center gap-3 rounded-lg p-4 text-left">
        <span className="font-mono text-lg font-semibold">v{r.version}</span>
        <Badge tone={KIND_TONE[r.kind]}>{r.kind}</Badge>
        <Badge tone={STATUS_TONE[r.status]} dot>
          {r.status}
        </Badge>
        <span className="min-w-0 flex-1 truncate font-medium">{r.title}</span>
        <span className="text-xs text-on-surface-variant">
          {r.date} · {r.owner}
        </span>
        <ChevronDown size={18} className={cx('transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div className="animate-fade-up border-t border-outline-variant p-4">
          <p className="mb-4 text-sm">{r.summary}</p>
          <div className="grid gap-5 md:grid-cols-3">
            <Group title="New components" items={r.newComponents} tone="success" />
            <Group title="Updated" items={r.updated} tone="info" />
            <Group title="Deprecated" items={r.deprecated} tone="warning" />
          </div>
          <div className="mt-5 rounded-md bg-surface-container p-4">
            <p className="mb-2 text-sm font-semibold">Migration instructions</p>
            <ol className="list-decimal space-y-1 pl-5 text-[13px]">{r.migration.map((m) => <li key={m}>{m}</li>)}</ol>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outlined" size="sm" icon={Copy} onClick={() => copy(notes(r), `v${r.version} release notes`)}>
              Copy notes
            </Button>
            <Button variant="text" size="sm" icon={Download} onClick={download}>
              Download .md
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}

export function ReleasesPage() {
  const [kinds, setKinds] = useState<ReleaseKind[]>([])
  const [status, setStatus] = useState('Any status')
  const list = RELEASES.filter((r) => (!kinds.length || kinds.includes(r.kind)) && (status === 'Any status' || r.status === status))
  return (
    <>
      <PageHeader title="Releases" description="Semantic versioning for every package. Current stable: v1.0.0." meta={<Badge tone="success">v1.0.0 stable</Badge>} />
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        {[
          ['Major', 'X.0.0', 'Breaking changes. Requires migration.', 'error'],
          ['Minor', '1.X.0', 'Backward-compatible features and components.', 'primary'],
          ['Patch', '1.1.X', 'Bug fixes and refinements.', 'neutral'],
        ].map(([t, v, d, tone]) => (
          <Card key={t} className="flex items-start gap-3 p-4">
            <Badge tone={tone as Tone}>{t}</Badge>
            <div>
              <p className="font-mono text-sm font-semibold">{v}</p>
              <p className="text-[13px] text-on-surface-variant">{d}</p>
            </div>
          </Card>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="flex gap-2" role="group" aria-label="Filter by type">
          {(['major', 'minor', 'patch'] as ReleaseKind[]).map((k) => (
            <Chip key={k} selected={kinds.includes(k)} onClick={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])}>
              {k[0].toUpperCase() + k.slice(1)}
            </Chip>
          ))}
        </div>
        <SelectField label="Status" hideLabel value={status} onChange={setStatus} options={['Any status', 'Released', 'In progress', 'Planned']} className="w-44" size="sm" />
      </div>
      <div className="flex flex-col gap-3">
        {list.map((r) => (
          <ReleaseCard key={r.version} r={r} defaultOpen={r.version === '1.0.0'} />
        ))}
        {!list.length && <Card className="p-8 text-center text-sm text-on-surface-variant">No releases match these filters.</Card>}
      </div>
    </>
  )
}

const CHANGE_ICON = { added: Plus, updated: RefreshCw, removed: Trash2 }

export function VersionsPage() {
  const versions = [...RELEASES].reverse()
  const [from, setFrom] = useState('0.9.0')
  const [to, setTo] = useState('2.0.0')
  const [q, setQ] = useState('')
  const vi = (v: string) => versions.findIndex((r) => r.version === v)
  const range = versions.slice(Math.min(vi(from), vi(to)), Math.max(vi(from), vi(to)) + 1)
  const changes = range.flatMap((r) => [
    ...r.newComponents.map((c) => ({ v: r.version, kind: 'added' as const, text: c, date: r.date, status: r.status })),
    ...r.updated.map((c) => ({ v: r.version, kind: 'updated' as const, text: c, date: r.date, status: r.status })),
    ...r.deprecated.map((c) => ({ v: r.version, kind: 'removed' as const, text: c, date: r.date, status: r.status })),
  ]).filter((c) => !q || c.text.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <PageHeader title="Version history" description="Filter the change log by version range or search for a component." />
      <Card className="mb-4 flex flex-wrap items-end gap-3 p-4">
        <SelectField label="From version" value={from} onChange={setFrom} options={versions.map((r) => r.version)} className="w-36" />
        <SelectField label="To version" value={to} onChange={setTo} options={versions.map((r) => r.version)} className="w-36" />
        <TextField className="w-full max-w-xs" label="Search changes" leading={Search} value={q} onChange={setQ} placeholder="e.g. Toast" />
        <span className="text-sm text-on-surface-variant" aria-live="polite">
          {changes.length} changes across {range.length} versions
        </span>
      </Card>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Panel title="Timeline">
          <ol>
            {versions.map((r, i) => {
              const inRange = range.includes(r)
              return (
                <li key={r.version} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < versions.length - 1 && <span className="absolute top-6 left-[11px] h-[calc(100%-16px)] w-0.5 bg-outline-variant" aria-hidden />}
                  <span className={cx('z-[1] mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full', inRange ? 'bg-primary text-on-primary' : 'border-2 border-outline-variant bg-surface-lowest text-on-surface-variant')}>
                    <Tag size={12} aria-hidden />
                  </span>
                  <div>
                    <p className={cx('font-mono text-sm font-semibold', !inRange && 'text-on-surface-variant')}>v{r.version}</p>
                    <p className="text-xs text-on-surface-variant">
                      {r.date} · {r.status}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Panel>
        <Panel title="Change log" bodyClass="px-0 pb-2">
          <ul className="divide-y divide-outline-variant">
            {changes.map((c, i) => {
              const I = CHANGE_ICON[c.kind]
              return (
                <li key={i} className="flex items-center gap-3 px-5 py-3">
                  <span className={cx('flex size-7 shrink-0 items-center justify-center rounded-full', c.kind === 'added' ? 'bg-success-container text-on-success-container' : c.kind === 'updated' ? 'bg-info-container text-on-info-container' : 'bg-warning-container text-on-warning-container')}>
                    <I size={14} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">{c.text}</span>
                  <Badge>{c.kind === 'removed' ? 'deprecated' : c.kind}</Badge>
                  <span className="w-16 text-right font-mono text-xs text-on-surface-variant">v{c.v}</span>
                </li>
              )
            })}
            {!changes.length && <li className="px-5 py-8 text-center text-sm text-on-surface-variant">No changes match.</li>}
          </ul>
        </Panel>
      </div>
    </>
  )
}
