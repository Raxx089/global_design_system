export const TYPE_SCALE = [
  { group: 'Display', name: 'Display Large', token: 'type.display.large', size: 57, line: 64, weight: 400, tracking: -0.25, sample: 'Global foundations' },
  { group: 'Display', name: 'Display Medium', token: 'type.display.medium', size: 45, line: 52, weight: 400, tracking: 0, sample: 'Global foundations' },
  { group: 'Display', name: 'Display Small', token: 'type.display.small', size: 36, line: 44, weight: 400, tracking: 0, sample: 'Global foundations' },
  { group: 'Headline', name: 'Headline Large', token: 'type.headline.large', size: 32, line: 40, weight: 500, tracking: 0, sample: 'Quarterly adoption review' },
  { group: 'Headline', name: 'Headline Medium', token: 'type.headline.medium', size: 28, line: 36, weight: 500, tracking: 0, sample: 'Quarterly adoption review' },
  { group: 'Headline', name: 'Headline Small', token: 'type.headline.small', size: 24, line: 32, weight: 500, tracking: 0, sample: 'Quarterly adoption review' },
  { group: 'Title', name: 'Title Large', token: 'type.title.large', size: 22, line: 28, weight: 500, tracking: 0, sample: 'Component specifications' },
  { group: 'Title', name: 'Title Medium', token: 'type.title.medium', size: 16, line: 24, weight: 600, tracking: 0.15, sample: 'Component specifications' },
  { group: 'Title', name: 'Title Small', token: 'type.title.small', size: 14, line: 20, weight: 600, tracking: 0.1, sample: 'Component specifications' },
  { group: 'Body', name: 'Body Large', token: 'type.body.large', size: 16, line: 24, weight: 400, tracking: 0.5, sample: 'Use body text for long-form documentation and descriptions that need comfortable reading.' },
  { group: 'Body', name: 'Body Medium', token: 'type.body.medium', size: 14, line: 20, weight: 400, tracking: 0.25, sample: 'Use body text for long-form documentation and descriptions that need comfortable reading.' },
  { group: 'Body', name: 'Body Small', token: 'type.body.small', size: 12, line: 16, weight: 400, tracking: 0.4, sample: 'Use body text for long-form documentation and descriptions that need comfortable reading.' },
  { group: 'Label', name: 'Label Large', token: 'type.label.large', size: 14, line: 20, weight: 500, tracking: 0.1, sample: 'Submit for review' },
  { group: 'Label', name: 'Label Medium', token: 'type.label.medium', size: 12, line: 16, weight: 500, tracking: 0.5, sample: 'Submit for review' },
  { group: 'Label', name: 'Label Small', token: 'type.label.small', size: 11, line: 16, weight: 500, tracking: 0.5, sample: 'Submit for review' },
]

export const SPACING = [
  { token: 'space.0', px: 0, use: 'Reset; flush alignment.' },
  { token: 'space.1', px: 4, use: 'Icon-to-label gap, tight inline groups.' },
  { token: 'space.2', px: 8, use: 'Chip padding, gaps between related controls.' },
  { token: 'space.3', px: 12, use: 'Input horizontal padding, list item gap.' },
  { token: 'space.4', px: 16, use: 'Card padding (compact), form field spacing.' },
  { token: 'space.5', px: 20, use: 'Dialog content gap.' },
  { token: 'space.6', px: 24, use: 'Card padding (comfortable), section gaps.' },
  { token: 'space.8', px: 32, use: 'Between content groups.' },
  { token: 'space.10', px: 40, use: 'Page section separation (compact).' },
  { token: 'space.12', px: 48, use: 'Page section separation.' },
  { token: 'space.16', px: 64, use: 'Major layout regions.' },
  { token: 'space.20', px: 80, use: 'Hero and empty-state breathing room.' },
  { token: 'space.24', px: 96, use: 'Maximum layout spacing.' },
]

export const BREAKPOINTS = [
  { token: 'breakpoint.compact', range: '0–599px', columns: 4, margin: 16, gutter: 16, nav: 'Bottom bar / modal drawer' },
  { token: 'breakpoint.medium', range: '600–839px', columns: 8, margin: 24, gutter: 16, nav: 'Navigation rail' },
  { token: 'breakpoint.expanded', range: '840–1199px', columns: 12, margin: 24, gutter: 24, nav: 'Collapsible sidebar' },
  { token: 'breakpoint.large', range: '1200–1599px', columns: 12, margin: 32, gutter: 24, nav: 'Persistent sidebar' },
  { token: 'breakpoint.xlarge', range: '1600px+', columns: 12, margin: 40, gutter: 32, nav: 'Persistent sidebar + detail pane' },
]

export const RADIUS = [
  { token: 'radius.none', key: 'none', use: 'Tables, full-bleed media.' },
  { token: 'radius.xs', key: 'xs', use: 'Badges, small indicators.' },
  { token: 'radius.sm', key: 'sm', use: 'Chips, inputs (compact), tooltips.' },
  { token: 'radius.md', key: 'md', use: 'Buttons, inputs, menus.' },
  { token: 'radius.lg', key: 'lg', use: 'Cards, popovers.' },
  { token: 'radius.xl', key: 'xl', use: 'Dialogs, sheets, FABs.' },
  { token: 'radius.full', key: 'full', use: 'Avatars, pills, switches.' },
]

export const ELEVATION = [
  { level: 0, token: 'elevation.0', shadow: 'none', surface: 'surface', use: 'Page canvas, flat cards with outline.' },
  { level: 1, token: 'elevation.1', shadow: 'e1', surface: 'surface-container-low', use: 'Cards, raised list items.' },
  { level: 2, token: 'elevation.2', shadow: 'e2', surface: 'surface-container', use: 'Menus, top app bar on scroll.' },
  { level: 3, token: 'elevation.3', shadow: 'e3', surface: 'surface-container-high', use: 'Dialogs, date pickers, FAB.' },
  { level: 4, token: 'elevation.4', shadow: 'e4', surface: 'surface-container-high', use: 'Hovered FAB, drag states.' },
  { level: 5, token: 'elevation.5', shadow: 'e5', surface: 'surface-container-highest', use: 'Command palette, modal drawers.' },
]

export const ICON_SIZES = [
  { token: 'icon.size.xs', px: 16, use: 'Inline with Body Small, dense tables.' },
  { token: 'icon.size.sm', px: 20, use: 'Buttons, inputs, list items.' },
  { token: 'icon.size.md', px: 24, use: 'Default. Navigation, icon buttons.' },
  { token: 'icon.size.lg', px: 32, use: 'Empty states (compact), feature tiles.' },
  { token: 'icon.size.xl', px: 48, use: 'Empty and error state illustrations.' },
]

export const MOTION_DURATION = [
  { token: 'motion.duration.instant', ms: 50, use: 'Color and opacity changes on state layers.' },
  { token: 'motion.duration.short', ms: 150, use: 'Hover, focus, small toggles.' },
  { token: 'motion.duration.medium', ms: 250, use: 'Expanding panels, menus, tabs.' },
  { token: 'motion.duration.long', ms: 400, use: 'Dialogs, drawers, page transitions.' },
  { token: 'motion.duration.extra-long', ms: 700, use: 'Large choreographed transitions (use sparingly).' },
]

export const EASING = [
  { token: 'motion.easing.standard', curve: 'cubic-bezier(0.2, 0, 0, 1)', use: 'Default for most transitions.' },
  { token: 'motion.easing.emphasized-decelerate', curve: 'cubic-bezier(0.05, 0.7, 0.1, 1)', use: 'Elements entering the screen.' },
  { token: 'motion.easing.emphasized-accelerate', curve: 'cubic-bezier(0.3, 0, 0.8, 0.15)', use: 'Elements leaving the screen.' },
  { token: 'motion.easing.linear', curve: 'linear', use: 'Progress indicators, color fades.' },
]

export const Z_INDEX = [
  { token: 'z.base', value: 0, use: 'Page content.' },
  { token: 'z.raised', value: 10, use: 'Sticky table headers, raised cards.' },
  { token: 'z.navigation', value: 100, use: 'Sidebar and top app bar.' },
  { token: 'z.dropdown', value: 200, use: 'Menus, selects, popovers.' },
  { token: 'z.overlay', value: 300, use: 'Scrims behind modal surfaces.' },
  { token: 'z.modal', value: 400, use: 'Dialogs, drawers.' },
  { token: 'z.toast', value: 500, use: 'Snackbars and toasts.' },
  { token: 'z.tooltip', value: 600, use: 'Tooltips (always on top).' },
]

export const FOCUS_RING = [
  { token: 'focus.ring.width', value: '2px', use: 'Minimum outline thickness (WCAG 2.4.13 guidance).' },
  { token: 'focus.ring.offset', value: '2px', use: 'Gap between component edge and ring.' },
  { token: 'focus.ring.color', value: 'color.primary', use: 'Must achieve 3:1 against adjacent colors.' },
  { token: 'focus.ring.style', value: 'solid', use: 'Never dashed or color-only changes.' },
]

export const SEMANTIC_TOKENS = [
  { token: 'color.primary', key: 'primary', on: 'on-primary', use: 'High-emphasis actions, active states, focus.' },
  { token: 'color.on-primary', key: 'on-primary', on: 'primary', use: 'Text and icons on primary.' },
  { token: 'color.primary-container', key: 'primary-container', on: 'on-primary-container', use: 'Tonal buttons, selected chips, highlights.' },
  { token: 'color.on-primary-container', key: 'on-primary-container', on: 'primary-container', use: 'Content on primary container.' },
  { token: 'color.secondary', key: 'secondary', on: 'on-secondary', use: 'Lower-emphasis accents and filters.' },
  { token: 'color.surface', key: 'surface', on: 'on-surface', use: 'Page background.' },
  { token: 'color.surface-container', key: 'surface-container', on: 'on-surface', use: 'Cards, navigation, grouped content.' },
  { token: 'color.on-surface', key: 'on-surface', on: 'surface', use: 'Primary text and icons.' },
  { token: 'color.on-surface-variant', key: 'on-surface-variant', on: 'surface', use: 'Secondary text, helper text, icons.' },
  { token: 'color.outline', key: 'outline', on: 'surface', use: 'Input borders, important dividers.' },
  { token: 'color.outline-variant', key: 'outline-variant', on: 'surface', use: 'Decorative dividers and card borders.' },
  { token: 'color.error', key: 'error', on: 'on-error', use: 'Errors, destructive actions.' },
  { token: 'color.success', key: 'success', on: 'on-success', use: 'Successful outcomes, approvals.' },
  { token: 'color.warning', key: 'warning', on: 'on-warning', use: 'Caution, pending risk.' },
  { token: 'color.info', key: 'info', on: 'on-info', use: 'Neutral informational messages.' },
]

export const COMPONENT_TOKENS = [
  { token: 'button.primary.background', ref: 'color.primary', key: 'primary', use: 'Filled primary button container.' },
  { token: 'button.primary.foreground', ref: 'color.on-primary', key: 'on-primary', use: 'Filled primary button label and icon.' },
  { token: 'input.border.default', ref: 'color.outline', key: 'outline', use: 'Resting text field border.' },
  { token: 'input.border.focus', ref: 'color.primary', key: 'primary', use: 'Focused text field border (2px).' },
  { token: 'card.surface', ref: 'color.surface-container-low', key: 'surface-container-low', use: 'Elevated and filled cards.' },
  { token: 'dialog.surface', ref: 'color.surface-container-high', key: 'surface-container-high', use: 'Dialog container.' },
  { token: 'table.row.hover', ref: 'color.surface-container', key: 'surface-container', use: 'Hovered data table row.' },
]
