import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard, Rocket, HeartPulse, Palette, Type, Ruler, Grid3x3, Layers, Square, Shapes, Activity,
  MousePointerClick, TextCursorInput, Navigation, Table2, MessageSquareWarning, LayoutPanelLeft, Boxes,
  ClipboardCheck, Search, Rows3, Gauge, Inbox, Workflow, Building2, Paintbrush, Package, Columns2,
  Accessibility, MonitorSmartphone, ScanEye, ListChecks, BookOpen, GitPullRequest, CheckCheck, Tag,
  History, Scale, BarChart3, LayoutTemplate,
} from 'lucide-react'

export type NavItem = { label: string; path: string; icon: LucideIcon }
export type NavSection = { title: string; items: NavItem[] }

export const NAV: NavSection[] = [
  { title: 'Workspace', items: [
    { label: 'Overview', path: 'overview', icon: LayoutDashboard },
    { label: 'Getting Started', path: 'getting-started', icon: Rocket },
    { label: 'System Health', path: 'health', icon: HeartPulse },
  ] },
  { title: 'Design Foundations', items: [
    { label: 'Color', path: 'foundations/color', icon: Palette },
    { label: 'Typography', path: 'foundations/typography', icon: Type },
    { label: 'Spacing', path: 'foundations/spacing', icon: Ruler },
    { label: 'Grid & Layout', path: 'foundations/grid', icon: Grid3x3 },
    { label: 'Elevation & Shadows', path: 'foundations/elevation', icon: Layers },
    { label: 'Radius', path: 'foundations/radius', icon: Square },
    { label: 'Iconography', path: 'foundations/iconography', icon: Shapes },
    { label: 'Motion', path: 'foundations/motion', icon: Activity },
  ] },
  { title: 'Component Library', items: [
    { label: 'Actions', path: 'components/actions', icon: MousePointerClick },
    { label: 'Forms & Inputs', path: 'components/forms', icon: TextCursorInput },
    { label: 'Navigation', path: 'components/navigation', icon: Navigation },
    { label: 'Data Display', path: 'components/data-display', icon: Table2 },
    { label: 'Feedback', path: 'components/feedback', icon: MessageSquareWarning },
    { label: 'Layout', path: 'components/layout', icon: LayoutPanelLeft },
    { label: 'Advanced Components', path: 'components/advanced', icon: Boxes },
  ] },
  { title: 'Design Patterns', items: [
    { label: 'Forms & Validation', path: 'patterns/forms', icon: ClipboardCheck },
    { label: 'Search & Filtering', path: 'patterns/search', icon: Search },
    { label: 'Data Tables', path: 'patterns/tables', icon: Rows3 },
    { label: 'Dashboards', path: 'patterns/dashboards', icon: Gauge },
    { label: 'Empty & Error States', path: 'patterns/states', icon: Inbox },
    { label: 'Multi-step Workflows', path: 'patterns/workflows', icon: Workflow },
    { label: 'Page Templates', path: 'patterns/templates', icon: LayoutTemplate },
  ] },
  { title: 'Themes & Products', items: [
    { label: 'Organisations', path: 'themes/organisations', icon: Building2 },
    { label: 'Brand Themes', path: 'themes/brand', icon: Paintbrush },
    { label: 'Product Themes', path: 'themes/product', icon: Package },
    { label: 'Theme Comparison', path: 'themes/compare', icon: Columns2 },
  ] },
  { title: 'Quality', items: [
    { label: 'Accessibility', path: 'quality/accessibility', icon: Accessibility },
    { label: 'Responsive Audit', path: 'quality/responsive', icon: MonitorSmartphone },
    { label: 'Design QA', path: 'quality/qa', icon: ScanEye },
    { label: 'Component Audit', path: 'quality/audit', icon: ListChecks },
  ] },
  { title: 'Operations', items: [
    { label: 'Documentation', path: 'ops/docs', icon: BookOpen },
    { label: 'Contributions', path: 'ops/contributions', icon: GitPullRequest },
    { label: 'Approvals', path: 'ops/approvals', icon: CheckCheck },
    { label: 'Releases', path: 'ops/releases', icon: Tag },
    { label: 'Version History', path: 'ops/versions', icon: History },
    { label: 'Governance', path: 'ops/governance', icon: Scale },
    { label: 'Analytics', path: 'ops/analytics', icon: BarChart3 },
  ] },
]

export const ALL_NAV = NAV.flatMap((s) => s.items.map((i) => ({ ...i, section: s.title })))

export function findNav(path: string) {
  return ALL_NAV.find((i) => i.path === path)
}
