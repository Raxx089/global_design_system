import { useState, type ReactNode } from 'react'
import { Monitor, Tablet, Smartphone, Search, Lock, Mail, Inbox, ShieldAlert, SearchX, WifiOff, ChevronDown, Bell, Home, BarChart3, Users, Settings, Eye, LayoutTemplate } from 'lucide-react'
import { useStore } from '../lib/store'
import { Badge, Button, Card, Checkbox, Chip, Dialog, PageHeader, Panel, Segmented, SelectField, Switch, Tabs, TextField, cx, Avatar, IconButton } from '../ui/gds'
import { ComponentPreview, Alert } from '../ui/previews'
import { Sparkline } from '../ui/charts'

type Pattern = { id: string; name: string; context: string; anatomy: string[]; behaviour: string[]; responsive: [string, string, string]; Example: () => ReactNode }


function LSwitch({ label, initial = false }: { label: string; initial?: boolean }) {
  const [v, setV] = useState(initial)
  return <Switch label={label} checked={v} onChange={setV} />
}
function LCheck({ label, initial = false }: { label: string; initial?: boolean }) {
  const [v, setV] = useState(initial)
  return <Checkbox label={label} checked={v} onChange={setV} />
}
function LText({ label, initial }: { label: string; initial: string }) {
  const [v, setV] = useState(initial)
  return <TextField label={label} value={v} onChange={setV} />
}
function LSelect({ label, initial, options }: { label: string; initial: string; options: string[] }) {
  const [v, setV] = useState(initial)
  return <SelectField label={label} value={v} onChange={setV} options={options} />
}

/* ---------- Live examples (use container queries so they respond to the preview viewport) ---------- */

function LoginExample() {
  const s = useStore()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [tried, setTried] = useState(false)
  const [loading, setLoading] = useState(false)
  const eErr = tried && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter an email address like name@company.com.' : undefined
  const pErr = tried && pw.length < 8 ? 'Password must be at least 8 characters.' : undefined
  return (
    <div className="flex min-h-[420px] items-center justify-center bg-surface-container-low p-4">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (/^\S+@\S+\.\S+$/.test(email) && pw.length >= 8) {
            setLoading(true)
            setTimeout(() => (setLoading(false), s.toast('Signed in (example only)', 'success')), 900)
          }
        }}
        className="w-full max-w-sm rounded-xl bg-surface-lowest p-6 shadow-e1 @md:p-8"
      >
        <span className="mb-4 flex size-10 items-center justify-center rounded-md bg-primary text-on-primary">
          <Lock size={20} aria-hidden />
        </span>
        <h3 className="text-xl font-semibold">Sign in to {s.product.name}</h3>
        <p className="mb-5 text-sm text-on-surface-variant">Use your {s.org.name} account.</p>
        <div className="flex flex-col gap-4">
          <TextField label="Work email" type="email" required value={email} onChange={setEmail} leading={Mail} error={eErr} />
          <TextField label="Password" type="password" required value={pw} onChange={setPw} error={pErr} />
          <div className="flex items-center justify-between">
            <LCheck label="Remember me" initial />
            <a href="#/patterns/forms" className="text-sm font-medium text-primary hover:underline">
              Forgot password?
            </a>
          </div>
          <Button type="submit" loading={loading} className="w-full">
            Sign in
          </Button>
          <Button variant="outlined" className="w-full" onClick={() => s.toast('SSO redirect (example only)')}>
            Continue with SSO
          </Button>
        </div>
      </form>
    </div>
  )
}

function FormValidationExample() {
  const [f, setF] = useState({ name: '', amount: '', date: '', type: 'Property' })
  const [submitted, setSubmitted] = useState(false)
  const [ok, setOk] = useState(false)
  const errs = {
    name: !f.name.trim() ? 'Enter the policy holder’s full name.' : undefined,
    amount: !f.amount ? 'Enter a claim amount.' : Number(f.amount) <= 0 || isNaN(Number(f.amount)) ? 'Amount must be a number greater than 0.' : undefined,
    date: !f.date ? 'Enter the incident date.' : undefined,
  }
  const list = Object.entries(errs).filter(([, v]) => v)
  const show = (k: keyof typeof errs) => (submitted ? errs[k] : undefined)
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
        setOk(list.length === 0)
      }}
      className="mx-auto flex max-w-2xl flex-col gap-4 p-5"
    >
      {submitted && list.length > 0 && (
        <Alert tone="error" title={`There ${list.length === 1 ? 'is 1 problem' : `are ${list.length} problems`} with this form`}>
          <ul className="mt-1 list-disc pl-5">
            {list.map(([k, v]) => (
              <li key={k}>
                <a href={`#f-${k}`} onClick={(e) => (e.preventDefault(), document.getElementById(`f-${k}`)?.focus())} className="underline">
                  {v}
                </a>
              </li>
            ))}
          </ul>
        </Alert>
      )}
      {ok && <Alert tone="success" title="Claim submitted">Reference CLM-20423 has been created.</Alert>}
      <div className="grid gap-4 @lg:grid-cols-2">
        <TextField id="f-name" label="Policy holder" required value={f.name} onChange={(v) => setF({ ...f, name: v })} error={show('name')} />
        <SelectField label="Claim type" value={f.type} onChange={(v) => setF({ ...f, type: v })} options={['Property', 'Vehicle', 'Liability']} />
        <TextField id="f-amount" label="Amount (GBP)" required value={f.amount} onChange={(v) => setF({ ...f, amount: v })} error={show('amount')} helper="Numbers only" />
        <TextField id="f-date" label="Incident date" type="date" required value={f.date} onChange={(v) => setF({ ...f, date: v })} error={show('date')} />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="text" onClick={() => (setF({ name: '', amount: '', date: '', type: 'Property' }), setSubmitted(false), setOk(false))}>
          Reset
        </Button>
        <Button type="submit">Submit claim</Button>
      </div>
    </form>
  )
}

const RECORDS = [
  { n: 'Finance Platform', org: 'Northwind', st: 'Approved', cat: 'Finance' },
  { n: 'Claims Management', org: 'Northwind', st: 'Approved', cat: 'Finance' },
  { n: 'Analytics Dashboard', org: 'Northwind', st: 'In review', cat: 'Analytics' },
  { n: 'Logistics Platform', org: 'Violet Freight', st: 'Approved', cat: 'Operations' },
  { n: 'Supply Chain Management', org: 'Violet Freight', st: 'Draft', cat: 'Operations' },
  { n: 'Patient Portal', org: 'Evergreen', st: 'Approved', cat: 'Health' },
  { n: 'Care Coordination', org: 'Evergreen', st: 'In review', cat: 'Health' },
  { n: 'Field Operations', org: 'Harbor', st: 'Draft', cat: 'Operations' },
]

function SearchFilterExample() {
  const [q, setQ] = useState('')
  const [cats, setCats] = useState<string[]>([])
  const [st, setSt] = useState('Any status')
  const res = RECORDS.filter((r) => (!q || r.n.toLowerCase().includes(q.toLowerCase())) && (!cats.length || cats.includes(r.cat)) && (st === 'Any status' || r.st === st))
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-end">
        <TextField className="flex-1" label="Search products" leading={Search} value={q} onChange={setQ} />
        <SelectField label="Status" value={st} onChange={setSt} options={['Any status', 'Approved', 'In review', 'Draft']} className="@2xl:w-44" />
      </div>
      <div className="flex flex-wrap gap-2">
        {['Finance', 'Analytics', 'Operations', 'Health'].map((c) => (
          <Chip key={c} selected={cats.includes(c)} onClick={() => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c])}>
            {c}
          </Chip>
        ))}
        {(cats.length > 0 || q || st !== 'Any status') && (
          <Button variant="text" size="sm" onClick={() => (setCats([]), setQ(''), setSt('Any status'))}>
            Clear all
          </Button>
        )}
      </div>
      <p className="text-sm text-on-surface-variant" aria-live="polite">
        {res.length} result{res.length !== 1 && 's'}
      </p>
      {res.length ? (
        <ul className="grid gap-2 @xl:grid-cols-2">
          {res.map((r) => (
            <li key={r.n} className="flex items-center justify-between gap-2 rounded-md border border-outline-variant bg-surface-lowest px-4 py-3">
              <span>
                <span className="block text-sm font-medium">{r.n}</span>
                <span className="text-xs text-on-surface-variant">{r.org} · {r.cat}</span>
              </span>
              <Badge tone={r.st === 'Approved' ? 'success' : r.st === 'Draft' ? 'neutral' : 'info'}>{r.st}</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center py-8 text-center">
          <SearchX size={32} className="text-on-surface-variant" aria-hidden />
          <p className="mt-2 font-medium">No products match your filters</p>
          <p className="text-sm text-on-surface-variant">Try removing a filter or searching a broader term.</p>
        </div>
      )}
    </div>
  )
}

function ProgressiveExample() {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState({ name: 'Q2 adoption export', fmt: 'CSV' })
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 p-5">
      <TextField label="Report name" value={v.name} onChange={(x) => setV({ ...v, name: x })} />
      <SelectField label="Format" value={v.fmt} onChange={(x) => setV({ ...v, fmt: x })} options={['CSV', 'XLSX', 'PDF']} />
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="sl -mx-2 flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-primary">
        <ChevronDown size={16} className={cx('transition-transform', open && 'rotate-180')} aria-hidden />
        Advanced options
      </button>
      {open && (
        <div className="animate-fade-up flex flex-col gap-3 rounded-md bg-surface-container p-4">
          <LSwitch label="Include deprecated components" />
          <LSwitch label="Group by organisation" initial />
          <LText label="Delimiter" initial="," />
        </div>
      )}
      <Button className="self-end">Generate report</Button>
    </div>
  )
}

function DashboardExample() {
  const [a, setA] = useState(0)
  const nav = [Home, BarChart3, Users, Settings]
  return (
    <div className="flex min-h-[380px] bg-surface">
      <nav className="hidden w-16 shrink-0 flex-col items-center gap-2 border-r border-outline-variant bg-surface-low py-3 @xl:flex" aria-label="Dashboard">
        {nav.map((I, i) => (
          <IconButton key={i} icon={I} label={['Home', 'Reports', 'Team', 'Settings'][i]} variant={a === i ? 'tonal' : 'standard'} onClick={() => setA(i)} />
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-12 items-center gap-2 border-b border-outline-variant px-4">
          <span className="flex-1 text-sm font-semibold">{['Overview', 'Reports', 'Team', 'Settings'][a]}</span>
          <IconButton icon={Bell} label="Notifications" size="sm" />
        </div>
        <div className="grid gap-3 p-4 @md:grid-cols-2 @3xl:grid-cols-4">
          {[['Open claims', '1,284', [3, 4, 3, 5, 6, 7]], ['Settled', '846', [2, 3, 5, 4, 6, 8]], ['Avg. days', '6.2', [8, 7, 7, 6, 6, 5]], ['CSAT', '4.6', [4, 4, 5, 5, 4, 5]]].map(([l, v, d]) => (
            <Card key={l as string} className="p-3">
              <p className="text-xs text-on-surface-variant">{l as string}</p>
              <div className="flex items-end justify-between">
                <span className="text-xl font-semibold">{v as string}</span>
                <Sparkline data={d as number[]} width={60} />
              </div>
            </Card>
          ))}
          <Card className="h-32 p-3 @md:col-span-2 @3xl:col-span-3">
            <p className="text-xs text-on-surface-variant">Trend</p>
          </Card>
          <Card className="h-32 p-3 @md:col-span-2 @3xl:col-span-1">
            <p className="text-xs text-on-surface-variant">Activity</p>
          </Card>
        </div>
        <nav className="mt-auto flex justify-around border-t border-outline-variant bg-surface-low py-1 @xl:hidden" aria-label="Dashboard mobile">
          {nav.map((I, i) => (
            <IconButton key={i} icon={I} label={['Home', 'Reports', 'Team', 'Settings'][i]} variant={a === i ? 'tonal' : 'standard'} onClick={() => setA(i)} />
          ))}
        </nav>
      </div>
    </div>
  )
}

function StatesExample() {
  const [t, setT] = useState('empty')
  const s = useStore()
  const m = {
    empty: [Inbox, 'No requests yet', 'When teams submit contributions they will appear here.', 'Submit a request'],
    noresults: [SearchX, 'No results for “gradient”', 'Check spelling or try a broader term.', 'Clear search'],
    error: [WifiOff, 'Something went wrong', 'We couldn’t load this page. Your changes are safe.', 'Try again'],
    permission: [ShieldAlert, 'You don’t have access', 'Ask a workspace admin to grant Maintainer access.', 'Request access'],
  }[t] as [typeof Inbox, string, string, string]
  const I = m[0]
  return (
    <div className="p-5">
      <Tabs label="State type" value={t} onChange={setT} tabs={[{ id: 'empty', label: 'Empty' }, { id: 'noresults', label: 'No results' }, { id: 'error', label: 'Error' }, { id: 'permission', label: 'Permission' }]} />
      <div className="flex flex-col items-center py-12 text-center">
        <span className={cx('mb-3 inline-flex size-14 items-center justify-center rounded-full', t === 'error' ? 'bg-error-container text-on-error-container' : 'bg-surface-container text-on-surface-variant')}>
          <I size={28} aria-hidden />
        </span>
        <p className="font-semibold">{m[1]}</p>
        <p className="mt-1 max-w-xs text-sm text-on-surface-variant">{m[2]}</p>
        <Button className="mt-4" variant={t === 'error' ? 'outlined' : 'primary'} onClick={() => s.toast(`${m[3]} (example)`)}>
          {m[3]}
        </Button>
      </div>
    </div>
  )
}

function NotificationsExample() {
  const [items, setItems] = useState([
    { id: 1, t: 'GDS-142 needs design review', read: false, kind: 'Reviews' },
    { id: 2, t: 'v1.1.0 release branch created', read: false, kind: 'Releases' },
    { id: 3, t: 'Contrast issue on Select (dark)', read: true, kind: 'Quality' },
  ])
  const [f, setF] = useState('All')
  const list = items.filter((i) => f === 'All' || (f === 'Unread' ? !i.read : i.kind === f))
  return (
    <div className="grid gap-4 p-5 @3xl:grid-cols-[1fr_260px]">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {['All', 'Unread', 'Reviews', 'Releases'].map((x) => (
            <Chip key={x} selected={f === x} onClick={() => setF(x)}>
              {x}
            </Chip>
          ))}
          <span className="flex-1" />
          <Button variant="text" size="sm" onClick={() => setItems(items.map((i) => ({ ...i, read: true })))}>
            Mark all read
          </Button>
        </div>
        <ul className="divide-y divide-outline-variant rounded-md border border-outline-variant bg-surface-lowest">
          {list.map((i) => (
            <li key={i.id} className="flex items-center gap-3 px-4 py-3">
              <span className={cx('size-2 rounded-full', i.read ? 'bg-transparent' : 'bg-primary')} aria-hidden />
              <span className={cx('flex-1 text-sm', !i.read && 'font-medium')}>{i.t}</span>
              <Button variant="text" size="sm" onClick={() => setItems(items.map((x) => (x.id === i.id ? { ...x, read: !x.read } : x)))}>
                {i.read ? 'Mark unread' : 'Mark read'}
              </Button>
            </li>
          ))}
          {!list.length && <li className="px-4 py-6 text-center text-sm text-on-surface-variant">You’re all caught up.</li>}
        </ul>
      </div>
      <Card className="flex flex-col gap-3 p-4">
        <p className="text-sm font-semibold">Preferences</p>
        <LSwitch label="Email digest" initial />
        <LSwitch label="Review requests" initial />
        <LSwitch label="Release notes" />
      </Card>
    </div>
  )
}

function MultiStepExample() {
  const steps = ['Organisation', 'Brand', 'Products', 'Review']
  const [i, setI] = useState(0)
  const [name, setName] = useState('')
  const [err, setErr] = useState<string | undefined>()
  const s = useStore()
  const next = () => {
    if (i === 0 && !name.trim()) return setErr('Enter an organisation name to continue.')
    setErr(undefined)
    if (i === steps.length - 1) {
      s.toast(`${name} created (example only)`, 'success')
      setI(0)
      setName('')
      return
    }
    setI(i + 1)
  }
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 p-5">
      <ol className="flex gap-2">
        {steps.map((st, k) => (
          <li key={st} className="flex-1">
            <span className={cx('block h-1 rounded-full', k <= i ? 'bg-primary' : 'bg-outline-variant')} />
            <span className={cx('mt-1.5 hidden text-xs @md:block', k === i ? 'font-semibold' : 'text-on-surface-variant')}>{st}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-on-surface-variant @md:hidden">
        Step {i + 1} of {steps.length}: {steps[i]}
      </p>
      <div className="min-h-32">
        {i === 0 && <TextField label="Organisation name" required value={name} onChange={setName} error={err} />}
        {i === 1 && <div className="grid gap-3 @md:grid-cols-2"><LText label="Primary color" initial="#1F5FBF" /><LSelect label="Font" initial="Poppins" options={['Poppins', 'Inter', 'Roboto', 'Manrope']} /></div>}
        {i === 2 && <div className="flex flex-col gap-2"><LCheck label="Customer Portal" initial /><LCheck label="Internal Admin" /></div>}
        {i === 3 && <p className="text-sm">Create <strong>{name || 'Untitled'}</strong> with 1 product and the default theme?</p>}
      </div>
      <div className="flex justify-between">
        <Button variant="text" disabled={i === 0} onClick={() => setI(i - 1)}>
          Back
        </Button>
        <Button onClick={next}>{i === steps.length - 1 ? 'Create organisation' : 'Continue'}</Button>
      </div>
    </div>
  )
}

const P = (id: string, Example: () => ReactNode, name: string, context: string, anatomy: string[], behaviour: string[], responsive: [string, string, string]): Pattern => ({ id, name, context, anatomy, behaviour, responsive, Example })

const GROUPS: Record<string, { title: string; description: string; patterns: Pattern[] }> = {
  forms: {
    title: 'Forms & Validation',
    description: 'Collect information with clear labels, timely validation and recoverable errors.',
    patterns: [
      P('validation', FormValidationExample, 'Form validation', 'Any form where users submit data that must meet rules.', ['Error summary (on submit)', 'Labelled fields', 'Inline error text', 'Primary submit action', 'Reset / cancel'], ['Validate on submit first; then validate fields on change.', 'Error summary receives focus and links to each field.', 'Never clear user input on error.'], ['Two-column grid for related short fields.', 'Two columns collapse at < 512px container.', 'Single column; actions full width.']),
      P('login', LoginExample, 'Login & authentication', 'Entry point to any product. Supports password and SSO.', ['Brand mark', 'Title with product name', 'Email + password fields', 'Remember me & recovery link', 'Primary + SSO actions'], ['Show/hide password and paste must be allowed.', 'Errors never reveal whether the account exists.', 'Loading state blocks double submission.'], ['Centered card on tinted surface.', 'Same card, reduced padding.', 'Card fills width; 16px margins.']),
    ],
  },
  search: {
    title: 'Search & Filtering',
    description: 'Help users narrow large sets quickly and understand what is applied.',
    patterns: [
      P('search', SearchFilterExample, 'Search & filtering', 'Lists of 20+ records where users look for specific items.', ['Search field', 'Filter controls (select, chips)', 'Active filter summary & clear all', 'Result count (live region)', 'Results / no-results state'], ['Filters apply instantly; no Apply button for < 5 filters.', 'Result count is announced politely.', 'Clear all resets every filter and the query.'], ['Search and filters inline.', 'Filters wrap below search.', 'Filters in a bottom sheet; results single column.']),
      P('progressive', ProgressiveExample, 'Progressive disclosure', 'Forms or settings with rarely used advanced options.', ['Primary fields', 'Disclosure trigger with aria-expanded', 'Advanced section', 'Primary action'], ['Advanced section is collapsed by default.', 'State persists while the user remains on the page.', 'Never hide required fields.'], ['Inline expand.', 'Inline expand.', 'Inline expand; consider a separate step.']),
    ],
  },
  tables: {
    title: 'Data Tables',
    description: 'Scan, compare, sort and act on structured records.',
    patterns: [
      P('table', () => <div className="p-5"><ComponentPreview id="data-table" variant="" size="md" state="Default" /></div>, 'Data table interaction', 'Comparing records across consistent attributes.', ['Column headers with sort', 'Rows with status', 'Density from product theme', 'Footer metadata'], ['Click a header to sort; click again to reverse.', 'aria-sort reflects sort state.', 'Row hover uses table.row.hover token.'], ['All columns visible.', 'Horizontal scroll inside container.', 'Switch to a stacked card list for > 4 columns.']),
      P('bulk', () => <div className="p-5"><ComponentPreview id="advanced-data-table" variant="" size="md" state="Default" /></div>, 'Bulk selection', 'Applying the same action to many records.', ['Select-all checkbox (tri-state)', 'Row checkboxes', 'Contextual bulk action bar', 'Clear selection'], ['Bulk bar appears when ≥ 1 row is selected.', 'Destructive actions confirm or offer Undo.', 'Selection count is always visible.'], ['Bar replaces table toolbar.', 'Bar replaces table toolbar.', 'Bar docks to bottom of screen.']),
    ],
  },
  dashboards: {
    title: 'Dashboards',
    description: 'Summaries that lead users to the detail they need next.',
    patterns: [
      P('dashboard', DashboardExample, 'Dashboard navigation', 'Product home pages with KPIs and entry points.', ['Navigation rail / bottom bar', 'Top app bar', 'KPI cards', 'Primary chart widget', 'Secondary widget'], ['KPIs link to filtered detail views.', 'Widgets load independently with skeletons.', 'Date range applies to all widgets.'], ['Rail + 4-column KPI grid.', 'Rail + 2-column grid.', 'Bottom navigation + single column.']),
    ],
  },
  states: {
    title: 'Empty & Error States',
    description: 'Explain what happened and offer a clear next step.',
    patterns: [
      P('states', StatesExample, 'Empty and error states', 'Whenever a view has no content, fails to load or is restricted.', ['Icon', 'Title', 'Explanation', 'Single recovery action'], ['Errors preserve the user’s work.', 'Use plain language; include an error code for support.', 'One primary action only.'], ['Centered in content area.', 'Centered in content area.', 'Centered; action full width.']),
      P('notifications', NotificationsExample, 'Notification management', 'Central inbox for system and workflow notifications.', ['Filters', 'Notification list with read state', 'Bulk mark read', 'Preferences panel'], ['Unread indicator uses color plus weight, not color alone.', 'Preferences take effect immediately.', 'Empty filter shows “all caught up”.'], ['List + preferences side by side.', 'Preferences below list.', 'Preferences on a separate screen.']),
    ],
  },
  workflows: {
    title: 'Multi-step Workflows',
    description: 'Break complex tasks into manageable, reviewable steps.',
    patterns: [
      P('multistep', MultiStepExample, 'Multi-step process', 'Tasks with 3–7 logical stages, such as onboarding a new organisation.', ['Progress indicator', 'Step content', 'Back / Continue actions', 'Review step'], ['Validate each step before continuing.', 'Back never loses entered data.', 'Final step summarises before commit.'], ['Labelled progress segments.', 'Labelled segments.', 'Compact “Step X of Y” text.']),
      P('approval', () => <div className="grid gap-6 p-5 @2xl:grid-cols-2"><ComponentPreview id="approval-panel" variant="" size="md" state="Default" /><ComponentPreview id="timeline" variant="" size="md" state="Default" /></div>, 'Approval workflow', 'Governed changes requiring sign-off from multiple reviewers.', ['Summary & status', 'Review checklist', 'Decision rationale', 'Approve / reject / request changes', 'Audit timeline'], ['Rationale is required for reject and request changes.', 'Every decision is logged with actor and time.', 'Approvers cannot approve their own request.'], ['Panel beside timeline.', 'Stacked.', 'Stacked; actions in sticky footer.']),
    ],
  },
}

const VIEWPORTS = { desktop: '100%', tablet: '768px', mobile: '375px' } as const

function PatternBlock({ p }: { p: Pattern }) {
  const [vp, setVp] = useState<keyof typeof VIEWPORTS>('desktop')
  return (
    <Panel title={p.name} description={p.context} action={<Segmented label="Viewport" size="sm" value={vp} onChange={setVp} options={[{ id: 'desktop', label: 'Desktop', icon: Monitor }, { id: 'tablet', label: 'Tablet', icon: Tablet }, { id: 'mobile', label: 'Mobile', icon: Smartphone }]} />}>
      <div className="checker overflow-x-auto rounded-md border border-outline-variant p-3">
        <div className="@container mx-auto overflow-hidden rounded-md border border-outline-variant bg-surface shadow-e1 transition-[max-width] duration-400" style={{ maxWidth: VIEWPORTS[vp] }}>
          <p.Example />
        </div>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <div>
          <h3 className="mb-2 text-sm font-semibold">Anatomy</h3>
          <ol className="list-decimal space-y-1 pl-5 text-[13px] text-on-surface-variant">{p.anatomy.map((a) => <li key={a}>{a}</li>)}</ol>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold">Behaviour</h3>
          <ul className="list-disc space-y-1 pl-5 text-[13px] text-on-surface-variant">{p.behaviour.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold">Responsive</h3>
          <dl className="space-y-1 text-[13px]">
            {(['Desktop', 'Tablet', 'Mobile'] as const).map((d, i) => (
              <div key={d} className="flex gap-2">
                <dt className="w-16 shrink-0 font-medium">{d}</dt>
                <dd className="text-on-surface-variant">{p.responsive[i]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Panel>
  )
}

/* ---------- Templates ---------- */

const W = ({ className }: { className?: string }) => <div className={cx('rounded-xs bg-surface-highest', className)} />

const TEMPLATES = [
  { id: 'analytics', name: 'Analytics Dashboard', use: 'Executive and operational reporting.', components: ['KPI Card', 'Chart', 'Dashboard Widget', 'Tabs'], wire: <div className="grid h-full grid-cols-4 gap-1.5"><W className="h-6" /><W className="h-6" /><W className="h-6" /><W className="h-6" /><W className="col-span-3 h-16" /><W className="h-16" /><W className="col-span-4 h-8" /></div> },
  { id: 'listing', name: 'Data Listing', use: 'Browse, filter and act on records.', components: ['Filter Builder', 'Advanced Data Table', 'Bulk Action Bar', 'Pagination'], wire: <div className="flex h-full flex-col gap-1.5"><div className="flex gap-1.5"><W className="h-4 flex-1" /><W className="h-4 w-10" /></div>{[0, 1, 2, 3, 4].map((i) => <W key={i} className="h-3.5" />)}</div> },
  { id: 'detail', name: 'Detail Page', use: 'Single record with related information.', components: ['Breadcrumbs', 'Tabs', 'Card', 'Activity Feed'], wire: <div className="grid h-full grid-cols-3 gap-1.5"><W className="col-span-3 h-5" /><W className="col-span-2 h-20" /><W className="h-20" /></div> },
  { id: 'form', name: 'Form Page', use: 'Create or edit structured data.', components: ['Text Field', 'Select', 'Date Picker', 'Button'], wire: <div className="mx-auto flex h-full w-2/3 flex-col gap-1.5"><W className="h-4" /><W className="h-4" /><div className="flex gap-1.5"><W className="h-4 flex-1" /><W className="h-4 flex-1" /></div><W className="h-8" /><W className="ml-auto h-4 w-12 bg-primary" /></div> },
  { id: 'settings', name: 'Settings Page', use: 'Preferences grouped into sections.', components: ['Sidebar', 'Switch', 'List', 'Divider'], wire: <div className="grid h-full grid-cols-4 gap-1.5"><W className="h-full" /><div className="col-span-3 flex flex-col gap-1.5">{[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-1.5"><W className="h-4 flex-1" /><W className="h-4 w-6 rounded-full bg-primary/60" /></div>)}</div></div> },
  { id: 'admin', name: 'Admin Console', use: 'Manage users, roles and system configuration.', components: ['App Navigation', 'Data Table', 'Dialog', 'Status Indicator'], wire: <div className="grid h-full grid-cols-5 gap-1.5"><W className="h-full" /><div className="col-span-4 flex flex-col gap-1.5"><W className="h-5" /><W className="h-full" /></div></div> },
  { id: 'workflow', name: 'Workflow Management', use: 'Track items through stages.', components: ['Stepper', 'Card', 'Approval Panel', 'Timeline'], wire: <div className="grid h-full grid-cols-4 gap-1.5">{[0, 1, 2, 3].map((i) => <div key={i} className="flex flex-col gap-1.5 rounded-xs bg-surface-container p-1"><W className="h-4" /><W className="h-4" />{i < 2 && <W className="h-4" />}</div>)}</div> },
]

function TemplatesPage() {
  const [open, setOpen] = useState<(typeof TEMPLATES)[number] | null>(null)
  const s = useStore()
  return (
    <>
      <PageHeader title="Page templates" description="Starting layouts assembled from global components. Templates define structure; product themes define appearance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TEMPLATES.map((t) => (
          <Card key={t.id} className="flex flex-col overflow-hidden">
            <div className="h-36 border-b border-outline-variant bg-surface-container-low p-4">{t.wire}</div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <h3 className="font-semibold">{t.name}</h3>
              <p className="text-sm text-on-surface-variant">{t.use}</p>
              <div className="flex flex-wrap gap-1">
                {t.components.map((c) => (
                  <Badge key={c}>{c}</Badge>
                ))}
              </div>
              <div className="mt-auto flex gap-2 pt-2">
                <Button variant="outlined" size="sm" icon={Eye} onClick={() => setOpen(t)}>
                  Preview
                </Button>
                <Button variant="text" size="sm" icon={LayoutTemplate} onClick={() => s.toast(`${t.name} template link copied`)}>
                  Use template
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Dialog open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ''} description={open?.use} width={760} actions={<Button onClick={() => setOpen(null)}>Close</Button>}>
        {open && (
          <>
            <div className="h-72 rounded-md border border-outline-variant bg-surface-container-low p-6">{open.wire}</div>
            <p className="mt-4 text-sm font-semibold">Components used</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {open.components.map((c) => (
                <Badge key={c} tone="primary">
                  {c}
                </Badge>
              ))}
            </div>
          </>
        )}
      </Dialog>
    </>
  )
}

export default function PatternsPage({ id }: { id: string }) {
  const s = useStore()
  if (id === 'templates') return <TemplatesPage />
  const g = GROUPS[id] ?? GROUPS.forms
  return (
    <>
      <PageHeader title={g.title} description={g.description} meta={<span className="inline-flex items-center gap-2 text-xs text-on-surface-variant"><Avatar name={s.org.name} size={20} /> Examples render with {s.product.name} theme</span>} />
      <div className="flex flex-col gap-6">
        {g.patterns.map((p) => (
          <PatternBlock key={p.id} p={p} />
        ))}
      </div>
    </>
  )
}
