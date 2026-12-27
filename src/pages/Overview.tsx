import { useState } from 'react'
import { Boxes, CheckCircle2, Clock, Archive, Hash, Building2, Palette, Tag, Plus, GitPullRequest, ScanSearch, PackagePlus, FileWarning, Accessibility, ArrowRight, Upload, Coins, ShieldCheck, XCircle, Rocket } from 'lucide-react'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { DASHBOARD_METRICS as M } from '../data/components'
import { adoptionSeries, HEALTH, LEAST_ADOPTED, MOST_REUSED, type Range } from '../data/analytics'
import { Avatar, Badge, Button, Card, Kpi, PageHeader, Panel, Progress, SampleNote, Segmented, cx } from '../ui/gds'
import { HBarList, LineChart } from '../ui/charts'
import { AddTokenDialog, NewContributionDialog, RunAuditDialog } from './dialogs'

const ACT_ICON = { submission: Upload, token: Coins, approved: ShieldCheck, deprecated: XCircle, release: Rocket }

export default function OverviewPage() {
  const s = useStore()
  const [range, setRange] = useState<Range>('12m')
  const [dialog, setDialog] = useState<null | 'component' | 'token' | 'contribution' | 'audit'>(null)
  const adoption = adoptionSeries(range)
  const open = s.contributions.filter((c) => c.decision === 'Open')
  const awaiting = open.filter((c) => c.stage === 'Approval')
  const a11yIssues = s.components.filter((c) => c.a11y.automated === 'issues')
  const missingDocs = s.components.filter((c) => c.docs < 60)

  const quick = [
    { label: 'Create component', icon: PackagePlus, run: () => setDialog('component') },
    { label: 'Add design token', icon: Hash, run: () => setDialog('token') },
    { label: 'Create product theme', icon: Palette, run: () => (sessionStorage.setItem('gds-intent', 'new-product'), navigate('themes/product')) },
    { label: 'Submit contribution', icon: GitPullRequest, run: () => setDialog('contribution') },
    { label: 'Run design audit', icon: ScanSearch, run: () => setDialog('audit') },
  ]

  return (
    <>
      <PageHeader
        eyebrow={`${s.workspace} · ${s.org.name}`}
        title="Design system overview"
        description="One foundation. Multiple brands. Consistent experiences."
        meta={<SampleNote>Metrics are illustrative sample data, not real adoption results.</SampleNote>}
        actions={
          <>
            <Segmented label="Date range" size="sm" value={range} onChange={setRange} options={[{ id: '30d', label: '30 days' }, { id: '90d', label: '90 days' }, { id: '12m', label: '12 months' }]} />
            <Button icon={Plus} onClick={() => setDialog('contribution')}>
              New request
            </Button>
          </>
        }
      />

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        <Kpi label="Total components" value={M.total} icon={Boxes} />
        <Kpi label="Approved" value={M.approved} icon={CheckCircle2} tone="success" />
        <Kpi label="In review" value={M.review} icon={Clock} tone="info" />
        <Kpi label="Deprecated" value={M.deprecated} icon={Archive} tone="warning" />
        <Kpi label="Design tokens" value={M.tokens + s.customTokens.length} icon={Hash} tone="tertiary" />
        <Kpi label="Organisations" value={M.orgs} icon={Building2} />
        <Kpi label="Product themes" value={M.themes} icon={Palette} tone="tertiary" />
        <Kpi label="System version" value={M.version} icon={Tag} tone="neutral" />
      </section>

      <section aria-label="Quick actions" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {quick.map((q) => (
          <button key={q.label} type="button" onClick={q.run} className="sl flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-3 text-left text-sm font-medium">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-container text-on-primary-container">
              <q.icon size={18} aria-hidden />
            </span>
            {q.label}
          </button>
        ))}
      </section>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Adoption trend" description="Component instances across all product files" action={<Button variant="text" size="sm" iconRight={ArrowRight} onClick={() => navigate('ops/analytics')}>Analytics</Button>}>
          <LineChart {...adoption} />
        </Panel>
        <Panel title="System health" action={<Button variant="text" size="sm" iconRight={ArrowRight} onClick={() => navigate('health')}>Details</Button>}>
          <ul className="flex flex-col gap-4">
            {HEALTH.map((h) => (
              <li key={h.label}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <span className="font-medium">{h.label}</span>
                  <span className="font-semibold tabular-nums">{h.value}%</span>
                </div>
                <Progress value={h.value} tone={h.tone} label={h.label} />
                <p className="mt-1 text-xs text-on-surface-variant">{h.detail}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Products using GDS" description="Adoption score by product">
          <HBarList items={s.orgs.filter((o) => !o.baseline).flatMap((o) => o.products).sort((a, b) => b.adoption - a.adoption).map((p) => ({ label: p.name, value: p.adoption, sub: `${p.adoption}% · ${p.componentsUsed} comps` }))} max={100} />
        </Panel>
        <Panel title="Most reused components" description="Instances in product files">
          <HBarList items={MOST_REUSED.map((m) => ({ ...m, sub: m.value.toLocaleString() }))} tone="tertiary" />
        </Panel>
        <Panel title="Least adopted" description="Candidates for promotion or retirement">
          <HBarList items={LEAST_ADOPTED} tone="warning" />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Pending actions" description={`${awaiting.length + a11yIssues.length + missingDocs.length + open.length} items need attention`}>
          <ul className="flex flex-col divide-y divide-outline-variant">
            {[
              { icon: CheckCircle2, label: 'Components awaiting approval', count: awaiting.length, path: 'ops/approvals', tone: 'info' as const },
              { icon: Accessibility, label: 'Accessibility issues (automated)', count: a11yIssues.length, path: 'quality/accessibility', tone: 'error' as const },
              { icon: FileWarning, label: 'Missing documentation (< 60%)', count: missingDocs.length, path: 'quality/audit', tone: 'warning' as const },
              { icon: GitPullRequest, label: 'Open contribution requests', count: open.length, path: 'ops/contributions', tone: 'primary' as const },
            ].map((p) => (
              <li key={p.label}>
                <button type="button" onClick={() => navigate(p.path)} className="sl -mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-md px-2 py-3 text-left">
                  <p.icon size={18} className="text-on-surface-variant" aria-hidden />
                  <span className="flex-1 text-sm">{p.label}</span>
                  <Badge tone={p.tone}>{p.count}</Badge>
                  <ArrowRight size={16} className="text-on-surface-variant" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Recent activity">
          <ol className="flex flex-col gap-3.5">
            {s.activity.slice(0, 6).map((a) => {
              const Icon = ACT_ICON[a.kind]
              return (
                <li key={a.id} className="flex items-start gap-3">
                  <span className={cx('inline-flex size-8 shrink-0 items-center justify-center rounded-full', a.kind === 'deprecated' ? 'bg-warning-container text-on-warning-container' : a.kind === 'approved' ? 'bg-success-container text-on-success-container' : 'bg-surface-high text-on-surface-variant')}>
                    <Icon size={16} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <span className="font-medium">{a.actor}</span> <span className="text-on-surface-variant">{a.text}</span>
                    <p className="text-xs text-on-surface-variant">{a.time}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Panel>
      </div>

      <Card className="mt-4 flex flex-wrap items-center gap-4 p-5">
        <Avatar name={s.org.name} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Previewing {s.org.name} · {s.product.name}</p>
          <p className="text-[13px] text-on-surface-variant">The whole workspace renders with this product theme. Global component structure stays identical across brands.</p>
        </div>
        <Button variant="outlined" onClick={() => navigate('themes/compare')}>
          Compare themes
        </Button>
      </Card>

      <NewContributionDialog open={dialog === 'component' || dialog === 'contribution'} presetType={dialog === 'component' ? 'New component' : 'Component modification'} onClose={() => setDialog(null)} />
      <AddTokenDialog open={dialog === 'token'} onClose={() => setDialog(null)} />
      <RunAuditDialog open={dialog === 'audit'} onClose={() => setDialog(null)} />
    </>
  )
}
