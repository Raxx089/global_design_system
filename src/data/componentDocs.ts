import type { ComponentDef, CategoryId } from './components'

export type PropRow = { name: string; type: string; default: string; description: string }
export type A11yReq = { criterion: string; requirement: string; check: 'Automated' | 'Manual'; status: 'Pass' | 'Issue' | 'Unverified' }
export type SpecRow = { property: string; token: string; value: string }
export type VersionRow = { version: string; date: string; change: string }

export type ComponentDocs = {
  anatomy: { label: string; description: string }[]
  props: PropRow[]
  interaction: string[]
  responsive: string[]
  a11y: A11yReq[]
  usage: { when: string[]; avoid: string[] }
  dos: { do: string; dont: string }[]
  specs: SpecRow[]
  engineering: { code: string; notes: string[] }
  history: VersionRow[]
}

const pascal = (id: string) => id.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('')

const CATEGORY_DEFAULTS: Record<CategoryId, Pick<ComponentDocs, 'interaction' | 'responsive'> & { anatomy: string[] }> = {
  actions: {
    anatomy: ['Container', 'Label', 'Leading icon (optional)', 'State layer', 'Focus ring'],
    interaction: ['Activates on click, Enter and Space.', 'Hover applies an 8% state layer; pressed applies 12%.', 'Disabled controls are removed from the tab order only when an explanation is visible elsewhere.'],
    responsive: ['Minimum target 48×48px on touch devices, 40px on pointer devices.', 'Labels never truncate; wrap the group or move secondary actions into a menu on compact widths.'],
  },
  forms: {
    anatomy: ['Label', 'Container', 'Input text / value', 'Leading / trailing icon', 'Helper or error text', 'Required indicator'],
    interaction: ['Label stays visible at all times; placeholders are hints only.', 'Validate on blur, then on change once an error is shown.', 'Error text replaces helper text and is announced politely.'],
    responsive: ['Fields span full width on compact screens.', 'Use a single column below 840px; two columns maximum on larger screens.'],
  },
  navigation: {
    anatomy: ['Container', 'Destination items', 'Active indicator', 'Icon', 'Label', 'Badge (optional)'],
    interaction: ['Active destination exposes aria-current="page".', 'Arrow keys move within composite widgets such as tabs; Tab moves between widgets.', 'Selection changes route immediately; no confirmation.'],
    responsive: ['Sidebar ≥ 1200px, collapsible sidebar 840–1199px, rail 600–839px, modal drawer below 600px.'],
  },
  'data-display': {
    anatomy: ['Container', 'Header / title', 'Content', 'Supporting text', 'Actions (optional)'],
    interaction: ['Entire surface is clickable only when there is a single primary action.', 'Hover reveals secondary actions on pointer devices; they are always visible on touch.', 'Sorting and selection state is reflected in ARIA attributes.'],
    responsive: ['Grids reflow from 4 → 2 → 1 columns.', 'Tables scroll horizontally inside their container below 840px; pin the first column.'],
  },
  feedback: {
    anatomy: ['Container', 'Status icon', 'Title', 'Supporting text', 'Action (optional)', 'Dismiss (optional)'],
    interaction: ['Errors use role="alert"; other messages use role="status".', 'Transient messages persist at least 4 seconds and pause on hover or focus.', 'Modal surfaces trap focus and return it to the trigger on close.'],
    responsive: ['Dialogs become full-screen below 600px when content exceeds 60% of the viewport.', 'Snackbars span full width with 16px margins on compact screens.'],
  },
  layout: {
    anatomy: ['Container', 'Children', 'Spacing tokens', 'Breakpoint rules'],
    interaction: ['Layout primitives are non-interactive and add no ARIA roles by default.', 'Reading order follows DOM order, never visual reordering.'],
    responsive: ['Spacing and columns change per breakpoint token.', 'Avoid fixed heights; let content define size.'],
  },
  advanced: {
    anatomy: ['Container', 'Header & controls', 'Content region', 'Contextual actions', 'Status & feedback'],
    interaction: ['Composed entirely from global primitives; inherits their keyboard models.', 'Destructive bulk actions require confirmation or offer Undo.', 'Live updates are announced through a polite live region.'],
    responsive: ['Controls collapse into an overflow menu below 840px.', 'Side panels become bottom sheets on compact screens.'],
  },
}

export function getDocs(c: ComponentDef): ComponentDocs {
  const base = CATEGORY_DEFAULTS[c.category]
  const name = pascal(c.id)
  const a11yStatus = (auto: boolean): A11yReq['status'] => (auto ? (c.a11y.automated === 'pass' ? 'Pass' : c.a11y.automated === 'issues' ? 'Issue' : 'Unverified') : c.a11y.manual === 'verified' ? 'Pass' : c.a11y.manual === 'partial' ? 'Issue' : 'Unverified')

  const docs: ComponentDocs = {
    anatomy: base.anatomy.map((label, i) => ({ label, description: ['Defines bounds, surface color and shape.', 'Primary content conveying purpose.', 'Optional supporting element.', 'Communicates interaction state.', 'Visible keyboard focus indicator.', 'Indicates required input.'][i] ?? 'Supporting element.' })),
    props: [
      { name: 'variant', type: "'default' | …", default: "'default'", description: 'Visual emphasis variant.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size scale mapped to spacing tokens.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Prevents interaction and applies 38% opacity.' },
      { name: 'className', type: 'string', default: '—', description: 'Layout-only escape hatch. Do not override tokens.' },
    ],
    interaction: base.interaction,
    responsive: base.responsive,
    a11y: [
      { criterion: '1.4.3 Contrast (Minimum)', requirement: 'Text meets 4.5:1 against its background in every theme.', check: 'Automated', status: a11yStatus(true) },
      { criterion: '1.4.11 Non-text Contrast', requirement: 'Boundaries and state indicators meet 3:1.', check: 'Automated', status: a11yStatus(true) },
      { criterion: '2.1.1 Keyboard', requirement: 'All functionality is operable with a keyboard.', check: 'Manual', status: a11yStatus(false) },
      { criterion: '2.4.7 Focus Visible', requirement: 'Focus ring uses focus.ring tokens and is never removed.', check: 'Manual', status: a11yStatus(false) },
      { criterion: '2.5.8 Target Size (Minimum)', requirement: 'Interactive targets are at least 24×24px.', check: 'Automated', status: a11yStatus(true) },
      { criterion: '4.1.2 Name, Role, Value', requirement: 'Exposes accessible name, role and state to assistive tech.', check: 'Manual', status: c.a11y.manual === 'verified' ? 'Pass' : 'Unverified' },
    ],
    usage: {
      when: [`Use ${c.name} to ${c.description.charAt(0).toLowerCase()}${c.description.slice(1).replace(/\.$/, '')}.`, 'Use the default variant unless guidance specifies otherwise.', 'Compose with related components rather than creating local variants.'],
      avoid: ['Do not restyle with hard-coded values; use tokens and approved props.', 'Avoid combining with a deprecated component.', 'Do not use for purposes covered by a more specific component.'],
    },
    dos: [
      { do: 'Use semantic tokens so the component adapts to every brand theme.', dont: 'Hard-code hex values or override radius locally.' },
      { do: 'Keep labels short, specific and sentence case.', dont: 'Use vague labels such as “Click here” or ALL CAPS.' },
    ],
    specs: [
      { property: 'Container radius', token: 'radius.md', value: 'theme' },
      { property: 'Horizontal padding', token: 'space.4', value: '16px' },
      { property: 'Gap', token: 'space.2', value: '8px' },
      { property: 'Label', token: 'type.label.large', value: '14/20 · 500' },
      { property: 'Focus ring', token: 'focus.ring.width', value: '2px' },
      { property: 'Transition', token: 'motion.duration.short', value: '150ms' },
    ],
    engineering: {
      code: `import { ${name} } from '@gds/core'\n\n<${name} variant="default" size="md" />`,
      notes: ['Consumes component-layer tokens only; no direct primitive references.', 'Forward refs to the root interactive element.', 'Supports controlled and uncontrolled usage where stateful.'],
    },
    history: [
      { version: c.version, date: '2025-05-02', change: 'Current version. Token alignment with component layer.' },
      { version: '1.0.0', date: '2025-03-20', change: 'Stable release in GDS v1.0.0.' },
      { version: '0.9.0', date: '2025-02-10', change: 'Beta: initial implementation and documentation.' },
    ],
  }

  if (c.id === 'button') {
    docs.anatomy = [
      { label: 'Container', description: 'Filled, tonal, outlined or transparent surface. Height from size token.' },
      { label: 'Label text', description: 'type.label.large, sentence case, never truncated.' },
      { label: 'Leading icon', description: 'Optional 18px icon reinforcing the action.' },
      { label: 'State layer', description: 'on-color overlay: hover 8%, pressed 12%.' },
      { label: 'Focus ring', description: '2px primary outline with 2px offset.' },
    ]
    docs.props = [
      { name: 'variant', type: "'primary' | 'secondary' | 'tertiary' | 'outlined' | 'text' | 'destructive'", default: "'primary'", description: 'Emphasis level. One primary per view region.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '32 / 40 / 48px heights.' },
      { name: 'icon', type: 'IconComponent', default: '—', description: 'Leading icon.' },
      { name: 'iconRight', type: 'IconComponent', default: '—', description: 'Trailing icon, e.g. chevron for menus.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Shows spinner, sets aria-busy, blocks repeat activation.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Prefer explaining why an action is unavailable.' },
      { name: 'onClick', type: '(e) => void', default: '—', description: 'Activation handler.' },
    ]
    docs.dos = [
      { do: 'Use one primary button for the main action in a region, with secondary or text buttons for alternatives.', dont: 'Place multiple primary buttons side by side competing for attention.' },
      { do: 'Use the destructive variant for irreversible actions and confirm in a dialog.', dont: 'Use red primary buttons for non-destructive actions to draw attention.' },
      { do: 'Write verb-first labels: “Submit request”, “Export CSV”.', dont: 'Use generic labels like “OK” or “Yes” outside dialogs.' },
    ]
    docs.specs = [
      { property: 'Height (sm / md / lg)', token: 'button.height.*', value: '32 / 40 / 48px' },
      { property: 'Padding inline', token: 'space.4 / space.6', value: '16 / 24px' },
      { property: 'Radius', token: 'radius.md', value: 'theme' },
      { property: 'Background (primary)', token: 'button.primary.background', value: '{color.primary}' },
      { property: 'Foreground (primary)', token: 'button.primary.foreground', value: '{color.on-primary}' },
      { property: 'Label', token: 'type.label.large', value: '14/20 · 500' },
      { property: 'Icon gap', token: 'space.2', value: '8px' },
      { property: 'Disabled opacity', token: 'state.disabled.opacity', value: '0.38' },
    ]
    docs.engineering.code = `import { Button } from '@gds/core'\nimport { Plus } from '@gds/icons'\n\n<Button variant="primary" size="md" icon={Plus} loading={isSaving} onClick={save}>\n  Create request\n</Button>`
  }
  if (c.id === 'text-field') {
    docs.props = [
      { name: 'label', type: 'string', default: '—', description: 'Required. Always visible above the field.' },
      { name: 'value / onChange', type: 'string / (v) => void', default: '—', description: 'Controlled value.' },
      { name: 'helper', type: 'string', default: '—', description: 'Persistent guidance; replaced by error text.' },
      { name: 'error', type: 'string', default: '—', description: 'Sets aria-invalid and announces message.' },
      { name: 'success', type: 'string', default: '—', description: 'Positive validation for async checks.' },
      { name: 'required', type: 'boolean', default: 'false', description: 'Shows asterisk and sets required.' },
      { name: 'readOnly', type: 'boolean', default: 'false', description: 'Focusable, copyable, not editable.' },
      { name: 'leading / trailing', type: 'Icon / ReactNode', default: '—', description: 'Adornments such as search icon or unit.' },
    ]
    docs.dos = [
      { do: 'Keep a visible label and use helper text for format hints.', dont: 'Rely on placeholder text as the only label.' },
      { do: 'Explain how to fix errors: “Enter a date after 01/01/2024”.', dont: 'Show generic messages like “Invalid input”.' },
    ]
  }
  return docs
}
