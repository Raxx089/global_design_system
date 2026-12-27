import { useState } from 'react'
import { ArrowRight, Copy, PenTool, Code2, Briefcase, Wrench, Microscope } from 'lucide-react'
import { useStore, useCopy } from '../lib/store'
import { navigate } from '../lib/router'
import { CATEGORIES } from '../data/components'
import { HEALTH } from '../data/analytics'
import { Badge, Button, Card, Checkbox, PageHeader, Panel, SampleNote, Tabs, td, th, Progress, cx } from '../ui/gds'
import { Ring } from '../ui/charts'

const ROLES = [
  { id: 'designer', label: 'Product Designer', icon: PenTool, steps: [
    ['Enable the GDS library for your organisation', 'themes/organisations'],
    ['Learn the color roles and type scale', 'foundations/color'],
    ['Browse approved components before designing custom UI', 'components/actions'],
    ['Apply your product theme and preview components', 'themes/product'],
    ['Use patterns for forms, tables and empty states', 'patterns/forms'],
    ['Run Design QA before handoff', 'quality/qa'],
  ] },
  { id: 'engineer', label: 'Frontend Engineer', icon: Code2, steps: [
    ['Install @gds/core and @gds/tokens', 'ops/docs/developer-handoff'],
    ['Wrap your app in GdsThemeProvider', 'ops/docs/developer-handoff'],
    ['Consume semantic tokens, never primitives', 'foundations/color'],
    ['Check component engineering notes', 'components/actions/button'],
    ['Verify keyboard and focus behaviour', 'quality/accessibility'],
    ['Subscribe to release notes', 'ops/releases'],
  ] },
  { id: 'pm', label: 'Product Manager', icon: Briefcase, steps: [
    ['Review adoption for your product', 'ops/analytics'],
    ['Understand governance and lifecycle', 'ops/governance'],
    ['Track open contributions from your team', 'ops/contributions'],
    ['Plan for upcoming releases', 'ops/releases'],
  ] },
  { id: 'researcher', label: 'UX Researcher', icon: Microscope, steps: [
    ['Read design principles', 'ops/docs/design-principles'],
    ['Review accessibility evidence', 'quality/accessibility'],
    ['Submit findings as contributions', 'ops/contributions'],
  ] },
  { id: 'maintainer', label: 'System Maintainer', icon: Wrench, steps: [
    ['Triage the approval queue', 'ops/approvals'],
    ['Audit component documentation', 'quality/audit'],
    ['Prepare the next release', 'ops/releases'],
    ['Monitor system health', 'health'],
  ] },
] as const

const PRINCIPLES = [
  ['Global first, local by exception', 'Products inherit global components. Overrides are limited to approved theme tokens.'],
  ['Accessible by default', 'WCAG 2.2 AA is the baseline. Evidence beats assumptions.'],
  ['Tokens over values', 'Every color, space and radius is a named token with a clear role.'],
  ['Documented before released', 'A component is not approved until its guidance is complete.'],
]

export function GettingStartedPage() {
  const s = useStore()
  const copy = useCopy()
  const [role, setRole] = useState<(typeof ROLES)[number]['id']>('designer')
  const r = ROLES.find((x) => x.id === role)!
  const doneCount = r.steps.filter((_, i) => s.checks[`gs-${role}-${i}`]).length
  const install = 'pnpm add @gds/core @gds/tokens'
  return (
    <>
      <PageHeader title="Getting started" description="Choose your role for a tailored onboarding path. Progress is saved in this browser." />
      <Tabs label="Role" tabs={ROLES.map((x) => ({ id: x.id, label: x.label }))} value={role} onChange={setRole} />
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title={`${r.label} path`} description={`${doneCount} of ${r.steps.length} complete`} action={<Ring value={Math.round((doneCount / r.steps.length) * 100)} size={48} />}>
          <ol className="flex flex-col divide-y divide-outline-variant">
            {r.steps.map(([label, path], i) => {
              const key = `gs-${role}-${i}`
              return (
                <li key={key} className="flex items-center gap-3 py-3">
                  <Checkbox checked={!!s.checks[key]} onChange={(v) => s.set('checks', (c) => ({ ...c, [key]: v }))} label={<span className={cx(s.checks[key] && 'text-on-surface-variant line-through')}>{label}</span>} />
                  <span className="flex-1" />
                  <Button variant="text" size="sm" iconRight={ArrowRight} onClick={() => navigate(path)}>
                    Open
                  </Button>
                </li>
              )
            })}
          </ol>
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title="Install">
            <div className="flex items-center gap-2 rounded-md bg-inverse-surface px-3 py-2.5 font-mono text-[13px] text-inverse-on-surface">
              <span className="flex-1 truncate">{install}</span>
              <button type="button" onClick={() => copy(install, 'install command')} aria-label="Copy install command" className="sl rounded-xs p-1">
                <Copy size={14} aria-hidden />
              </button>
            </div>
            <p className="mt-2 text-xs text-on-surface-variant">Package names are illustrative. This workspace is not connected to a package registry.</p>
          </Panel>
          <Panel title="Design principles">
            <ul className="flex flex-col gap-3">
              {PRINCIPLES.map(([t, d]) => (
                <li key={t}>
                  <p className="text-sm font-semibold">{t}</p>
                  <p className="text-[13px] text-on-surface-variant">{d}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}

export function HealthPage() {
  const s = useStore()
  return (
    <>
      <PageHeader title="System health" description="Quality signals across status, accessibility, tokens, documentation and code alignment." meta={<SampleNote />} />
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {HEALTH.map((h) => (
          <Card key={h.label} className="flex items-center gap-3 p-4">
            <Ring value={h.value} tone={h.tone} label={h.label} />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{h.label}</p>
              <p className="text-xs text-on-surface-variant">{h.detail}</p>
            </div>
          </Card>
        ))}
      </section>
      <Panel className="mt-4" title="Health by category" description="Derived from the documented component catalog" bodyClass="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr>
                <th className={th}>Category</th>
                <th className={th}>Components</th>
                <th className={th}>Approved</th>
                <th className={th}>In review / draft</th>
                <th className={th}>Deprecated</th>
                <th className={th}>Automated a11y</th>
                <th className={cx(th, 'w-48')}>Docs coverage</th>
              </tr>
            </thead>
            <tbody>
              {CATEGORIES.map((c) => {
                const list = s.components.filter((x) => x.category === c.id)
                const docs = Math.round(list.reduce((a, x) => a + x.docs, 0) / list.length)
                const issues = list.filter((x) => x.a11y.automated === 'issues').length
                return (
                  <tr key={c.id} className="cursor-pointer hover:bg-surface-container" onClick={() => navigate('components/' + c.id)}>
                    <td className={cx(td, 'font-medium')}>
                      <a href={'#/components/' + c.id} className="hover:underline">
                        {c.name}
                      </a>
                    </td>
                    <td className={td}>{list.length}</td>
                    <td className={td}>{list.filter((x) => x.status === 'Approved').length}</td>
                    <td className={td}>{list.filter((x) => x.status === 'In Review' || x.status === 'Draft').length}</td>
                    <td className={td}>{list.filter((x) => x.status === 'Deprecated').length}</td>
                    <td className={td}>{issues ? <Badge tone="error">{issues} with issues</Badge> : <Badge tone="success">No automated failures</Badge>}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <Progress value={docs} tone={docs < 70 ? 'warning' : 'primary'} label={`${c.name} docs`} />
                        <span className="w-9 text-right text-xs tabular-nums">{docs}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}
