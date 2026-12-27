import { useEffect, useState } from 'react'
import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { CONTRIBUTION_TYPES, PRIORITIES, TEAM, type ContributionType, type Priority } from '../data/governance'
import { Button, Chip, Dialog, SelectField, TextField, Progress, cx } from '../ui/gds'
import { isHex } from '../lib/color'

export function NewContributionDialog({ open, onClose, presetType = 'New component' }: { open: boolean; onClose: () => void; presetType?: ContributionType }) {
  const s = useStore()
  const allProducts = s.orgs.filter((o) => !o.baseline).flatMap((o) => o.products.map((p) => p.name))
  const blank = { title: '', type: presetType, description: '', justification: '', team: s.product.name, products: [s.product.name] as string[], references: '', priority: 'Medium' as Priority, owner: TEAM[0] }
  const [f, setF] = useState(blank)
  const [tried, setTried] = useState(false)
  useEffect(() => {
    if (open) {
      setF({ ...blank, type: presetType })
      setTried(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, presetType])
  const errs = {
    title: !f.title.trim() ? 'Enter a request title.' : f.title.length < 6 ? 'Use at least 6 characters.' : undefined,
    description: !f.description.trim() ? 'Describe the change you are proposing.' : undefined,
    justification: !f.justification.trim() ? 'Explain the business or user need.' : undefined,
    products: f.products.length === 0 ? 'Select at least one impacted product.' : undefined,
  }
  const valid = !Object.values(errs).some(Boolean)
  const submit = () => {
    setTried(true)
    if (!valid) return
    const max = Math.max(...s.contributions.map((c) => Number(c.id.split('-')[1]) || 0))
    const id = `GDS-${max + 1}`
    const today = new Date().toISOString().slice(0, 10)
    s.set('contributions', (c) => [{ ...f, id, stage: 'Request', decision: 'Open', rationale: '', created: today, updated: today }, ...c])
    s.logActivity({ kind: 'submission', text: `submitted "${f.title}"`, actor: 'Alex Morgan' })
    s.toast(`${id} submitted for triage`, 'success', { label: 'View', onClick: () => navigate('ops/contributions') })
    onClose()
  }
  const e = (k: keyof typeof errs) => (tried ? errs[k] : undefined)
  return (
    <Dialog
      open={open}
      onClose={onClose}
      width={640}
      title="Submit contribution"
      description="Requests enter Triage, then Design, Accessibility and Engineering review before approval."
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Submit request</Button>
        </>
      }
    >
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(ev) => (ev.preventDefault(), submit())} noValidate>
        <TextField className="sm:col-span-2" label="Request title" required value={f.title} onChange={(v) => setF({ ...f, title: v })} error={e('title')} placeholder="e.g. Add inline editing to Data Table" />
        <SelectField label="Request type" value={f.type} onChange={(v) => setF({ ...f, type: v })} options={CONTRIBUTION_TYPES} />
        <SelectField label="Priority" value={f.priority} onChange={(v) => setF({ ...f, priority: v })} options={PRIORITIES} />
        <TextField className="sm:col-span-2" label="Description" required multiline value={f.description} onChange={(v) => setF({ ...f, description: v })} error={e('description')} helper="What should change? Include states, variants and behaviour." />
        <TextField className="sm:col-span-2" label="Business justification" required multiline rows={2} value={f.justification} onChange={(v) => setF({ ...f, justification: v })} error={e('justification')} />
        <TextField label="Requesting team" value={f.team} onChange={(v) => setF({ ...f, team: v })} />
        <SelectField label="Owner" value={f.owner} onChange={(v) => setF({ ...f, owner: v })} options={TEAM} />
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-[13px] font-medium text-on-surface-variant">
            Impacted products <span className="text-error">*</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {allProducts.map((p) => (
              <Chip key={p} selected={f.products.includes(p)} onClick={() => setF({ ...f, products: f.products.includes(p) ? f.products.filter((x) => x !== p) : [...f.products, p] })}>
                {p}
              </Chip>
            ))}
          </div>
          {e('products') && <p className="mt-1 text-xs text-error" role="alert">{e('products')}</p>}
        </fieldset>
        <TextField className="sm:col-span-2" label="Screenshots or references" value={f.references} onChange={(v) => setF({ ...f, references: v })} helper="Paste links to frames, tickets or research. File attachments are not stored in this prototype." />
      </form>
    </Dialog>
  )
}

export function AddTokenDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore()
  const [f, setF] = useState({ token: '', layer: 'Semantic' as 'Primitive' | 'Semantic' | 'Component', value: '', description: '' })
  const [tried, setTried] = useState(false)
  useEffect(() => {
    if (open) {
      setF({ token: '', layer: 'Semantic', value: '', description: '' })
      setTried(false)
    }
  }, [open])
  const nameOk = /^[a-z]+(\.[a-z0-9-]+)+$/.test(f.token)
  const dup = s.customTokens.some((t) => t.token === f.token)
  const errs = {
    token: !f.token ? 'Enter a token name.' : !nameOk ? 'Use lowercase dot notation, e.g. color.brand-accent.' : dup ? 'A token with this name already exists.' : undefined,
    value: !f.value.trim() ? 'Enter a value or reference.' : f.token.startsWith('color.') && !isHex(f.value) && !f.value.startsWith('{') ? 'Color tokens need a hex value (#RRGGBB) or {reference}.' : undefined,
  }
  const submit = () => {
    setTried(true)
    if (errs.token || errs.value) return
    s.set('customTokens', (t) => [{ ...f, value: isHex(f.value) && !f.value.startsWith('#') ? '#' + f.value : f.value, created: new Date().toISOString().slice(0, 10) }, ...t])
    s.logActivity({ kind: 'token', text: `added token ${f.token} (draft)`, actor: 'Alex Morgan' })
    s.toast(`${f.token} added as draft token`, 'success', { label: 'View', onClick: () => navigate('foundations/color') })
    onClose()
  }
  const swatch = isHex(f.value) ? (f.value.startsWith('#') ? f.value : '#' + f.value) : undefined
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add design token"
      description="New tokens are saved as drafts and require approval before release."
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Add token</Button>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={(e) => (e.preventDefault(), submit())} noValidate>
        <TextField label="Token name" required value={f.token} onChange={(v) => setF({ ...f, token: v.trim() })} error={tried ? errs.token : undefined} helper="Format: category.role-modifier" placeholder="color.brand-accent" />
        <SelectField label="Layer" value={f.layer} onChange={(v) => setF({ ...f, layer: v })} options={['Primitive', 'Semantic', 'Component']} />
        <TextField label="Value" required value={f.value} onChange={(v) => setF({ ...f, value: v })} error={tried ? errs.value : undefined} placeholder="#1F5FBF or {color.primary}" trailing={swatch ? <span className="size-5 rounded-xs border border-outline-variant" style={{ background: swatch }} /> : undefined} />
        <TextField label="Usage description" multiline rows={2} value={f.description} onChange={(v) => setF({ ...f, description: v })} />
      </form>
    </Dialog>
  )
}

const AUDIT_STEPS = ['Scanning component usage', 'Checking token references', 'Running automated contrast checks', 'Comparing design specs to code props', 'Compiling report']

export function RunAuditDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore()
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!open) return
    setStep(0)
    const t = setInterval(() => setStep((x) => (x >= AUDIT_STEPS.length ? x : x + 1)), 650)
    return () => clearInterval(t)
  }, [open])
  const done = step >= AUDIT_STEPS.length
  useEffect(() => {
    if (done && open) s.logActivity({ kind: 'approved', text: `ran design audit on ${s.product.name}`, actor: 'Alex Morgan' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Design audit · ${s.product.name}`}
      description="Simulated audit against sample data. Automated checks cannot confirm full WCAG conformance."
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Close
          </Button>
          <Button disabled={!done} onClick={() => (navigate('quality/qa'), onClose())}>
            Open Design QA
          </Button>
        </>
      }
    >
      <Progress value={(Math.min(step, AUDIT_STEPS.length) / AUDIT_STEPS.length) * 100} label="Audit progress" className="mb-4" />
      <ul className="flex flex-col gap-2.5">
        {AUDIT_STEPS.map((st, i) => (
          <li key={st} className={cx('flex items-center gap-3 text-sm', i > step && 'text-on-surface-variant')}>
            {i < step ? <CheckCircle2 size={18} className="text-success" aria-hidden /> : i === step ? <Loader2 size={18} className="animate-spin text-primary" aria-hidden /> : <span className="size-[18px] rounded-full border-2 border-outline-variant" aria-hidden />}
            {st}
          </li>
        ))}
      </ul>
      {done && (
        <div className="animate-fade-up mt-5 grid grid-cols-3 gap-3 rounded-lg bg-surface-container p-4 text-center">
          <div>
            <p className="text-2xl font-semibold text-success">{s.product.componentsUsed - 7}</p>
            <p className="text-xs text-on-surface-variant">Components aligned</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-warning">5</p>
            <p className="text-xs text-on-surface-variant">Token drifts</p>
          </div>
          <div>
            <p className="flex items-center justify-center gap-1 text-2xl font-semibold text-error">
              <AlertTriangle size={18} aria-hidden />2
            </p>
            <p className="text-xs text-on-surface-variant">Contrast failures</p>
          </div>
        </div>
      )}
    </Dialog>
  )
}
