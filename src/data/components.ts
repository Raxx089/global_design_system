export type Lifecycle = 'Draft' | 'In Review' | 'Approved' | 'Deprecated' | 'Archived'
export type CategoryId = 'actions' | 'forms' | 'navigation' | 'data-display' | 'feedback' | 'layout' | 'advanced'

export type ComponentDef = {
  id: string
  name: string
  category: CategoryId
  description: string
  status: Lifecycle
  version: string
  owner: string
  usage: number // products using it (of 8)
  docs: number // documentation coverage %
  a11y: { automated: 'pass' | 'issues' | 'not-run'; manual: 'verified' | 'partial' | 'unverified' }
  related: string[]
  tags?: string[]
}

export const CATEGORIES: { id: CategoryId; name: string; description: string }[] = [
  { id: 'actions', name: 'Actions', description: 'Components that trigger an action or navigation.' },
  { id: 'forms', name: 'Forms & Inputs', description: 'Controls for entering and selecting data.' },
  { id: 'navigation', name: 'Navigation', description: 'Wayfinding between destinations and views.' },
  { id: 'data-display', name: 'Data Display', description: 'Present information, records and relationships.' },
  { id: 'feedback', name: 'Feedback', description: 'Communicate status, progress and outcomes.' },
  { id: 'layout', name: 'Layout', description: 'Structural primitives for composing screens.' },
  { id: 'advanced', name: 'Advanced Components', description: 'Enterprise compositions built from global primitives.' },
]

const OWNERS = ['Core Team', 'Forms Guild', 'Platform UI', 'Data Viz Guild', 'Enterprise UX']

type Seed = [id: string, name: string, description: string, status?: Lifecycle, related?: string[]]

const SEEDS: Record<CategoryId, Seed[]> = {
  actions: [
    ['button', 'Button', 'Triggers an action. Six emphasis variants map to the importance of the action.', 'Approved', ['icon-button', 'button-group', 'split-button', 'link']],
    ['icon-button', 'Icon Button', 'Compact action represented by an icon only. Requires an accessible label.', 'Approved', ['button', 'tooltip']],
    ['fab', 'Floating Action Button', 'The single most important constructive action on a screen.', 'Approved', ['button', 'icon-button']],
    ['button-group', 'Button Group', 'Groups related actions or a segmented single/multi selection.', 'Approved', ['button', 'tabs']],
    ['link', 'Link', 'Inline navigation to another page or resource.', 'Approved', ['button', 'breadcrumbs']],
    ['split-button', 'Split Button', 'A default action paired with a menu of related alternatives.', 'In Review', ['button', 'menu']],
  ],
  forms: [
    ['text-field', 'Text Field', 'Single-line text input with label, helper text and validation.', 'Approved', ['text-area', 'select', 'autocomplete']],
    ['text-area', 'Text Area', 'Multi-line text input for longer content.', 'Approved', ['text-field']],
    ['search', 'Search', 'Query input with clear action and optional suggestions.', 'Approved', ['autocomplete', 'global-search']],
    ['select', 'Select', 'Choose one option from a list of predefined values.', 'Approved', ['multi-select', 'autocomplete', 'radio']],
    ['multi-select', 'Multi-select', 'Choose several options; selections render as chips.', 'In Review', ['select', 'chip', 'checkbox']],
    ['checkbox', 'Checkbox', 'Select zero or more options, or toggle a single setting with confirmation.', 'Approved', ['switch', 'radio']],
    ['radio', 'Radio', 'Select exactly one option from a small visible set.', 'Approved', ['checkbox', 'select']],
    ['switch', 'Switch', 'Toggle a setting on or off with immediate effect.', 'Approved', ['checkbox']],
    ['slider', 'Slider', 'Select a value or range along a continuous or stepped track.', 'Approved', ['text-field']],
    ['date-picker', 'Date Picker', 'Select a single date or a date range.', 'In Review', ['time-picker', 'text-field']],
    ['time-picker', 'Time Picker', 'Select a time of day.', 'Draft', ['date-picker']],
    ['file-upload', 'File Upload', 'Attach files through drag and drop or browsing.', 'Approved', ['progress-bar']],
    ['autocomplete', 'Autocomplete', 'Text input with filtered suggestions as the user types.', 'Approved', ['search', 'select']],
  ],
  navigation: [
    ['app-navigation', 'App Navigation', 'Top-level navigation framework combining rail, sidebar and app bar.', 'Approved', ['sidebar', 'top-navigation']],
    ['sidebar', 'Sidebar', 'Persistent vertical navigation for desktop applications.', 'Approved', ['navigation-rail', 'app-navigation']],
    ['top-navigation', 'Top Navigation', 'Horizontal application bar with title, actions and search.', 'Approved', ['app-navigation', 'toolbar']],
    ['tabs', 'Tabs', 'Switch between related views at the same level of hierarchy.', 'Approved', ['button-group']],
    ['breadcrumbs', 'Breadcrumbs', 'Show the current location within a hierarchy.', 'Approved', ['link']],
    ['pagination', 'Pagination', 'Navigate between pages of a large dataset.', 'Approved', ['data-table']],
    ['stepper', 'Stepper', 'Show progress through a sequence of steps.', 'Approved', ['progress-bar']],
    ['menu', 'Menu', 'A temporary list of choices or actions.', 'Approved', ['select', 'split-button']],
    ['navigation-rail', 'Navigation Rail', 'Compact vertical navigation for medium screens.', 'Approved', ['sidebar']],
  ],
  'data-display': [
    ['card', 'Card', 'Contains content and actions about a single subject.', 'Approved', ['kpi-card', 'dashboard-widget']],
    ['data-table', 'Data Table', 'Displays sets of data across rows and columns.', 'Approved', ['data-grid', 'advanced-data-table', 'pagination']],
    ['data-grid', 'Data Grid', 'Spreadsheet-like grid with cell-level editing.', 'Draft', ['data-table']],
    ['badge', 'Badge', 'Small count or status indicator attached to another element.', 'Approved', ['chip', 'status-indicator']],
    ['chip', 'Chip', 'Compact element for filters, selections, inputs and suggestions.', 'Approved', ['badge', 'multi-select']],
    ['avatar', 'Avatar', 'Represents a person or entity with an image or initials.', 'Approved', ['list']],
    ['tooltip', 'Tooltip', 'Brief, non-essential label shown on hover or focus.', 'Approved', ['icon-button']],
    ['list', 'List', 'Vertical index of text and media items.', 'Approved', ['menu', 'card']],
    ['accordion', 'Accordion', 'Vertically stacked headers that reveal sections of content.', 'Approved', ['list']],
    ['chart', 'Chart', 'Visualises quantitative data. Bar, line and donut variants.', 'In Review', ['kpi-card', 'dashboard-widget']],
    ['timeline', 'Timeline', 'Chronological sequence of events.', 'Approved', ['activity-feed']],
  ],
  feedback: [
    ['alert', 'Alert', 'Inline message communicating status that persists until resolved.', 'Approved', ['snackbar', 'toast']],
    ['snackbar', 'Snackbar', 'Brief message about a process with an optional single action.', 'Approved', ['toast', 'alert']],
    ['toast', 'Toast', 'Legacy transient notification. Replaced by Snackbar.', 'Deprecated', ['snackbar']],
    ['dialog', 'Dialog', 'Modal surface that requires a decision or provides critical information.', 'Approved', ['drawer']],
    ['drawer', 'Drawer', 'Panel that slides in from the edge for secondary content or tasks.', 'Approved', ['dialog', 'responsive-panel']],
    ['progress-bar', 'Progress Bar', 'Linear indicator of determinate or indeterminate progress.', 'Approved', ['circular-progress']],
    ['circular-progress', 'Circular Progress', 'Circular indicator for compact progress.', 'Approved', ['progress-bar']],
    ['skeleton', 'Skeleton', 'Placeholder preview while content loads.', 'Approved', ['progress-bar']],
    ['empty-state', 'Empty State', 'Explains why there is no content and what to do next.', 'Approved', ['error-state']],
    ['error-state', 'Error State', 'Communicates a failure and offers recovery.', 'Approved', ['empty-state', 'alert']],
  ],
  layout: [
    ['container', 'Container', 'Constrains content width and applies responsive margins.', 'Approved', ['grid']],
    ['grid', 'Grid', 'Responsive 4/8/12-column layout grid.', 'Approved', ['container', 'stack']],
    ['stack', 'Stack', 'One-dimensional layout with consistent spacing tokens.', 'Approved', ['grid']],
    ['divider', 'Divider', 'Thin line that groups content in lists and layouts.', 'Approved', ['list']],
    ['toolbar', 'Toolbar', 'Row of actions related to the current view.', 'Approved', ['top-navigation', 'bulk-action-bar']],
    ['responsive-panel', 'Responsive Panel', 'Side panel that becomes a sheet on small screens.', 'In Review', ['drawer']],
    ['legacy-panel', 'Legacy Panel', 'Original fixed-width panel. Superseded by Responsive Panel.', 'Deprecated', ['responsive-panel']],
  ],
  advanced: [
    ['advanced-data-table', 'Advanced Data Table', 'Data table with sorting, selection, column controls and bulk actions.', 'Approved', ['data-table', 'bulk-action-bar', 'filter-builder']],
    ['filter-builder', 'Filter Builder', 'Compose structured filter conditions with AND/OR logic.', 'In Review', ['advanced-data-table', 'chip']],
    ['global-search', 'Global Search', 'Application-wide search with grouped results.', 'Approved', ['search', 'command-palette']],
    ['bulk-action-bar', 'Bulk Action Bar', 'Contextual actions for multiple selected items.', 'Approved', ['advanced-data-table', 'toolbar']],
    ['status-indicator', 'Status Indicator', 'Consistent visual language for record and system status.', 'Approved', ['badge', 'chip']],
    ['approval-panel', 'Approval Panel', 'Review summary with approve, reject and request-changes actions.', 'In Review', ['activity-feed', 'dialog']],
    ['activity-feed', 'Activity Feed', 'Stream of user and system events with actors and timestamps.', 'Approved', ['timeline']],
    ['kpi-card', 'KPI Card', 'Headline metric with trend and comparison period.', 'Approved', ['card', 'chart']],
    ['dashboard-widget', 'Dashboard Widget', 'Configurable card container for dashboard content.', 'Approved', ['card', 'kpi-card']],
    ['command-palette', 'Command Palette', 'Keyboard-first launcher for navigation and commands.', 'Draft', ['global-search']],
    ['legacy-filter-bar', 'Legacy Filter Bar', 'Original filter row. Superseded by Filter Builder.', 'Deprecated', ['filter-builder']],
  ],
}

// Deterministic pseudo-random so sample data is stable between reloads.
function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return Math.abs(h)
}

export const COMPONENTS: ComponentDef[] = (Object.keys(SEEDS) as CategoryId[]).flatMap((category) =>
  SEEDS[category].map(([id, name, description, status = 'Approved', related = []]) => {
    const h = hash(id)
    const approved = status === 'Approved'
    const minor = h % 4
    return {
      id,
      name,
      category,
      description,
      status,
      version: status === 'Draft' ? '0.' + ((h % 5) + 1) + '.0' : `1.${minor}.${h % 3}`,
      owner: OWNERS[h % OWNERS.length],
      usage: status === 'Deprecated' ? (h % 3) + 1 : approved ? 3 + (h % 6) : h % 3,
      docs: approved ? 70 + (h % 31) : status === 'In Review' ? 40 + (h % 30) : 10 + (h % 40),
      a11y: {
        automated: status === 'Draft' ? 'not-run' : h % 5 === 0 ? 'issues' : 'pass',
        manual: approved ? (h % 3 === 0 ? 'partial' : 'verified') : 'unverified',
      },
      related,
    } satisfies ComponentDef
  }),
)

export function getComponent(id: string) {
  return COMPONENTS.find((c) => c.id === id)
}

export function categoryName(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id
}

export const DASHBOARD_METRICS = {
  total: 120,
  approved: 86,
  review: 12,
  deprecated: 5,
  tokens: 240,
  orgs: 4,
  themes: 8,
  version: '1.0.0',
}
