import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, CornerDownLeft, FileText, Moon, Paintbrush, Search, Hash } from 'lucide-react'
import { useStore } from '../lib/store'
import { ALL_NAV } from '../data/nav'
import { SEMANTIC_TOKENS, COMPONENT_TOKENS, SPACING } from '../data/foundations'
import { navigate } from '../lib/router'
import { cx } from '../ui/gds'

type Item = { id: string; group: string; label: string; hint?: string; icon: typeof Box; run: () => void }

export default function CommandPalette() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        s.setPaletteOpen(!s.paletteOpen)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [s])

  useEffect(() => {
    if (s.paletteOpen) {
      setQ('')
      setIdx(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [s.paletteOpen])

  const items = useMemo<Item[]>(() => {
    const close = () => s.setPaletteOpen(false)
    const all: Item[] = [
      ...ALL_NAV.map((n) => ({ id: 'nav-' + n.path, group: 'Pages', label: n.label, hint: n.section, icon: FileText, run: () => (navigate(n.path), close()) })),
      ...s.components.map((c) => ({ id: 'c-' + c.id, group: 'Components', label: c.name, hint: c.status, icon: Box, run: () => (navigate(`components/${c.category}/${c.id}`), close()) })),
      ...[...SEMANTIC_TOKENS, ...COMPONENT_TOKENS].map((t) => ({ id: 't-' + t.token, group: 'Tokens', label: t.token, hint: s.theme.tokens[t.key], icon: Hash, run: () => (navigate('foundations/color'), close()) })),
      ...SPACING.map((t) => ({ id: 't-' + t.token, group: 'Tokens', label: t.token, hint: t.px + 'px', icon: Hash, run: () => (navigate('foundations/spacing'), close()) })),
      { id: 'a-dark', group: 'Actions', label: s.dark ? 'Switch to light mode' : 'Switch to dark mode', icon: Moon, run: () => (s.set('dark', !s.dark), close()) },
      ...s.orgs.map((o) => ({ id: 'a-org-' + o.id, group: 'Actions', label: `Switch organisation: ${o.name}`, icon: Paintbrush, run: () => (s.selectOrg(o.id), s.toast(`Switched to ${o.name}`), close()) })),
    ]
    if (!q.trim()) return all.filter((i) => i.group === 'Pages' || i.group === 'Actions').slice(0, 14)
    const n = q.toLowerCase()
    return all.filter((i) => i.label.toLowerCase().includes(n) || i.hint?.toLowerCase().includes(n)).slice(0, 30)
  }, [q, s])

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${idx}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [idx])

  if (!s.paletteOpen) return null
  let last = ''
  return (
    <div className="fixed inset-0 z-[450] flex items-start justify-center p-4 pt-[12vh]">
      <div className="absolute inset-0 bg-black/40" onClick={() => s.setPaletteOpen(false)} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="animate-fade-up relative w-full max-w-[600px] overflow-hidden rounded-xl bg-surface-high shadow-e5">
        <div className="flex items-center gap-3 border-b border-outline-variant px-4">
          <Search size={20} className="text-on-surface-variant" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setIdx(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') (e.preventDefault(), setIdx((i) => Math.min(items.length - 1, i + 1)))
              if (e.key === 'ArrowUp') (e.preventDefault(), setIdx((i) => Math.max(0, i - 1)))
              if (e.key === 'Enter') items[idx]?.run()
              if (e.key === 'Escape') s.setPaletteOpen(false)
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[idx] ? 'pi-' + idx : undefined}
            placeholder="Search pages, components, tokens or actions"
            className="h-14 flex-1 bg-transparent text-base outline-none focus-visible:outline-none"
          />
          <kbd className="rounded-xs border border-outline-variant px-1.5 font-mono text-[11px] text-on-surface-variant">Esc</kbd>
        </div>
        <ul id="palette-list" ref={listRef} role="listbox" className="scrollbar-thin max-h-[50vh] overflow-y-auto py-2">
          {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-on-surface-variant">No results for “{q}”. Try a component name or token like “color.primary”.</li>}
          {items.map((it, i) => {
            const header = it.group !== last ? it.group : null
            last = it.group
            const Icon = it.icon
            return (
              <li key={it.id} role="presentation">
                {header && <p className="px-4 pt-3 pb-1 text-[11px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">{header}</p>}
                <div
                  id={'pi-' + i}
                  data-idx={i}
                  role="option"
                  aria-selected={i === idx}
                  onMouseEnter={() => setIdx(i)}
                  onClick={it.run}
                  className={cx('mx-2 flex h-10 cursor-pointer items-center gap-3 rounded-md px-3 text-sm', i === idx && 'bg-secondary-container text-on-secondary-container')}
                >
                  <Icon size={16} className="shrink-0 opacity-70" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{it.label}</span>
                  {it.hint && <span className="truncate font-mono text-xs opacity-70">{it.hint}</span>}
                  {i === idx && <CornerDownLeft size={14} className="opacity-60" aria-hidden />}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
