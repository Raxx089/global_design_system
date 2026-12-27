import { useEffect, useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { StoreProvider } from './lib/store'
import { useRoute } from './lib/router'
import { findNav } from './data/nav'
import { getComponent, categoryName } from './data/components'
import Sidebar from './shell/Sidebar'
import Header from './shell/Header'
import CommandPalette from './shell/CommandPalette'
import Toaster from './shell/Toaster'
import OverviewPage from './pages/Overview'
import { GettingStartedPage, HealthPage } from './pages/Workspace'
import FoundationPage from './pages/Foundations'
import { ComponentCategoryPage, ComponentDetailPage } from './pages/Components'
import PatternsPage from './pages/Patterns'
import ThemesPage from './pages/Themes'
import QualityPage from './pages/Quality'
import { ApprovalsPage, ContributionsPage, GovernancePage } from './pages/Governance'
import { ReleasesPage, VersionsPage } from './pages/Releases'
import AnalyticsPage from './pages/Analytics'
import DocsPage from './pages/Docs'
import { EmptyState, Button } from './ui/gds'
import { Compass } from 'lucide-react'

function resolve(route: string): ReactNode {
  const [a, b, c] = route.split('/')
  switch (a) {
    case 'overview':
      return <OverviewPage />
    case 'getting-started':
      return <GettingStartedPage />
    case 'health':
      return <HealthPage />
    case 'foundations':
      return <FoundationPage section={b} />
    case 'components':
      return c ? <ComponentDetailPage id={c} /> : <ComponentCategoryPage category={b} />
    case 'patterns':
      return <PatternsPage id={b} />
    case 'themes':
      return <ThemesPage section={b} />
    case 'quality':
      return <QualityPage section={b} />
    case 'ops':
      if (b === 'contributions') return <ContributionsPage />
      if (b === 'approvals') return <ApprovalsPage />
      if (b === 'governance') return <GovernancePage />
      if (b === 'releases') return <ReleasesPage />
      if (b === 'versions') return <VersionsPage />
      if (b === 'analytics') return <AnalyticsPage />
      if (b === 'docs') return <DocsPage section={c} />
  }
  return <EmptyState icon={Compass} title="Page not found" body="This destination does not exist in the GDS workspace." action={<Button onClick={() => (window.location.hash = '/overview')}>Back to overview</Button>} />
}

function Breadcrumbs({ route }: { route: string }) {
  const parts = route.split('/')
  const crumbs: { label: string; path?: string }[] = [{ label: 'GDS', path: 'overview' }]
  const base = findNav(parts.slice(0, 2).join('/')) ?? findNav(parts[0])
  if (base) crumbs.push({ label: base.section }, { label: base.label, path: base.path })
  if (parts[0] === 'components' && parts[2]) {
    crumbs[crumbs.length - 1] = { label: categoryName(parts[1]), path: `components/${parts[1]}` }
    crumbs.push({ label: getComponent(parts[2])?.name ?? parts[2] })
  }
  if (parts[0] === 'ops' && parts[1] === 'docs' && parts[2]) crumbs.push({ label: parts[2].replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) })
  if (route === 'overview') return null
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-[13px] text-on-surface-variant">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={i} className="flex items-center gap-1">
              {c.path && !last ? (
                <a href={'#/' + c.path} className="rounded-xs px-1 hover:text-on-surface hover:underline">
                  {c.label}
                </a>
              ) : (
                <span className={last ? 'px-1 font-medium text-on-surface' : 'px-1'} aria-current={last ? 'page' : undefined}>
                  {c.label}
                </span>
              )}
              {!last && <ChevronRight size={14} aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function Shell() {
  const route = useRoute()
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1200 && window.innerWidth >= 768)
  const [mobileOpen, setMobileOpen] = useState(false)
  useEffect(() => {
    const label = findNav(route.split('/').slice(0, 2).join('/'))?.label
    const comp = route.startsWith('components/') ? getComponent(route.split('/')[2] ?? '')?.name : undefined
    document.title = `${comp ?? label ?? 'Overview'} · GDS Global Design System`
  }, [route])
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-surface text-on-surface">
      <a href="#main" className="sr-only z-[700] rounded-md bg-primary px-3 py-2 text-on-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <Header onMenu={() => setMobileOpen(true)} />
      <div className="flex min-h-0 flex-1">
        <Sidebar route={route} collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
        <main id="main-scroll" className="scrollbar-thin min-w-0 flex-1 overflow-y-auto">
          <div id="main" key={route} className="animate-fade-up mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Breadcrumbs route={route} />
            {resolve(route)}
          </div>
        </main>
      </div>
      <CommandPalette />
      <Toaster />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
