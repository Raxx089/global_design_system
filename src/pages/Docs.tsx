import { useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Search, Copy } from 'lucide-react'
import { useStore, useCopy } from '../lib/store'
import { navigate } from '../lib/router'
import { CATEGORIES } from '../data/components'
import { RELEASES } from '../data/governance'
import { Badge, Card, PageHeader, TextField, cx, StatusBadge } from '../ui/gds'

type Doc = { id: string; title: string; summary: string; body: () => ReactNode }

const H = ({ children }: { children: ReactNode }) => <h2 className="mt-8 mb-2 text-lg font-semibold first:mt-0">{children}</h2>
const Pp = ({ children }: { children: ReactNode }) => <p className="mb-3 text-[15px] leading-7 text-on-surface-variant">{children}</p>
const L = ({ items }: { items: ReactNode[] }) => <ul className="mb-3 list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-on-surface-variant">{items.map((i, k) => <li key={k}>{i}</li>)}</ul>
const A = ({ to, children }: { to: string; children: ReactNode }) => (
  <a href={'#/' + to} className="font-medium text-primary underline-offset-2 hover:underline">
    {children}
  </a>
)

function Code({ code }: { code: string }) {
  const copy = useCopy()
  return (
    <div className="relative mb-4 overflow-hidden rounded-lg bg-inverse-surface">
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-5 text-inverse-on-surface">
        <code>{code}</code>
      </pre>
      <button type="button" onClick={() => copy(code, 'snippet')} aria-label="Copy snippet" className="sl absolute top-2 right-2 rounded-md p-2 text-inverse-on-surface">
        <Copy size={14} aria-hidden />
      </button>
    </div>
  )
}

function ComponentGuidelines() {
  const s = useStore()
  return (
    <>
      <Pp>Every component page follows the same 17-section template so designers and engineers always know where to look.</Pp>
      <ol className="mb-6 grid list-decimal gap-x-8 gap-y-1 pl-5 text-[15px] text-on-surface-variant sm:grid-cols-2">
        {['Component overview', 'Live visual preview', 'Anatomy', 'Variants', 'Sizes', 'States', 'Component properties', 'Interaction behaviour', 'Responsive behaviour', 'Accessibility requirements', 'Usage guidelines', 'Do and don’t', 'Related components', 'Design specifications', 'Engineering notes', 'Lifecycle status', 'Version history'].map((x) => <li key={x}>{x}</li>)}
      </ol>
      {CATEGORIES.map((c) => (
        <div key={c.id} className="mb-4">
          <h3 className="mb-2 text-sm font-semibold">{c.name}</h3>
          <div className="flex flex-wrap gap-2">
            {s.components.filter((x) => x.category === c.id).map((x) => (
              <a key={x.id} href={`#/components/${c.id}/${x.id}`} className="sl inline-flex h-8 items-center gap-2 rounded-sm border border-outline-variant px-2.5 text-[13px]">
                {x.name}
                {x.status !== 'Approved' && <StatusBadge status={x.status} />}
              </a>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

export const DOCS: Doc[] = [
  { id: 'getting-started', title: 'Getting Started', summary: 'Install, theme and ship your first screen.', body: () => <><Pp>GDS gives every product a shared foundation while letting each organisation express its brand. Start with the <A to="getting-started">role-based onboarding path</A>.</Pp><H>Install</H><Code code="pnpm add @gds/core @gds/tokens @gds/icons" /><H>Wrap your app</H><Code code={`import { GdsThemeProvider } from '@gds/core'\n\n<GdsThemeProvider org="org-a" product="finance" mode="system">\n  <App />\n</GdsThemeProvider>`} /><Pp>Package names are illustrative; this workspace is not connected to a registry.</Pp></> },
  { id: 'design-principles', title: 'Design Principles', summary: 'The beliefs that guide every decision.', body: () => <><H>1. Global first, local by exception</H><Pp>Products inherit global components. Local overrides are limited to approved theme tokens.</Pp><H>2. Accessible by default</H><Pp>WCAG 2.2 AA is the floor. We claim conformance only with evidence.</Pp><H>3. Tokens over values</H><Pp>Every visual decision is a named token with a documented role.</Pp><H>4. Clarity over decoration</H><Pp>Dense enterprise screens need hierarchy, not ornament.</Pp><H>5. Documented before released</H><Pp>No component is approved without complete guidance.</Pp></> },
  { id: 'foundations', title: 'Foundations', summary: 'Color, type, spacing, layout, elevation, radius, icons, motion.', body: () => <><Pp>Foundations are the lowest layer of the system. Each is expressed as tokens.</Pp><L items={[<A key="c" to="foundations/color">Color: primitive → semantic → component tokens</A>, <A key="t" to="foundations/typography">Typography: 15-style scale</A>, <A key="s" to="foundations/spacing">Spacing: 4px base</A>, <A key="g" to="foundations/grid">Grid & breakpoints</A>, <A key="e" to="foundations/elevation">Elevation & z-index</A>, <A key="r" to="foundations/radius">Radius & focus ring</A>, <A key="i" to="foundations/iconography">Iconography</A>, <A key="m" to="foundations/motion">Motion</A>]} /><H>Token naming</H><Code code={`{category}.{role}[-{variant}][.{state}]\n\ncolor.primary-container\nspace.4\nbutton.primary.background\nmotion.duration.short`} /></> },
  { id: 'component-guidelines', title: 'Component Guidelines', summary: 'The documentation template and component index.', body: ComponentGuidelines },
  { id: 'ux-patterns', title: 'UX Patterns', summary: 'Proven solutions to recurring enterprise problems.', body: () => <><Pp>Patterns combine components to solve a user problem. Each pattern documents context, anatomy, behaviour and responsive rules.</Pp><L items={[<A key="1" to="patterns/forms">Forms & validation, login</A>, <A key="2" to="patterns/search">Search, filtering, progressive disclosure</A>, <A key="3" to="patterns/tables">Data tables, bulk selection</A>, <A key="4" to="patterns/dashboards">Dashboard navigation</A>, <A key="5" to="patterns/states">Empty, error and notification states</A>, <A key="6" to="patterns/workflows">Multi-step and approval workflows</A>, <A key="7" to="patterns/templates">Page templates</A>]} /></> },
  { id: 'accessibility', title: 'Accessibility', summary: 'Standards, testing and evidence.', body: () => <><Pp>Our baseline is WCAG 2.2 Level AA. We separate automated checks, manual checks and unverified requirements, and never mark a component compliant without recorded evidence.</Pp><H>Minimums</H><L items={['Text contrast 4.5:1, large text and UI 3:1', 'Visible 2px focus ring on all interactive elements', 'Target size at least 24×24px', 'Full keyboard operability', 'Respect prefers-reduced-motion']} /><Pp>Use the <A to="quality/accessibility">accessibility workspace</A> to check contrast and record manual reviews.</Pp></> },
  { id: 'product-themes', title: 'Product Themes', summary: 'Multi-brand architecture and override rules.', body: () => <><Pp>Theme resolution flows Global → Organisation → Product. Organisations set brand colors, font and radius; products may override accent color, radius and density within guardrails.</Pp><Code code={`resolve(token) =\n  product.overrides[token]   // approved only\n  ?? organisation.brand[token]\n  ?? global.default[token]`} /><Pp>See <A to="themes/organisations">Organisations</A>, <A to="themes/product">Product themes</A> and <A to="themes/compare">Theme comparison</A>.</Pp></> },
  { id: 'developer-handoff', title: 'Developer Handoff', summary: 'From design file to production code.', body: () => <><H>Checklist</H><L items={['Run Design QA and resolve High and Critical findings', 'Reference component names and props from the component page', 'Use semantic tokens; never copy hex values', 'Include empty, loading and error states', 'Annotate keyboard behaviour for custom compositions']} /><H>Consuming tokens</H><Code code={`.card {\n  background: var(--gds-color-surface-container-low);\n  border-radius: var(--gds-radius-lg);\n  padding: var(--gds-space-6);\n}`} /></> },
  { id: 'contribution-guidelines', title: 'Contribution Guidelines', summary: 'How to propose changes.', body: () => <><Pp>Anyone can contribute. Requests move through Request → Triage → Design Review → Accessibility Review → Engineering Review → Approval → Release.</Pp><H>A good request includes</H><L items={['A clear title and description', 'Business justification and evidence of need across products', 'Impacted products and requesting team', 'References: frames, research, tickets', 'Proposed priority']} /><Pp>Submit via <A to="ops/contributions">Contributions</A>. Read the <A to="ops/governance">governance model</A>.</Pp></> },
  { id: 'release-notes', title: 'Release Notes', summary: 'What changed in each version.', body: () => <>{RELEASES.map((r) => <div key={r.version} className="mb-5"><h3 className="flex items-center gap-2 font-semibold"><span className="font-mono">v{r.version}</span> {r.title} <Badge>{r.status}</Badge></h3><Pp>{r.summary}</Pp></div>)}<A to="ops/releases">Full release details →</A></> },
]

export default function DocsPage({ section }: { section?: string }) {
  const [q, setQ] = useState('')
  const idx = Math.max(0, DOCS.findIndex((d) => d.id === section))
  const doc = DOCS[idx]
  const list = DOCS.filter((d) => !q || (d.title + d.summary).toLowerCase().includes(q.toLowerCase()))
  const Body = doc.body
  return (
    <>
      <PageHeader title="Documentation" description="Structured guidance for designers, engineers and product teams." />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-0 lg:self-start">
          <TextField label="Search docs" leading={Search} value={q} onChange={setQ} className="mb-3" />
          <nav aria-label="Documentation sections">
            <ul className="flex flex-col gap-0.5">
              {list.map((d) => (
                <li key={d.id}>
                  <a href={`#/ops/docs/${d.id}`} aria-current={d.id === doc.id ? 'page' : undefined} className={cx('sl block rounded-md px-3 py-2 text-sm', d.id === doc.id ? 'bg-secondary-container font-semibold text-on-secondary-container' : 'text-on-surface-variant hover:text-on-surface')}>
                    {d.title}
                  </a>
                </li>
              ))}
              {!list.length && <li className="px-3 py-2 text-sm text-on-surface-variant">No sections match.</li>}
            </ul>
          </nav>
        </aside>
        <Card as="article" className="min-w-0 px-6 py-6 md:px-10 md:py-8">
          <p className="mb-1 text-xs font-semibold tracking-[0.08em] text-primary uppercase">
            Section {idx + 1} of {DOCS.length}
          </p>
          <h1 className="text-2xl font-semibold">{doc.title}</h1>
          <p className="mt-1 mb-6 text-[15px] text-on-surface-variant">{doc.summary}</p>
          <div className="max-w-3xl">
            <Body />
          </div>
          <div className="mt-10 flex justify-between gap-3 border-t border-outline-variant pt-5">
            {idx > 0 ? (
              <button type="button" onClick={() => navigate(`ops/docs/${DOCS[idx - 1].id}`)} className="sl flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm">
                <ChevronLeft size={16} aria-hidden />
                <span>
                  <span className="block text-xs text-on-surface-variant">Previous</span>
                  {DOCS[idx - 1].title}
                </span>
              </button>
            ) : (
              <span />
            )}
            {idx < DOCS.length - 1 && (
              <button type="button" onClick={() => navigate(`ops/docs/${DOCS[idx + 1].id}`)} className="sl flex items-center gap-2 rounded-md px-3 py-2 text-right text-sm">
                <span>
                  <span className="block text-xs text-on-surface-variant">Next</span>
                  {DOCS[idx + 1].title}
                </span>
                <ChevronRight size={16} aria-hidden />
              </button>
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
