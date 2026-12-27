import { NAV } from '../data/nav'
import { navigate } from '../lib/router'
import { cx, IconButton } from '../ui/gds'
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import Logo from './Logo'

export default function Sidebar({ route, collapsed, onToggle, mobileOpen, onCloseMobile }: { route: string; collapsed: boolean; onToggle: () => void; mobileOpen: boolean; onCloseMobile: () => void }) {
  const active = (p: string) => route === p || route.startsWith(p + '/')
  const go = (p: string) => {
    navigate(p)
    onCloseMobile()
  }
  const list = (rail: boolean) => (
    <nav aria-label="Primary" className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-6">
      {NAV.map((s) => (
        <div key={s.title} className="mt-4 first:mt-1">
          {rail ? (
            <div className="mx-auto mb-1 h-px w-8 bg-outline-variant" aria-hidden />
          ) : (
            <h2 className="px-3 pb-1 text-[11px] font-semibold tracking-[0.08em] text-on-surface-variant uppercase">{s.title}</h2>
          )}
          <ul>
            {s.items.map((i) => {
              const on = active(i.path)
              const Icon = i.icon
              return (
                <li key={i.path}>
                  <a
                    href={'#/' + i.path}
                    onClick={(e) => {
                      e.preventDefault()
                      go(i.path)
                    }}
                    aria-current={on ? 'page' : undefined}
                    title={rail ? i.label : undefined}
                    className={cx(
                      'sl flex h-9 items-center gap-3 rounded-full text-sm transition-colors',
                      rail ? 'mx-auto w-12 justify-center' : 'px-3',
                      on ? 'bg-secondary-container font-semibold text-on-secondary-container' : 'text-on-surface-variant hover:text-on-surface',
                    )}
                  >
                    <Icon size={18} aria-hidden className="shrink-0" />
                    {!rail && <span className="truncate">{i.label}</span>}
                    {rail && <span className="sr-only">{i.label}</span>}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
  return (
    <>
      <aside className={cx('hidden shrink-0 flex-col border-r border-outline-variant bg-surface-low transition-[width] duration-250 md:flex', collapsed ? 'w-[76px]' : 'w-[264px]')}>
        <div className={cx('flex h-12 items-center', collapsed ? 'justify-center' : 'justify-end px-3')}>
          <IconButton icon={collapsed ? PanelLeftOpen : PanelLeftClose} label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggle} size="sm" />
        </div>
        {list(collapsed)}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-[400] md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onCloseMobile} aria-hidden />
          <aside role="dialog" aria-modal="true" aria-label="Navigation" className="animate-fade-up relative flex h-full w-[300px] max-w-[85vw] flex-col bg-surface-low shadow-e5">
            <div className="flex h-16 items-center justify-between px-4">
              <span className="flex items-center gap-2 font-semibold">
                <Logo /> GDS
              </span>
              <IconButton icon={X} label="Close navigation" onClick={onCloseMobile} />
            </div>
            {list(false)}
          </aside>
        </div>
      )}
    </>
  )
}
