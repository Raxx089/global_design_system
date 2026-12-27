export type ContributionType = 'New component' | 'Token change' | 'Component modification' | 'Product extension' | 'Bug report' | 'Documentation update'
export type Stage = 'Request' | 'Triage' | 'Design Review' | 'Accessibility Review' | 'Engineering Review' | 'Approval' | 'Release'
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical'
export type Decision = 'Open' | 'Approved' | 'Rejected' | 'Changes requested' | 'Released'

export const STAGES: Stage[] = ['Request', 'Triage', 'Design Review', 'Accessibility Review', 'Engineering Review', 'Approval', 'Release']
export const CONTRIBUTION_TYPES: ContributionType[] = ['New component', 'Token change', 'Component modification', 'Product extension', 'Bug report', 'Documentation update']
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical']

export type Contribution = {
  id: string
  title: string
  type: ContributionType
  description: string
  justification: string
  team: string
  products: string[]
  references: string
  priority: Priority
  owner: string
  stage: Stage
  decision: Decision
  rationale: string
  created: string
  updated: string
}

export const SEED_CONTRIBUTIONS: Contribution[] = [
  { id: 'GDS-142', title: 'Inline editable cell for Data Table', type: 'Component modification', description: 'Allow single-cell inline editing with save/cancel affordances and keyboard support.', justification: 'Claims adjusters edit 40+ rows per session; modal editing slows throughput.', team: 'Claims Management', products: ['Claims Management', 'Finance Platform'], references: 'figma://claims/inline-edit-explorations', priority: 'High', owner: 'Priya Nair', stage: 'Design Review', decision: 'Open', rationale: '', created: '2025-05-02', updated: '2025-05-14' },
  { id: 'GDS-139', title: 'Map Marker component', type: 'New component', description: 'Marker and cluster primitives for route and asset maps.', justification: 'Two products currently ship divergent custom markers.', team: 'Logistics Platform', products: ['Logistics Platform', 'Field Operations'], references: 'Product audit 2025-Q1, slide 14', priority: 'Medium', owner: 'Lucas Moreau', stage: 'Triage', decision: 'Open', rationale: '', created: '2025-04-28', updated: '2025-05-10' },
  { id: 'GDS-137', title: 'Increase outline-variant contrast in dark mode', type: 'Token change', description: 'Raise color.outline-variant from tone 30 to tone 35 in dark themes.', justification: 'Card boundaries are hard to perceive on low-quality displays.', team: 'Accessibility Guild', products: ['All products'], references: 'Contrast audit report #A-22', priority: 'High', owner: 'Sofia Lindqvist', stage: 'Accessibility Review', decision: 'Open', rationale: '', created: '2025-04-22', updated: '2025-05-12' },
  { id: 'GDS-133', title: 'Clinical density mode for Care Coordination', type: 'Product extension', description: 'Product-level compact density with 32px rows for dense task lists.', justification: 'Care teams need to scan 100+ tasks without scrolling.', team: 'Care Coordination', products: ['Care Coordination'], references: 'Research study CC-07', priority: 'Medium', owner: 'Kwame Mensah', stage: 'Engineering Review', decision: 'Open', rationale: '', created: '2025-04-15', updated: '2025-05-09' },
  { id: 'GDS-131', title: 'Date Picker range announces incorrectly', type: 'Bug report', description: 'Screen readers announce only the start date when a range is selected.', justification: 'Blocks accessibility sign-off for Patient Portal.', team: 'Patient Portal', products: ['Patient Portal'], references: 'NVDA + Chrome recording', priority: 'Critical', owner: 'Mei Tanaka', stage: 'Approval', decision: 'Open', rationale: '', created: '2025-04-10', updated: '2025-05-13' },
  { id: 'GDS-128', title: 'Document Split Button keyboard model', type: 'Documentation update', description: 'Add arrow-key and Escape behaviour to Split Button guidance.', justification: 'Engineers implemented three different keyboard models.', team: 'Platform UI', products: ['Finance Platform', 'Supply Chain Management'], references: 'Design QA ticket QA-311', priority: 'Low', owner: 'Daniel Okafor', stage: 'Request', decision: 'Open', rationale: '', created: '2025-05-11', updated: '2025-05-11' },
  { id: 'GDS-124', title: 'Snackbar replaces Toast', type: 'Component modification', description: 'Deprecate Toast and migrate usage to Snackbar with action slot.', justification: 'Two overlapping components caused inconsistent notification behaviour.', team: 'Core Team', products: ['All products'], references: 'RFC-019', priority: 'Medium', owner: 'Aisha Rahman', stage: 'Release', decision: 'Released', rationale: 'Approved: consolidates feedback patterns and reduces maintenance. Migration guide published in v1.0.0.', created: '2025-02-02', updated: '2025-03-20' },
  { id: 'GDS-119', title: 'Custom gradient buttons for Analytics', type: 'Product extension', description: 'Gradient-filled primary buttons for marketing-style dashboards.', justification: 'Stakeholder preference for visual differentiation.', team: 'Analytics Dashboard', products: ['Analytics Dashboard'], references: 'Moodboard v2', priority: 'Low', owner: 'Mei Tanaka', stage: 'Approval', decision: 'Rejected', rationale: 'Rejected: alters global component structure and fails contrast on gradient midpoints. Use product accent override instead.', created: '2025-01-18', updated: '2025-02-01' },
]

export type ReleaseKind = 'major' | 'minor' | 'patch'
export type Release = {
  version: string
  kind: ReleaseKind
  date: string
  status: 'Released' | 'In progress' | 'Planned'
  title: string
  summary: string
  newComponents: string[]
  updated: string[]
  deprecated: string[]
  migration: string[]
  owner: string
}

export const RELEASES: Release[] = [
  {
    version: '2.0.0', kind: 'major', date: '2025-10-01', status: 'Planned', title: 'Breaking changes', owner: 'Aisha Rahman',
    summary: 'Token namespace restructure and removal of deprecated components.',
    newComponents: ['Data Grid', 'Time Picker'], updated: ['All components consume component-layer tokens'], deprecated: ['Toast (removed)', 'Legacy Panel (removed)', 'Legacy Filter Bar (removed)'],
    migration: ['Rename color.bg.* tokens to color.surface-* (codemod: gds-migrate tokens-v2).', 'Replace <Toast> with <Snackbar>; the action prop is now a slot.', 'Replace Legacy Panel with Responsive Panel; width prop becomes size="sm|md|lg".'],
  },
  {
    version: '1.1.1', kind: 'patch', date: '2025-07-08', status: 'Planned', title: 'Component fixes', owner: 'Daniel Okafor',
    summary: 'Accessibility and visual fixes from the Q2 audit.',
    newComponents: [], updated: ['Date Picker: range announcement (GDS-131)', 'Tabs: focus ring clipped in overflow', 'Select: dark mode outline contrast'], deprecated: [],
    migration: ['No action required. Patch is backward compatible.'],
  },
  {
    version: '1.1.0', kind: 'minor', date: '2025-06-24', status: 'In progress', title: 'New components', owner: 'Priya Nair',
    summary: 'Adds enterprise compositions and product density support.',
    newComponents: ['Filter Builder', 'Approval Panel', 'Split Button', 'Responsive Panel'], updated: ['Data Table: inline edit (GDS-142)', 'Chip: input variant'], deprecated: ['Legacy Filter Bar'],
    migration: ['Adopt Filter Builder where Legacy Filter Bar is used; both ship until 2.0.0.'],
  },
  {
    version: '1.0.0', kind: 'major', date: '2025-03-20', status: 'Released', title: 'Initial release', owner: 'Aisha Rahman',
    summary: 'First stable release of GDS foundations, 86 approved components and multi-brand theming.',
    newComponents: ['Button', 'Text Field', 'Data Table', 'Card', 'Dialog', 'Snackbar', '+80 more'], updated: [], deprecated: ['Toast', 'Legacy Panel'],
    migration: ['Install @gds/core and @gds/tokens.', 'Wrap the application in <GdsThemeProvider org="…" product="…">.', 'Replace product-local buttons and inputs with GDS equivalents.'],
  },
  {
    version: '0.9.0', kind: 'minor', date: '2025-02-10', status: 'Released', title: 'Release candidate', owner: 'Priya Nair',
    summary: 'Beta theming engine and component freeze.',
    newComponents: ['Navigation Rail', 'Stepper'], updated: ['Button: loading state'], deprecated: [], migration: ['Beta consumers should update theme config to the org/product schema.'],
  },
]

export type ActivityItem = { id: string; kind: 'submission' | 'token' | 'approved' | 'deprecated' | 'release'; text: string; actor: string; time: string }

export const SEED_ACTIVITY: ActivityItem[] = [
  { id: 'a1', kind: 'submission', text: 'submitted "Inline editable cell for Data Table"', actor: 'Priya Nair', time: '2h ago' },
  { id: 'a2', kind: 'token', text: 'updated color.outline-variant (dark) proposal', actor: 'Sofia Lindqvist', time: '5h ago' },
  { id: 'a3', kind: 'approved', text: 'approved Status Indicator v1.2.0', actor: 'Aisha Rahman', time: 'Yesterday' },
  { id: 'a4', kind: 'deprecated', text: 'deprecated Legacy Filter Bar', actor: 'Core Team', time: '2 days ago' },
  { id: 'a5', kind: 'release', text: 'started release v1.1.0', actor: 'Priya Nair', time: '3 days ago' },
  { id: 'a6', kind: 'submission', text: 'submitted "Map Marker component"', actor: 'Lucas Moreau', time: '4 days ago' },
]

export type Notification = { id: string; title: string; body: string; time: string; read: boolean; link: string }

export const SEED_NOTIFICATIONS: Notification[] = [
  { id: 'n1', title: 'Review requested', body: 'GDS-142 needs your design review.', time: '2h', read: false, link: 'ops/approvals' },
  { id: 'n2', title: 'Accessibility issue', body: 'Date Picker range announcement flagged as Critical.', time: '6h', read: false, link: 'quality/accessibility' },
  { id: 'n3', title: 'Release in progress', body: 'v1.1.0 release branch created.', time: '3d', read: false, link: 'ops/releases' },
  { id: 'n4', title: 'Contribution rejected', body: 'GDS-119 was rejected with rationale.', time: '1w', read: true, link: 'ops/contributions' },
]

export const TEAM = ['Priya Nair', 'Daniel Okafor', 'Mei Tanaka', 'Lucas Moreau', 'Aisha Rahman', 'Sofia Lindqvist', 'Kwame Mensah', 'Elena García']
