import { useMemo, useState } from 'react'
import { Repeat, ShieldAlert, FileCheck2, Timer, Filter, RotateCcw } from 'lucide-react'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../data/components'
import { A11Y_TREND, RELEASE_ACTIVITY, TURNAROUND, adoptionSeries, type Range } from '../data/analytics'
import { Badge, Button, Card, Kpi, PageHeader, Panel, SampleNote, Segmented, SelectField, td, th, cx } from '../ui/gds'
import { BarChart, HBarList, LineChart } from '../ui/charts'

export default function AnalyticsPage() {
  const s = useStore()
  const [org, setOrg] = useState('all')
  const [prod, setProd] = useState('all')
  const [cat, setCat] = useState('all')
  const [range, setRange] = useState<Range>('12m')
  const brandOrgs = s.orgs.filter((o) => !o.baseline)
  const orgs = org === 'all' ? brandOrgs : brandOrgs.filter((o) => o.id === org)
  const products = orgs.flatMap((o) => o.products.map((p) => ({ ...p, org: o.name }))).filter((p) => prod === 'all' || p.id === prod)
  const catComps = s.components.filter((c) => cat === 'all' || c.category === cat)
  const scale = products.length / 8 || 0.1
  const rangeFactor = range === '30d' ? 0.4 : range === '90d' ? 0.75 : 1
  const adoption = adoptionSeries(range, Math.max(0.15, scale))
  const reuse = Math.round(products.reduce((a, p) => a + p.adoption, 0) / (products.length || 1))
  const unapproved = Math.max(1, Math.round(23 * scale * rangeFactor))
  const docs = Math.round(catComps.reduce((a, c) => a + c.docs, 0) / (catComps.length || 1))
  const inconsistencies = useMemo(
    () => [
      { label: 'Hard-coded colors', value: Math.round(42 * scale * rangeFactor) },
      { label: 'Off-scale spacing', value: Math.round(31 * scale * rangeFactor) },
      { label: 'Detached instances', value: Math.round(27 * scale * rangeFactor) },
      { label: 'Custom type sizes', value: Math.round(15 * scale * rangeFactor) },
      { label: 'Radius overrides', value: Math.round(9 * scale * rangeFactor) },
    ],
    [scale, rangeFactor],
  )
  const reset = () => (setOrg('all'), setProd('all'), setCat('all'), setRange('12m'))
  const discrepancies = catComps.slice(0, 40).filter((_, i) => i % 5 === 1).slice(0, 6)
  return (
    <>
      <PageHeader title="Design system analytics" description="Adoption, quality and operational throughput." meta={<SampleNote>All analytics are illustrative sample data, not real usage.</SampleNote>} />
      <Card className="mb-4 flex flex-wrap items-end gap-3 p-4">
        <Filter size={18} className="mb-2.5 text-on-surface-variant" aria-hidden />
        <SelectField label="Organisation" value={org} onChange={(v) => (setOrg(v), setProd('all'))} options={[{ value: 'all', label: 'All organisations' }, ...brandOrgs.map((o) => ({ value: o.id, label: o.name }))]} className="w-52" />
        <SelectField label="Product" value={prod} onChange={setProd} options={[{ value: 'all', label: 'All products' }, ...orgs.flatMap((o) => o.products.map((p) => ({ value: p.id, label: p.name })))]} className="w-52" />
        <SelectField label="Component category" value={cat} onChange={setCat} options={[{ value: 'all', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c.id, label: c.name }))]} className="w-52" />
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-medium text-on-surface-variant">Date range</span>
          <Segmented label="Date range" value={range} onChange={setRange} options={[{ id: '30d', label: '30d' }, { id: '90d', label: '90d' }, { id: '12m', label: '12m' }]} />
        </div>
        <Button variant="text" icon={RotateCcw} onClick={reset}>
          Reset
        </Button>
      </Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Component reuse rate" value={`${reuse}%`} delta="+6.1%" hint="vs previous period" icon={Repeat} />
        <Kpi label="Unapproved component usage" value={unapproved} delta="-12%" hint="instances" icon={ShieldAlert} tone="warning" />
        <Kpi label="Documentation coverage" value={`${docs}%`} delta="+4%" hint={cat === 'all' ? 'all categories' : CATEGORIES.find((c) => c.id === cat)?.name} icon={FileCheck2} tone="success" />
        <Kpi label="Contribution turnaround" value="18d" delta="-3d" hint="median, request → release" icon={Timer} tone="tertiary" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Adoption over time" description={`${products.length} product${products.length !== 1 ? 's' : ''} selected`}>
          <LineChart {...adoption} />
        </Panel>
        <Panel title="Adoption by product">
          {products.length ? <HBarList items={products.map((p) => ({ label: p.name, value: p.adoption, sub: `${p.adoption}%` }))} max={100} /> : <p className="text-sm text-on-surface-variant">No products for this filter.</p>}
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Accessibility issue trend">
          <LineChart labels={A11Y_TREND.labels} series={A11Y_TREND.series.map((x) => ({ ...x, data: x.data.map((v) => Math.round(v * Math.max(scale, 0.2))) }))} height={180} />
        </Panel>
        <Panel title="Design inconsistencies" description="Detected in product files">
          <HBarList items={inconsistencies} tone="error" />
        </Panel>
        <Panel title="Documentation coverage by category">
          <HBarList items={CATEGORIES.map((c) => { const l = s.components.filter((x) => x.category === c.id); return { label: c.name, value: Math.round(l.reduce((a, x) => a + x.docs, 0) / l.length), sub: '' } }).map((x) => ({ ...x, sub: x.value + '%' }))} max={100} tone="tertiary" />
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Contribution turnaround by stage" description="Median working days">
          <BarChart data={TURNAROUND} unit="d" color="var(--c-tertiary)" />
        </Panel>
        <Panel title="Release activity" description="Releases and hotfixes per month">
          <BarChart data={RELEASE_ACTIVITY.map((r) => ({ ...r, value: Math.max(1, Math.round(r.value * rangeFactor)) }))} />
        </Panel>
      </div>
      <Panel className="mt-4" title="Design-to-development discrepancies" description="Props or tokens that differ between the design library and code (sample)" bodyClass="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr>
                <th className={th}>Component</th>
                <th className={th}>Design</th>
                <th className={th}>Code</th>
                <th className={th}>Impact</th>
              </tr>
            </thead>
            <tbody>
              {discrepancies.map((c, i) => (
                <tr key={c.id}>
                  <td className={cx(td, 'font-medium')}>{c.name}</td>
                  <td className={cx(td, 'font-mono text-xs')}>{['size: sm | md | lg', 'radius.md', 'space.4 padding', 'label.large', 'elevation.1', 'icon.size.sm'][i]}</td>
                  <td className={cx(td, 'font-mono text-xs')}>{['size: small | default | large', 'radius.sm', '14px padding', 'body.medium', 'elevation.2', '18px'][i]}</td>
                  <td className={td}>
                    <Badge tone={i % 3 === 0 ? 'error' : i % 3 === 1 ? 'warning' : 'neutral'}>{i % 3 === 0 ? 'High' : i % 3 === 1 ? 'Medium' : 'Low'}</Badge>
                  </td>
                </tr>
              ))}
              {!discrepancies.length && (
                <tr>
                  <td colSpan={4} className={cx(td, 'text-center text-on-surface-variant')}>
                    No discrepancies for this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}
