import { Bell, Building2, ChevronDown, CircleHelp, Keyboard, LogOut, Menu, Moon, Package, RotateCcw, Search, Sun, User, Layers3, BookOpen, Palette, Check } from 'lucide-react'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { Avatar, cx, IconButton, MenuItem, Popover, Badge } from '../ui/gds'
import Logo from './Logo'

const WORKSPACES = ['GDS Core', 'GDS Sandbox', 'GDS Labs']

function SelectorButton({ icon: Icon, label, value, open, onClick, swatch }: { icon: typeof Building2; label: string; value: string; open: boolean; onClick: () => void; swatch?: string }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-haspopup="menu" className="sl flex h-10 max-w-[220px] items-center gap-2 rounded-md border border-outline-variant px-3 text-left">
      {swatch ? <span className="size-4 shrink-0 rounded-full" style={{ background: swatch }} aria-hidden /> : <Icon size={16} className="shrink-0 text-on-surface-variant" aria-hidden />}
      <span className="min-w-0 leading-tight">
        <span className="block text-[10px] font-medium tracking-[0.04em] text-on-surface-variant uppercase">{label}</span>
        <span className="block truncate text-[13px] font-medium">{value}</span>
      </span>
      <ChevronDown size={14} className={cx('shrink-0 text-on-surface-variant transition-transform', open && 'rotate-180')} aria-hidden />
    </button>
  )
}

export default function Header({ onMenu }: { onMenu: () => void }) {
  const s = useStore()
  const unread = s.notifications.filter((n) => !n.read).length

  const orgMenu = (close: () => void) => (
    <div role="menu" className="py-2">
      <p className="px-4 pt-1 pb-2 text-xs font-semibold text-on-surface-variant">Organisations</p>
      {s.orgs.map((o) => (
        <button
          key={o.id}
          role="menuitemradio"
          aria-checked={o.id === s.org.id}
          type="button"
          onClick={() => {
            s.selectOrg(o.id)
            s.toast(`Switched to ${o.name}`)
            close()
          }}
          className={cx('sl flex w-full items-center gap-3 px-4 py-2 text-left', o.id === s.org.id && 'bg-secondary-container text-on-secondary-container')}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white" style={{ background: o.primary }}>
            {o.monogram}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{o.name}</span>
            <span className="block text-xs text-on-surface-variant">
              {o.label} · {o.products.length} products
            </span>
          </span>
          {o.id === s.org.id && <Check size={16} aria-hidden />}
        </button>
      ))}
      <div className="mt-1 border-t border-outline-variant pt-1">
        <MenuItem icon={Building2} onClick={() => (navigate('themes/organisations'), close())}>
          Manage organisations
        </MenuItem>
      </div>
    </div>
  )

  const productMenu = (close: () => void) => (
    <div role="menu" className="py-2">
      <p className="px-4 pt-1 pb-2 text-xs font-semibold text-on-surface-variant">{s.org.name} products</p>
      {s.org.products.map((p) => (
        <MenuItem
          key={p.id}
          icon={Package}
          selected={p.id === s.product.id}
          onClick={() => {
            s.selectProduct(p.id)
            s.toast(`Theme: ${p.name}`)
            close()
          }}
        >
          {p.name}
        </MenuItem>
      ))}
      <div className="mt-1 border-t border-outline-variant pt-1">
        <MenuItem icon={Palette} onClick={() => (navigate('themes/product'), close())}>
          Edit product theme
        </MenuItem>
      </div>
    </div>
  )

  return (
    <header className="z-[100] flex h-16 shrink-0 items-center gap-2 border-b border-outline-variant bg-surface px-3 md:px-4">
      <IconButton icon={Menu} label="Open navigation" onClick={onMenu} className="md:hidden" />
      <a href="#/overview" className="flex shrink-0 items-center gap-2.5 rounded-md pr-2" aria-label="GDS Global Design System, go to overview">
        <Logo />
        <span className="hidden leading-tight sm:block">
          <span className="block text-[15px] font-bold tracking-[-0.01em]">GDS</span>
          <span className="block text-[11px] text-on-surface-variant">Global Design System</span>
        </span>
      </a>

      <div className="mx-1 hidden h-8 w-px bg-outline-variant xl:block" aria-hidden />

      <div className="hidden xl:block">
        <Popover align="left" width={240} trigger={({ open, toggle }) => <SelectorButton icon={Layers3} label="Workspace" value={s.workspace} open={open} onClick={toggle} />}>
          {(close) => (
            <div role="menu" className="py-2">
              {WORKSPACES.map((w) => (
                <MenuItem key={w} icon={Layers3} selected={w === s.workspace} onClick={() => (s.set('workspace', w), s.toast(`Workspace: ${w}`), close())}>
                  {w}
                </MenuItem>
              ))}
            </div>
          )}
        </Popover>
      </div>
      <div className="hidden lg:block">
        <Popover align="left" width={300} trigger={({ open, toggle }) => <SelectorButton icon={Building2} label="Organisation" value={s.org.name} open={open} onClick={toggle} swatch={s.org.primary} />}>
          {orgMenu}
        </Popover>
      </div>
      <div className="hidden lg:block">
        <Popover align="left" width={260} trigger={({ open, toggle }) => <SelectorButton icon={Package} label="Product theme" value={s.product.name} open={open} onClick={toggle} swatch={s.theme.primarySource} />}>
          {productMenu}
        </Popover>
      </div>

      <div className="flex-1" />

      <button
        type="button"
        onClick={() => s.setPaletteOpen(true)}
        className="sl hidden h-10 w-full max-w-[320px] items-center gap-2 rounded-full bg-surface-high px-4 text-sm text-on-surface-variant sm:flex"
        aria-label="Search components, tokens and pages"
      >
        <Search size={18} aria-hidden />
        <span className="flex-1 text-left">Search GDS…</span>
        <kbd className="rounded-xs border border-outline-variant px-1.5 font-mono text-[11px]">⌘K</kbd>
      </button>
      <IconButton icon={Search} label="Search" onClick={() => s.setPaletteOpen(true)} className="sm:hidden" />

      <div className="lg:hidden">
        <Popover width={300} trigger={({ toggle }) => <IconButton icon={Palette} label="Organisation and product theme" onClick={toggle} />}>
          {(close) => (
            <div>
              {orgMenu(close)}
              <div className="border-t border-outline-variant">{productMenu(close)}</div>
            </div>
          )}
        </Popover>
      </div>

      <button type="button" onClick={() => navigate('ops/releases')} className="hidden md:block" aria-label="System version 1.0.0, view releases">
        <Badge tone="primary">v1.0.0</Badge>
      </button>

      <IconButton icon={s.dark ? Sun : Moon} label={s.dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => s.set('dark', !s.dark)} />

      <Popover
        width={340}
        trigger={({ toggle }) => <IconButton icon={Bell} label={`Notifications, ${unread} unread`} onClick={toggle} badge={unread || undefined} />}
      >
        {(close) => (
          <div>
            <div className="flex items-center justify-between px-4 py-3">
              <h2 className="text-sm font-semibold">Notifications</h2>
              <button type="button" className="text-xs font-medium text-primary hover:underline disabled:opacity-40" disabled={!unread} onClick={() => s.set('notifications', (n) => n.map((x) => ({ ...x, read: true })))}>
                Mark all read
              </button>
            </div>
            <ul className="max-h-80 overflow-y-auto border-t border-outline-variant">
              {s.notifications.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => {
                      s.set('notifications', (all) => all.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
                      navigate(n.link)
                      close()
                    }}
                    className="sl flex w-full gap-3 px-4 py-3 text-left"
                  >
                    <span className={cx('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-primary')} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-2 text-sm font-medium">
                        {n.title}
                        <span className="text-xs font-normal text-on-surface-variant">{n.time}</span>
                      </span>
                      <span className="block text-[13px] text-on-surface-variant">{n.body}</span>
                    </span>
                    {!n.read && <span className="sr-only">Unread</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Popover>

      <Popover width={280} trigger={({ toggle }) => <IconButton icon={CircleHelp} label="Help" onClick={toggle} className="hidden sm:inline-flex" />}>
        {(close) => (
          <div role="menu" className="py-2">
            <MenuItem icon={BookOpen} onClick={() => (navigate('getting-started'), close())}>
              Getting started guide
            </MenuItem>
            <MenuItem icon={BookOpen} onClick={() => (navigate('ops/docs'), close())}>
              Documentation
            </MenuItem>
            <MenuItem icon={Keyboard} onClick={() => (s.setPaletteOpen(true), close())} hint="⌘K">
              Command palette
            </MenuItem>
            <div className="mx-4 mt-2 rounded-md bg-surface-high p-3 text-xs text-on-surface-variant">
              Keyboard: <kbd className="font-mono">⌘K</kbd> search · <kbd className="font-mono">Esc</kbd> close overlays · Arrow keys move between tabs.
            </div>
          </div>
        )}
      </Popover>

      <Popover
        width={280}
        trigger={({ toggle }) => (
          <button type="button" onClick={toggle} aria-label="Account menu" className="ml-1 rounded-full">
            <Avatar name="Alex Morgan" size={36} />
          </button>
        )}
      >
        {(close) => (
          <div>
            <div className="flex items-center gap-3 px-4 py-4">
              <Avatar name="Alex Morgan" size={40} />
              <div>
                <p className="text-sm font-semibold">Alex Morgan</p>
                <p className="text-xs text-on-surface-variant">Lead Designer · System Maintainer</p>
              </div>
            </div>
            <div role="menu" className="border-t border-outline-variant py-2">
              <MenuItem icon={User} onClick={() => (navigate('ops/contributions'), close())}>
                My contributions
              </MenuItem>
              <MenuItem icon={s.dark ? Sun : Moon} onClick={() => s.set('dark', !s.dark)}>
                {s.dark ? 'Light mode' : 'Dark mode'}
              </MenuItem>
              <MenuItem icon={RotateCcw} onClick={() => (s.reset(), close())}>
                Reset workspace sample data
              </MenuItem>
              <MenuItem icon={LogOut} onClick={() => (s.toast('Sign out is unavailable in this prototype workspace'), close())}>
                Sign out
              </MenuItem>
            </div>
          </div>
        )}
      </Popover>
    </header>
  )
}
