import { useMemo, useState } from 'react'
import { Plus, Search, ChevronDown, Check, ArrowRight, X, MessageSquareWarning, ThumbsUp, ThumbsDown, FastForward, Rocket, GitPullRequest, Inbox } from 'lucide-react'
import { useStore } from '../lib/store'
import { CONTRIBUTION_TYPES, PRIORITIES, STAGES, type Contribution, type ContributionType, type Stage } from '../data/governance'
import { Badge, Button, Card, Chip, DefinitionList, Dialog, Drawer, EmptyState, MenuItem, PageHeader, Panel, Popover, SelectField, Tabs, TextField, td, th, cx, Avatar, type Tone } from '../ui/gds'
import { NewContributionDialog } from './dialogs'

export const PRIORITY_TONE: Record<string, Tone> = { Low: 'neutral', Medium: 'info', High: 'warning', Critical: 'error' }
export const DECISION_TONE: Record<string, Tone> = { Open: 'primary', Approved: 'success', Rejected: 'error', 'Changes requested': 'warning', Released: 'tertiary' }

export function StagePipeline({ stage, decision, compact }: { stage: Stage; decision: string; compact?: boolean }) {
  const idx = STAGES.indexOf(stage)
  return (
    <ol className="flex items-center gap-1" aria-label={`Stage: ${stage}`}>
      {STAGES.map((st, i) => {
        const done = i < idx || decision === 'Released'
        const cur = i === idx && decision !== 'Released'
        return (
          <li key={st} className="flex flex-1 flex-col gap-1" title={st}>
            <span className={cx('h-1.5 rounded-full', done ? 'bg-primary' : cur ? (decision === 'Rejected' ? 'bg-error' : decision === 'Changes requested' ? 'bg-warning' : 'bg-primary/50') : 'bg-outline-variant')} />
            {!compact && <span className={cx('hidden truncate text-[10px] lg:block', cur ? 'font-semibold text-on-surface' : 'text-on-surface-variant')}>{st}</span>}
          </li>
        )
      })}
    </ol>
  )
}

function ContributionDrawer({ c, onClose }: { c: Contribution | null; onClose: () => void }) {
  return (
    <Drawer open={!!c} onClose={onClose} title={c ? `${c.id} · ${c.type}` : ''} width={560}>
      {c && (
        <div className="flex flex-col gap-5">
          <div>
            <h3 className="text-xl font-semibold">{c.title}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone={DECISION_TONE[c.decision]} dot>
                {c.decision}
              </Badge>
              <Badge tone={PRIORITY_TONE[c.priority]}>{c.priority} priority</Badge>
              <Badge>{c.stage}</Badge>
            </div>
          </div>
          <StagePipeline stage={c.stage} decision={c.decision} />
          <section>
            <h4 className="mb-1 text-sm font-semibold">Description</h4>
            <p className="text-sm text-on-surface-variant">{c.description}</p>
          </section>
          <section>
            <h4 className="mb-1 text-sm font-semibold">Business justification</h4>
            <p className="text-sm text-on-surface-variant">{c.justification}</p>
          </section>
          <DefinitionList
            items={[
              ['Requesting team', c.team],
              ['Impacted products', c.products.join(', ')],
              ['Owner', <span key="o" className="inline-flex items-center gap-2"><Avatar name={c.owner} size={20} />{c.owner}</span>],
              ['References', c.references || '—'],
              ['Created', c.created],
              ['Last updated', c.updated],
            ]}
          />
          <section className="rounded-md bg-surface-container p-4">
            <h4 className="mb-1 text-sm font-semibold">Decision rationale</h4>
            <p className="text-sm text-on-surface-variant">{c.rationale || 'No decision recorded yet.'}</p>
          </section>
        </div>
      )}
    </Drawer>
  )
}

export function ContributionsPage() {
  const s = useStore()
  const [preset, setPreset] = useState<ContributionType | null>(null)
  const [q, setQ] = useState('')
  const [type, setType] = useState('All types')
  const [pri, setPri] = useState('Any priority')
  const [tab, setTab] = useState<'all' | 'open' | 'closed'>('all')
  const [view, setView] = useState<Contribution | null>(null)
  const list = s.contributions.filter(
    (c) =>
      (tab === 'all' || (tab === 'open' ? c.decision === 'Open' || c.decision === 'Changes requested' : ['Approved', 'Rejected', 'Released'].includes(c.decision))) &&
      (type === 'All types' || c.type === type) &&
      (pri === 'Any priority' || c.priority === pri) &&
      (!q || (c.title + c.id + c.team).toLowerCase().includes(q.toLowerCase())),
  )
  return (
    <>
      <PageHeader
        title="Contributions"
        description="Propose new components, token changes, modifications, product extensions, bug fixes and documentation updates."
        actions={
          <Popover
            width={260}
            trigger={({ toggle, open }) => (
              <Button icon={Plus} iconRight={ChevronDown} onClick={toggle} aria-expanded={open} aria-haspopup="menu">
                New contribution
              </Button>
            )}
          >
            {(close) => (
              <div role="menu" className="py-1">
                {CONTRIBUTION_TYPES.map((t) => (
                  <MenuItem key={t} icon={GitPullRequest} onClick={() => (setPreset(t), close())}>
                    {t}
                  </MenuItem>
                ))}
              </div>
            )}
          </Popover>
        }
      />
      <Tabs
        label="Contribution filter"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: 'All', count: s.contributions.length },
          { id: 'open', label: 'Open', count: s.contributions.filter((c) => c.decision === 'Open' || c.decision === 'Changes requested').length },
          { id: 'closed', label: 'Decided', count: s.contributions.filter((c) => ['Approved', 'Rejected', 'Released'].includes(c.decision)).length },
        ]}
      />
      <div className="my-4 flex flex-wrap items-end gap-3">
        <TextField className="w-full max-w-xs" label="Search" leading={Search} value={q} onChange={setQ} placeholder="Title, ID or team" />
        <SelectField label="Type" value={type} onChange={setType} options={['All types', ...CONTRIBUTION_TYPES]} className="w-52" />
        <SelectField label="Priority" value={pri} onChange={setPri} options={['Any priority', ...PRIORITIES]} className="w-40" />
      </div>
      {list.length === 0 ? (
        <Card>
          <EmptyState icon={Inbox} title="No contributions match" body="Adjust filters or submit a new request." action={<Button icon={Plus} onClick={() => setPreset('New component')}>New contribution</Button>} />
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead>
              <tr>
                <th className={th}>Request</th>
                <th className={th}>Type</th>
                <th className={th}>Team</th>
                <th className={th}>Priority</th>
                <th className={cx(th, 'w-56')}>Stage</th>
                <th className={th}>Decision</th>
                <th className={th}>Owner</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="cursor-pointer hover:bg-surface-container" onClick={() => setView(c)}>
                  <td className={td}>
                    <button type="button" className="text-left" onClick={(e) => (e.stopPropagation(), setView(c))}>
                      <span className="font-mono text-xs text-on-surface-variant">{c.id}</span>
                      <span className="block font-medium hover:underline">{c.title}</span>
                    </button>
                  </td>
                  <td className={cx(td, 'text-[13px]')}>{c.type}</td>
                  <td className={cx(td, 'text-[13px]')}>{c.team}</td>
                  <td className={td}>
                    <Badge tone={PRIORITY_TONE[c.priority]}>{c.priority}</Badge>
                  </td>
                  <td className={td}>
                    <StagePipeline stage={c.stage} decision={c.decision} compact />
                    <span className="text-xs text-on-surface-variant">{c.stage}</span>
                  </td>
                  <td className={td}>
                    <Badge tone={DECISION_TONE[c.decision]} dot>
                      {c.decision}
                    </Badge>
                  </td>
                  <td className={td}>
                    <span className="inline-flex items-center gap-2 text-[13px]">
                      <Avatar name={c.owner} size={24} />
                      {c.owner}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <NewContributionDialog open={!!preset} presetType={preset ?? undefined} onClose={() => setPreset(null)} />
      <ContributionDrawer c={view} onClose={() => setView(null)} />
    </>
  )
}

type Action = 'reject' | 'changes' | 'approve'

export function ApprovalsPage() {
  const s = useStore()
  const [tab, setTab] = useState<'queue' | 'decided'>('queue')
  const [stage, setStage] = useState<string>('All stages')
  const [pri, setPri] = useState<string>('Any priority')
  const [pending, setPending] = useState<{ c: Contribution; action: Action } | null>(null)
  const [rationale, setRationale] = useState('')
  const [tried, setTried] = useState(false)
  const [view, setView] = useState<Contribution | null>(null)
  const today = new Date().toISOString().slice(0, 10)
  const queue = useMemo(
    () =>
      s.contributions
        .filter((c) => (tab === 'queue' ? c.decision === 'Open' || c.decision === 'Changes requested' || c.decision === 'Approved' : c.decision === 'Rejected' || c.decision === 'Released'))
        .filter((c) => (stage === 'All stages' || c.stage === stage) && (pri === 'Any priority' || c.priority === pri))
        .sort((a, b) => PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority)),
    [s.contributions, tab, stage, pri],
  )
  const update = (id: string, patch: Partial<Contribution>) => s.set('contributions', (all) => all.map((c) => (c.id === id ? { ...c, ...patch, updated: today } : c)))
  const advance = (c: Contribution) => {
    const next = STAGES[STAGES.indexOf(c.stage) + 1]
    update(c.id, { stage: next, decision: 'Open' })
    s.logActivity({ kind: 'approved', text: `moved ${c.id} to ${next}`, actor: 'Alex Morgan' })
    s.toast(`${c.id} moved to ${next}`, 'success', { label: 'Undo', onClick: () => update(c.id, { stage: c.stage, decision: c.decision }) })
  }
  const release = (c: Contribution) => {
    update(c.id, { stage: 'Release', decision: 'Released' })
    s.logActivity({ kind: 'release', text: `released ${c.id} "${c.title}"`, actor: 'Alex Morgan' })
    s.toast(`${c.id} marked as released`, 'success')
  }
  const confirm = () => {
    if (!pending) return
    setTried(true)
    const needs = pending.action !== 'approve'
    if (needs && rationale.trim().length < 10) return
    const { c, action } = pending
    const text = rationale.trim() || 'Approved by design system council.'
    if (action === 'approve') update(c.id, { decision: 'Approved', rationale: 'Approved: ' + text })
    if (action === 'reject') update(c.id, { decision: 'Rejected', rationale: 'Rejected: ' + text })
    if (action === 'changes') update(c.id, { decision: 'Changes requested', rationale: 'Changes requested: ' + text })
    s.logActivity({ kind: action === 'approve' ? 'approved' : 'deprecated', text: `${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'requested changes on'} ${c.id}`, actor: 'Alex Morgan' })
    s.toast(`${c.id} ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'returned for changes'}`, action === 'reject' ? 'error' : 'success')
    setPending(null)
    setRationale('')
    setTried(false)
  }
  const open = (c: Contribution, action: Action) => {
    setPending({ c, action })
    setRationale('')
    setTried(false)
  }
  return (
    <>
      <PageHeader title="Approvals" description="Review queue across all workflow stages. Reject and request-changes decisions require a rationale; every action is logged." />
      <Tabs
        label="Approval view"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'queue', label: 'Queue', count: s.contributions.filter((c) => ['Open', 'Changes requested', 'Approved'].includes(c.decision)).length },
          { id: 'decided', label: 'Closed', count: s.contributions.filter((c) => ['Rejected', 'Released'].includes(c.decision)).length },
        ]}
      />
      <div className="my-4 flex flex-wrap items-end gap-3">
        <SelectField label="Stage" value={stage} onChange={setStage} options={['All stages', ...STAGES]} className="w-52" />
        <SelectField label="Priority" value={pri} onChange={setPri} options={['Any priority', ...PRIORITIES]} className="w-40" />
        <div className="flex flex-wrap gap-1.5 pb-1">
          {STAGES.slice(1, 6).map((st) => (
            <Chip key={st} selected={stage === st} onClick={() => setStage(stage === st ? 'All stages' : st)}>
              {st} ({s.contributions.filter((c) => c.stage === st && c.decision !== 'Released' && c.decision !== 'Rejected').length})
            </Chip>
          ))}
        </div>
      </div>
      {queue.length === 0 ? (
        <Card>
          <EmptyState icon={Check} title="Queue is clear" body="No requests match these filters." />
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {queue.map((c) => {
            const atApproval = c.stage === 'Approval'
            const closed = c.decision === 'Rejected' || c.decision === 'Released'
            return (
              <Card key={c.id} className="p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-on-surface-variant">{c.id}</span>
                      <Badge tone={PRIORITY_TONE[c.priority]}>{c.priority}</Badge>
                      <Badge tone={DECISION_TONE[c.decision]} dot>
                        {c.decision}
                      </Badge>
                      <span className="text-xs text-on-surface-variant">{c.type}</span>
                    </div>
                    <button type="button" onClick={() => setView(c)} className="mt-1 text-left text-base font-semibold hover:underline">
                      {c.title}
                    </button>
                    <p className="text-[13px] text-on-surface-variant">
                      {c.team} · {c.products.join(', ')} · Owner {c.owner}
                    </p>
                    {c.rationale && <p className="mt-2 rounded-sm bg-surface-container px-3 py-2 text-xs text-on-surface-variant">{c.rationale}</p>}
                  </div>
                  {!closed && (
                    <div className="flex flex-wrap gap-2">
                      {c.decision === 'Approved' ? (
                        <Button icon={Rocket} size="sm" onClick={() => release(c)}>
                          Mark released
                        </Button>
                      ) : (
                        <>
                          <Button variant="text" size="sm" icon={MessageSquareWarning} onClick={() => open(c, 'changes')}>
                            Request changes
                          </Button>
                          <Button variant="outlined" size="sm" icon={ThumbsDown} onClick={() => open(c, 'reject')}>
                            Reject
                          </Button>
                          {atApproval ? (
                            <Button size="sm" icon={ThumbsUp} onClick={() => open(c, 'approve')}>
                              Approve
                            </Button>
                          ) : (
                            <Button size="sm" icon={FastForward} onClick={() => advance(c)}>
                              Advance to {STAGES[STAGES.indexOf(c.stage) + 1]}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <StagePipeline stage={c.stage} decision={c.decision} />
                </div>
              </Card>
            )
          })}
        </div>
      )}
      <Dialog
        open={!!pending}
        onClose={() => setPending(null)}
        title={pending ? `${pending.action === 'approve' ? 'Approve' : pending.action === 'reject' ? 'Reject' : 'Request changes on'} ${pending.c.id}` : ''}
        description={pending?.c.title}
        actions={
          <>
            <Button variant="text" onClick={() => setPending(null)}>
              Cancel
            </Button>
            <Button variant={pending?.action === 'reject' ? 'destructive' : 'primary'} onClick={confirm}>
              Confirm
            </Button>
          </>
        }
      >
        <TextField
          label="Decision rationale"
          required={pending?.action !== 'approve'}
          multiline
          rows={4}
          value={rationale}
          onChange={setRationale}
          helper={pending?.action === 'approve' ? 'Optional. Recorded in the audit log.' : 'Required. Explain the decision so the requester can act on it.'}
          error={tried && pending?.action !== 'approve' && rationale.trim().length < 10 ? 'Enter at least 10 characters.' : undefined}
        />
      </Dialog>
      <ContributionDrawer c={view} onClose={() => setView(null)} />
    </>
  )
}

const LIFECYCLE = [
  ['Draft', 'neutral', 'Exploration. Not for production use. May change without notice.'],
  ['In Review', 'info', 'Passing through design, accessibility and engineering review.'],
  ['Approved', 'success', 'Stable, documented and supported. Use in production.'],
  ['Deprecated', 'warning', 'Still supported but scheduled for removal. Migrate to the replacement.'],
  ['Archived', 'neutral', 'Removed from the library. Documentation kept for reference.'],
] as const

const ROLES = [
  ['Core Team', 'Owns foundations and global components; final approver.', 'A', 'A', 'R'],
  ['Design System Council', 'Cross-org representatives; resolve disputes and set priorities.', 'C', 'R', 'C'],
  ['Accessibility Guild', 'Reviews every component and color token change.', 'R', 'C', 'I'],
  ['Product Teams', 'Request, contribute and adopt. Own product-level overrides.', 'C', 'I', 'R'],
  ['Engineering Leads', 'Review API, performance and code alignment.', 'R', 'C', 'C'],
]

export function GovernancePage() {
  return (
    <>
      <PageHeader title="Governance" description="How GDS decides what enters, changes and leaves the system. Global standards are protected; local customisation follows clear rules." />
      <Panel title="Contribution workflow">
        <ol className="flex flex-wrap items-center gap-2">
          {STAGES.map((st, i) => (
            <li key={st} className="flex items-center gap-2">
              <span className="flex items-center gap-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-sm font-medium">
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-on-primary">{i + 1}</span>
                {st}
              </span>
              {i < STAGES.length - 1 && <ArrowRight size={16} className="text-on-surface-variant" aria-hidden />}
            </li>
          ))}
        </ol>
        <div className="mt-4 grid gap-3 text-[13px] text-on-surface-variant sm:grid-cols-3">
          <p>
            <strong className="text-on-surface">Triage SLA:</strong> 3 working days. Duplicates are merged; out-of-scope requests are redirected to product extensions.
          </p>
          <p>
            <strong className="text-on-surface">Review gates:</strong> Design, Accessibility and Engineering must each sign off. Any gate can request changes.
          </p>
          <p>
            <strong className="text-on-surface">Approval:</strong> Core Team approves with a recorded rationale. Approvers cannot approve their own request.
          </p>
        </div>
      </Panel>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Component lifecycle">
          <ul className="flex flex-col gap-3">
            {LIFECYCLE.map(([n, t, d]) => (
              <li key={n} className="flex items-start gap-3">
                <Badge tone={t} dot className="w-24 justify-center">
                  {n}
                </Badge>
                <span className="text-sm text-on-surface-variant">{d}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Request types">
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            {[
              ['New component', 'A pattern used by 2+ products with no global equivalent.'],
              ['Token change', 'Add or modify a primitive, semantic or component token.'],
              ['Component modification', 'New variant, prop or behaviour on an existing component.'],
              ['Product extension', 'Product-specific need that stays local but follows GDS rules.'],
              ['Bug report', 'Defect in a released component or token.'],
              ['Documentation update', 'Clarify or extend guidance.'],
            ].map(([t, d]) => (
              <li key={t} className="rounded-md bg-surface-container p-3">
                <p className="font-medium">{t}</p>
                <p className="text-[13px] text-on-surface-variant">{d}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel className="mt-4" title="Roles & responsibilities" description="R = Responsible, A = Accountable, C = Consulted, I = Informed" bodyClass="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr>
                <th className={th}>Role</th>
                <th className={th}>Responsibility</th>
                <th className={th}>Review</th>
                <th className={th}>Approval</th>
                <th className={th}>Adoption</th>
              </tr>
            </thead>
            <tbody>
              {ROLES.map(([r, d, ...raci]) => (
                <tr key={r}>
                  <td className={cx(td, 'font-medium')}>{r}</td>
                  <td className={cx(td, 'text-on-surface-variant')}>{d}</td>
                  {raci.map((x, i) => (
                    <td key={i} className={td}>
                      <Badge tone={x === 'A' ? 'primary' : x === 'R' ? 'tertiary' : 'neutral'}>{x}</Badge>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel className="mt-4" title="Global vs. local">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-md border-l-4 border-primary bg-surface-container p-4">
            <p className="mb-2 font-semibold">Global (locked)</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-on-surface-variant">
              <li>Component anatomy, slots and behaviour</li>
              <li>Semantic status colors and their meaning</li>
              <li>Type scale ratios, spacing scale, motion</li>
              <li>Accessibility requirements</li>
            </ul>
          </div>
          <div className="rounded-md border-l-4 border-tertiary bg-surface-container p-4">
            <p className="mb-2 font-semibold">Local (approved overrides)</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-on-surface-variant">
              <li>Brand primary, secondary, tertiary (organisation)</li>
              <li>Font family and radius base (organisation)</li>
              <li>Product accent, radius and density within guardrails</li>
              <li>Product extensions via contribution</li>
            </ul>
          </div>
        </div>
      </Panel>
    </>
  )
}
