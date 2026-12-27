// Illustrative organisations and products. Brand inputs feed the theme engine (src/lib/theme.ts).

export type FontFamily = 'Poppins' | 'Inter' | 'Roboto' | 'Manrope'
export type Density = 'comfortable' | 'compact'

export type ProductOverrides = {
  /** Approved override: product accent replaces brand primary. Must pass contrast guardrails. */
  primary?: string
  /** Approved override: radius base within 0–16px. */
  radius?: number
  density?: Density
}

export type Product = {
  id: string
  name: string
  description: string
  overrides: ProductOverrides
  adoption: number
  componentsUsed: number
  owner: string
}

export type Organisation = {
  id: string
  name: string
  label: string
  description: string
  primary: string
  secondary: string
  tertiary: string
  font: FontFamily
  radius: number
  monogram: string
  /** Uses the canonical Material 3 baseline scheme instead of a generated one. */
  baseline?: boolean
  products: Product[]
}

export const ORGANISATIONS: Organisation[] = [
  {
    id: 'baseline',
    label: 'Global baseline',
    name: 'GDS Baseline (Material 3)',
    description: 'Reference theme using the Material Design 3 baseline scheme. All brand themes are generated from the same rules.',
    primary: '#6750A4',
    secondary: '#625B71',
    tertiary: '#7D5260',
    font: 'Poppins',
    radius: 12,
    monogram: 'M3',
    baseline: true,
    products: [{ id: 'reference', name: 'Reference Library', description: 'Canonical component rendering used for documentation and QA.', overrides: {}, adoption: 100, componentsUsed: 86, owner: 'Core Team' }],
  },
  {
    id: 'org-a',
    label: 'Organisation A',
    name: 'Northwind Financial',
    description: 'Blue and neutral professional brand for regulated financial products.',
    primary: '#1F5FBF',
    secondary: '#56627A',
    tertiary: '#6A5AA8',
    font: 'Poppins',
    radius: 8,
    monogram: 'NW',
    products: [
      { id: 'finance', name: 'Finance Platform', description: 'Ledger, payments and reconciliation workspace.', overrides: {}, adoption: 92, componentsUsed: 74, owner: 'Priya Nair' },
      { id: 'claims', name: 'Claims Management', description: 'Claims intake, triage and settlement tooling.', overrides: { primary: '#0B6E99' }, adoption: 81, componentsUsed: 61, owner: 'Daniel Okafor' },
      { id: 'analytics', name: 'Analytics Dashboard', description: 'Executive reporting and portfolio insights.', overrides: { density: 'compact' }, adoption: 76, componentsUsed: 48, owner: 'Mei Tanaka' },
    ],
  },
  {
    id: 'org-b',
    label: 'Organisation B',
    name: 'Violet Freight Co.',
    description: 'Purple and charcoal brand for logistics and operations software.',
    primary: '#6B3FC4',
    secondary: '#45464F',
    tertiary: '#A8457A',
    font: 'Poppins',
    radius: 12,
    monogram: 'VF',
    products: [
      { id: 'logistics', name: 'Logistics Platform', description: 'Fleet tracking, dispatch and route planning.', overrides: {}, adoption: 68, componentsUsed: 55, owner: 'Lucas Moreau' },
      { id: 'supply', name: 'Supply Chain Management', description: 'Supplier, inventory and procurement workflows.', overrides: { radius: 8 }, adoption: 59, componentsUsed: 42, owner: 'Aisha Rahman' },
    ],
  },
  {
    id: 'org-c',
    label: 'Organisation C',
    name: 'Evergreen Health',
    description: 'Teal and green brand for patient and care-team applications.',
    primary: '#00796B',
    secondary: '#3B7D3F',
    tertiary: '#3F6596',
    font: 'Poppins',
    radius: 16,
    monogram: 'EH',
    products: [
      { id: 'patient', name: 'Patient Portal', description: 'Appointments, records and secure messaging.', overrides: {}, adoption: 71, componentsUsed: 39, owner: 'Sofia Lindqvist' },
      { id: 'care', name: 'Care Coordination', description: 'Care plans, tasks and team handoffs.', overrides: { density: 'compact' }, adoption: 64, componentsUsed: 44, owner: 'Kwame Mensah' },
    ],
  },
  {
    id: 'org-d',
    label: 'Organisation D',
    name: 'Harbor Energy',
    description: 'Orange and navy brand for field and asset operations.',
    primary: '#C2571A',
    secondary: '#1E3A5F',
    tertiary: '#5F6F2A',
    font: 'Poppins',
    radius: 4,
    monogram: 'HE',
    products: [{ id: 'field', name: 'Field Operations', description: 'Work orders, inspections and asset maintenance.', overrides: {}, adoption: 54, componentsUsed: 36, owner: 'Elena García' }],
  },
]

/** Properties a product team may override. Anything else is locked to the global system. */
export const OVERRIDE_POLICY = [
  { key: 'primary', label: 'Product accent color', allowed: true, rule: 'Must meet 4.5:1 against on-primary and 3:1 against surface.' },
  { key: 'radius', label: 'Corner radius base', allowed: true, rule: 'Range 0–16px. Scale ratios stay fixed.' },
  { key: 'density', label: 'Density', allowed: true, rule: 'Comfortable or compact. Touch targets stay ≥ 24px.' },
  { key: 'structure', label: 'Component anatomy & slots', allowed: false, rule: 'Locked. Request a Product Extension via Contributions.' },
  { key: 'semantics', label: 'Semantic status colors', allowed: false, rule: 'Locked to protect meaning across brands.' },
  { key: 'typescale', label: 'Type scale ratios', allowed: false, rule: 'Locked. Font family is set at organisation level.' },
  { key: 'motion', label: 'Motion tokens', allowed: false, rule: 'Locked to the global motion system.' },
]
