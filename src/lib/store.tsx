import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ORGANISATIONS, type Organisation, type Product } from '../data/themes'
import { COMPONENTS, type ComponentDef, type Lifecycle } from '../data/components'
import { SEED_ACTIVITY, SEED_CONTRIBUTIONS, SEED_NOTIFICATIONS, type ActivityItem, type Contribution, type Notification } from '../data/governance'
import { resolveTheme, themeToCssVars, type ResolvedTheme } from './theme'

export type CustomToken = { token: string; value: string; layer: 'Primitive' | 'Semantic' | 'Component'; description: string; created: string }

type Persisted = {
  dark: boolean
  orgId: string
  productId: string
  workspace: string
  orgs: Organisation[]
  contributions: Contribution[]
  statusOverrides: Record<string, Lifecycle>
  customTokens: CustomToken[]
  notifications: Notification[]
  activity: ActivityItem[]
  checks: Record<string, boolean>
  fontV2?: boolean
  m3?: boolean
}

const KEY = 'gds-workspace-v1'

const DEFAULTS: Persisted = {
  dark: false,
  orgId: 'baseline',
  productId: 'reference',
  workspace: 'GDS Core',
  orgs: ORGANISATIONS,
  contributions: SEED_CONTRIBUTIONS,
  statusOverrides: {},
  customTokens: [],
  notifications: SEED_NOTIFICATIONS,
  activity: SEED_ACTIVITY,
  checks: {},
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      // One-time migration: Poppins became the default font for every organisation.
      if (!saved.fontV2 && Array.isArray(saved.orgs)) saved.orgs = saved.orgs.map((o: Organisation) => ({ ...o, font: 'Poppins' }))
      // Material 3 migration: add the baseline reference theme and make it the active theme.
      if (!saved.m3 && Array.isArray(saved.orgs)) {
        if (!saved.orgs.some((o: Organisation) => o.id === 'baseline')) saved.orgs = [ORGANISATIONS[0], ...saved.orgs]
        saved.orgId = 'baseline'
        saved.productId = 'reference'
      }
      return { ...DEFAULTS, ...saved, fontV2: true, m3: true }
    }
  } catch {}
  return DEFAULTS
}

export type Toast = { id: number; message: string; tone: 'default' | 'success' | 'error'; action?: { label: string; onClick: () => void } }

type Ctx = Persisted & {
  set: <K extends keyof Persisted>(key: K, value: Persisted[K] | ((prev: Persisted[K]) => Persisted[K])) => void
  org: Organisation
  product: Product
  theme: ResolvedTheme
  components: ComponentDef[]
  selectOrg: (id: string) => void
  selectProduct: (id: string) => void
  updateOrg: (id: string, patch: Partial<Organisation>) => void
  updateProduct: (orgId: string, productId: string, patch: Partial<Product>) => void
  logActivity: (item: Omit<ActivityItem, 'id' | 'time'>) => void
  toast: (message: string, tone?: Toast['tone'], action?: Toast['action']) => void
  toasts: Toast[]
  dismissToast: (id: number) => void
  reset: () => void
  paletteOpen: boolean
  setPaletteOpen: (v: boolean) => void
}

const StoreContext = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [paletteOpen, setPaletteOpen] = useState(false)
  const toastId = useRef(0)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {}
  }, [state])

  const set: Ctx['set'] = useCallback((key, value) => {
    setState((s) => ({ ...s, [key]: typeof value === 'function' ? (value as (p: unknown) => unknown)(s[key]) : value }))
  }, [])

  const org = state.orgs.find((o) => o.id === state.orgId) ?? state.orgs[0]
  const product = org.products.find((p) => p.id === state.productId) ?? org.products[0]
  const theme = useMemo(() => resolveTheme(org, product, state.dark), [org, product, state.dark])

  useEffect(() => {
    const root = document.documentElement
    for (const [k, v] of Object.entries(themeToCssVars(theme))) root.style.setProperty(k, v)
    root.classList.toggle('dark', state.dark)
    root.style.colorScheme = state.dark ? 'dark' : 'light'
  }, [theme, state.dark])

  const components = useMemo(
    () => COMPONENTS.map((c) => (state.statusOverrides[c.id] ? { ...c, status: state.statusOverrides[c.id] } : c)),
    [state.statusOverrides],
  )

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast: Ctx['toast'] = useCallback(
    (message, tone = 'default', action) => {
      const id = ++toastId.current
      setToasts((t) => [...t.slice(-2), { id, message, tone, action }])
      setTimeout(() => dismissToast(id), 4000)
    },
    [dismissToast],
  )

  const value: Ctx = {
    ...state,
    set,
    org,
    product,
    theme,
    components,
    selectOrg: (id) => {
      const o = state.orgs.find((x) => x.id === id)
      if (!o) return
      setState((s) => ({ ...s, orgId: id, productId: o.products[0].id }))
    },
    selectProduct: (id) => set('productId', id),
    updateOrg: (id, patch) => set('orgs', (orgs) => orgs.map((o) => (o.id === id ? { ...o, ...patch } : o))),
    updateProduct: (orgId, productId, patch) =>
      set('orgs', (orgs) =>
        orgs.map((o) => (o.id === orgId ? { ...o, products: o.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)) } : o)),
      ),
    logActivity: (item) => set('activity', (a) => [{ ...item, id: 'a' + Date.now(), time: 'Just now' }, ...a].slice(0, 30)),
    toast,
    toasts,
    dismissToast,
    reset: () => {
      setState(DEFAULTS)
      toast('Workspace reset to sample data', 'success')
    },
    paletteOpen,
    setPaletteOpen,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export function useCopy() {
  const { toast } = useStore()
  return (text: string, label?: string) => {
    const done = () => toast(`Copied ${label ?? text}`, 'success')
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => fallback(text, done))
    else fallback(text, done)
  }
}

function fallback(text: string, done: () => void) {
  const ta = document.createElement('textarea')
  ta.value = text
  document.body.appendChild(ta)
  ta.select()
  try {
    document.execCommand('copy')
  } catch {}
  ta.remove()
  done()
}
