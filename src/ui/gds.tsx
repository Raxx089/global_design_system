import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Check, ChevronDown, Copy, Info, Loader2, X, AlertCircle, CheckCircle2, Minus } from 'lucide-react'
import type { Lifecycle } from '../data/components'
import { useCopy } from '../lib/store'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

/* ---------- Buttons ---------- */

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'outlined' | 'text' | 'destructive'
export type Size = 'sm' | 'md' | 'lg'
export type ForcedState = 'hover' | 'focus' | 'pressed' | undefined

const BTN_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary shadow-none hover:shadow-e1',
  secondary: 'bg-secondary-container text-on-secondary-container',
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
  outlined: 'border border-outline text-primary bg-transparent',
  text: 'text-primary bg-transparent',
  destructive: 'bg-error text-on-error',
}
const BTN_SIZE: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: Size
  loading?: boolean
  force?: ForcedState
  icon?: LucideIcon
  iconRight?: LucideIcon
}

export function Button({ variant = 'primary', size = 'md', loading, force, icon: Icon, iconRight: IconR, className, children, disabled, ...rest }: ButtonProps) {
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 18
  return (
    <button
      type="button"
      data-force={force}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'sl inline-flex shrink-0 items-center justify-center rounded-full font-medium tracking-[0.01em] whitespace-nowrap transition-[box-shadow,background-color] duration-150 select-none',
        BTN_VARIANT[variant],
        BTN_SIZE[size],
        variant === 'text' && 'px-3',
        (disabled || loading) && 'pointer-events-none opacity-[0.38] saturate-0',
        loading && 'opacity-70 saturate-100',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 size={iconSize} className="animate-spin" aria-hidden /> : Icon && <Icon size={iconSize} aria-hidden />}
      {children}
      {IconR && !loading && <IconR size={iconSize} aria-hidden />}
    </button>
  )
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon
  label: string
  variant?: 'standard' | 'filled' | 'tonal' | 'outlined'
  size?: Size
  force?: ForcedState
  badge?: number | boolean
}

export function IconButton({ icon: Icon, label, variant = 'standard', size = 'md', force, badge, className, ...rest }: IconButtonProps) {
  const dim = size === 'sm' ? 'size-8' : size === 'lg' ? 'size-12' : 'size-10'
  const v = {
    standard: 'text-on-surface-variant',
    filled: 'bg-primary text-on-primary',
    tonal: 'bg-secondary-container text-on-secondary-container',
    outlined: 'border border-outline-variant text-on-surface-variant',
  }[variant]
  return (
    <button type="button" aria-label={label} title={label} data-force={force} className={cx('sl relative inline-flex shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40', dim, v, className)} {...rest}>
      <Icon size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} aria-hidden />
      {badge ? (
        <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] leading-4 font-semibold text-on-error">
          {typeof badge === 'number' ? badge : ''}
        </span>
      ) : null}
    </button>
  )
}

/* ---------- Status & badges ---------- */

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info' | 'tertiary'
const TONE: Record<Tone, string> = {
  neutral: 'bg-surface-highest text-on-surface-variant',
  primary: 'bg-primary-container text-on-primary-container',
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  info: 'bg-info-container text-on-info-container',
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
}

export function Badge({ tone = 'neutral', children, dot, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cx('inline-flex h-6 shrink-0 items-center gap-1.5 rounded-sm px-2 text-xs font-medium whitespace-nowrap', TONE[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  )
}

export const LIFECYCLE_TONE: Record<Lifecycle, Tone> = {
  Draft: 'neutral',
  'In Review': 'info',
  Approved: 'success',
  Deprecated: 'warning',
  Archived: 'neutral',
}

export function StatusBadge({ status }: { status: Lifecycle }) {
  return (
    <Badge tone={LIFECYCLE_TONE[status]} dot>
      {status}
    </Badge>
  )
}

/* ---------- Chips ---------- */

export function Chip({ selected, onClick, children, icon: Icon, onRemove, className }: { selected?: boolean; onClick?: () => void; children: ReactNode; icon?: LucideIcon; onRemove?: () => void; className?: string }) {
  return (
    <span className={cx('inline-flex h-8 items-center rounded-sm border text-sm font-medium transition-colors', selected ? 'border-transparent bg-secondary-container text-on-secondary-container' : 'border-outline-variant text-on-surface-variant', className)}>
      <button type="button" onClick={onClick} aria-pressed={onClick ? !!selected : undefined} className={cx('sl inline-flex h-full items-center gap-1.5 rounded-sm px-3', onRemove && 'pr-1')}>
        {selected ? <Check size={16} aria-hidden /> : Icon ? <Icon size={16} aria-hidden /> : null}
        {children}
      </button>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${typeof children === 'string' ? children : ''}`} className="sl mr-1 inline-flex size-6 items-center justify-center rounded-full">
          <X size={14} aria-hidden />
        </button>
      )}
    </span>
  )
}

/* ---------- Surfaces ---------- */

export function Card({ children, className, as: As = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' } & Record<string, unknown>) {
  return (
    <As className={cx('rounded-md border border-outline-variant bg-surface-lowest', className)} {...rest}>
      {children}
    </As>
  )
}

export function Panel({ title, description, action, children, className, bodyClass }: { title: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClass?: string }) {
  return (
    <Card as="section" className={cx('flex flex-col', className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4 pb-3">
        <div className="min-w-0">
          <h2 className="text-base leading-6 font-semibold tracking-[0.01em]">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-on-surface-variant">{description}</p>}
        </div>
        {action}
      </header>
      <div className={cx('px-5 pb-5', bodyClass)}>{children}</div>
    </Card>
  )
}

export function PageHeader({ title, description, actions, meta, eyebrow }: { title: string; description?: ReactNode; actions?: ReactNode; meta?: ReactNode; eyebrow?: string }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-semibold tracking-[0.08em] text-primary uppercase">{eyebrow}</p>}
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.01em]">{title}</h1>
        {description && <p className="mt-1.5 text-[15px] leading-6 text-on-surface-variant">{description}</p>}
        {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function SampleNote({ children = 'Illustrative sample data. Not connected to a live Figma library, repository or production data source.' }: { children?: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-1.5 rounded-sm bg-surface-container px-2 py-1 text-xs text-on-surface-variant">
      <Info size={14} aria-hidden /> {children}
    </p>
  )
}

/* ---------- Form controls ---------- */

export type FieldState = 'default' | 'hover' | 'focus' | 'filled' | 'disabled' | 'error' | 'success' | 'readonly'

type TextFieldProps = {
  label: string
  value?: string
  onChange?: (v: string) => void
  placeholder?: string
  helper?: string
  error?: string
  success?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  force?: 'hover' | 'focus'
  multiline?: boolean
  rows?: number
  leading?: LucideIcon
  trailing?: ReactNode
  type?: string
  className?: string
  size?: Size
  id?: string
}

export function TextField({ label, value, onChange, placeholder, helper, error, success, required, disabled, readOnly, force, multiline, rows = 3, leading: Lead, trailing, type = 'text', className, size = 'md', id }: TextFieldProps) {
  const autoId = useId()
  const fid = id ?? autoId
  const msgId = fid + '-msg'
  const msg = error ?? success ?? helper
  const h = size === 'sm' ? 'h-9' : size === 'lg' ? 'h-12' : 'h-10'
  const border = error
    ? 'border-error focus-within:border-error'
    : success
      ? 'border-success'
      : force === 'focus'
        ? 'border-primary ring-1 ring-primary'
        : force === 'hover'
          ? 'border-on-surface'
          : 'border-outline hover:border-on-surface focus-within:border-primary focus-within:ring-1 focus-within:ring-primary'
  const Field = multiline ? 'textarea' : 'input'
  return (
    <div className={cx('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={fid} className={cx('text-[13px] font-medium', error ? 'text-error' : 'text-on-surface-variant', disabled && 'opacity-50')}>
        {label}
        {required && (
          <span className="ml-0.5 text-error" aria-hidden>
            *
          </span>
        )}
      </label>
      <div className={cx('flex items-center gap-2 rounded-xs border bg-surface-lowest px-3 transition-colors', multiline ? 'py-2' : h, border, disabled && 'pointer-events-none opacity-[0.38]', readOnly && 'border-dashed bg-surface-container')}>
        {Lead && <Lead size={18} className="shrink-0 text-on-surface-variant" aria-hidden />}
        <Field
          id={fid}
          type={multiline ? undefined : type}
          rows={multiline ? rows : undefined}
          value={value}
          onChange={(e: { target: { value: string } }) => onChange?.(e.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={!!error || undefined}
          aria-describedby={msg ? msgId : undefined}
          className="min-w-0 flex-1 resize-none bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant/70 focus-visible:outline-none"
        />
        {error && <AlertCircle size={18} className="shrink-0 text-error" aria-hidden />}
        {success && !error && <CheckCircle2 size={18} className="shrink-0 text-success" aria-hidden />}
        {trailing}
      </div>
      {msg && (
        <p id={msgId} className={cx('text-xs', error ? 'text-error' : success ? 'text-success' : 'text-on-surface-variant')} role={error ? 'alert' : undefined}>
          {msg}
        </p>
      )}
    </div>
  )
}

export function SelectField<T extends string>({ label, value, onChange, options, className, hideLabel, size = 'md', disabled }: { label: string; value: T; onChange: (v: T) => void; options: (T | { value: T; label: string })[]; className?: string; hideLabel?: boolean; size?: Size; disabled?: boolean }) {
  const id = useId()
  return (
    <div className={cx('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={id} className={cx('text-[13px] font-medium text-on-surface-variant', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value as T)}
          className={cx('w-full appearance-none rounded-xs border border-outline bg-surface-lowest pr-9 pl-3 text-sm text-on-surface transition-colors hover:border-on-surface disabled:opacity-40', size === 'sm' ? 'h-8' : 'h-10')}
        >
          {options.map((o) => {
            const v = typeof o === 'string' ? o : o.value
            const l = typeof o === 'string' ? o : o.label
            return (
              <option key={v} value={v}>
                {l}
              </option>
            )
          })}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-on-surface-variant" aria-hidden />
      </div>
    </div>
  )
}

export function Checkbox({ checked, onChange, label, indeterminate, disabled, error, description }: { checked: boolean; onChange?: (v: boolean) => void; label?: ReactNode; indeterminate?: boolean; disabled?: boolean; error?: boolean; description?: string }) {
  return (
    <label className={cx('group inline-flex cursor-pointer items-start gap-3 text-sm', disabled && 'pointer-events-none opacity-40')}>
      <span className="sl relative -m-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-primary">
        <input type="checkbox" className="peer absolute inset-0 cursor-pointer opacity-0" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} aria-checked={indeterminate ? 'mixed' : checked} />
        <span
          className={cx(
            'flex size-[18px] items-center justify-center rounded-xs border-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary',
            checked || indeterminate ? (error ? 'border-error bg-error text-on-error' : 'border-primary bg-primary text-on-primary') : error ? 'border-error' : 'border-on-surface-variant',
          )}
        >
          {indeterminate ? <Minus size={14} strokeWidth={3} /> : checked ? <Check size={14} strokeWidth={3} /> : null}
        </span>
      </span>
      {label && (
        <span className="pt-px">
          <span className="text-on-surface">{label}</span>
          {description && <span className="block text-xs text-on-surface-variant">{description}</span>}
        </span>
      )}
    </label>
  )
}

export function Radio({ checked, onChange, label, name, disabled }: { checked: boolean; onChange?: () => void; label: ReactNode; name: string; disabled?: boolean }) {
  return (
    <label className={cx('inline-flex cursor-pointer items-center gap-3 text-sm', disabled && 'pointer-events-none opacity-40')}>
      <span className="sl relative -m-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-primary">
        <input type="radio" name={name} className="peer absolute inset-0 cursor-pointer opacity-0" checked={checked} disabled={disabled} onChange={() => onChange?.()} />
        <span className={cx('flex size-5 items-center justify-center rounded-full border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary', checked ? 'border-primary' : 'border-on-surface-variant')}>
          {checked && <span className="size-2.5 rounded-full bg-primary" />}
        </span>
      </span>
      <span className="text-on-surface">{label}</span>
    </label>
  )
}

export function Switch({ checked, onChange, label, disabled, hideLabel }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; hideLabel?: boolean }) {
  return (
    <label className={cx('inline-flex cursor-pointer items-center gap-3 text-sm', disabled && 'pointer-events-none opacity-40')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={hideLabel ? label : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx('relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition-colors duration-150', checked ? 'border-primary bg-primary' : 'border-outline bg-surface-highest')}
      >
        <span className={cx('flex items-center justify-center rounded-full shadow-e1 transition-all duration-150', checked ? 'translate-x-[22px] size-5 bg-on-primary text-primary' : 'translate-x-1 size-4 bg-outline')}>
          {checked && <Check size={12} strokeWidth={3} />}
        </span>
      </button>
      {!hideLabel && <span className="text-on-surface">{label}</span>}
    </label>
  )
}

export function Slider({ value, onChange, label, min = 0, max = 100, step = 1, disabled }: { value: number; onChange: (v: number) => void; label: string; min?: number; max?: number; step?: number; disabled?: boolean }) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className={cx('flex flex-col gap-1', disabled && 'opacity-40')}>
      <div className="flex justify-between text-[13px] font-medium text-on-surface-variant">
        <label htmlFor={id}>{label}</label>
        <span className="font-mono text-xs">{value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full accent-[var(--c-primary)]"
        style={{ background: `linear-gradient(to right, var(--c-primary) ${pct}%, var(--c-secondary-container) ${pct}%)` }}
      />
    </div>
  )
}

/* ---------- Tabs ---------- */

export function Tabs<T extends string>({ tabs, value, onChange, className, label = 'Tabs' }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; className?: string; label?: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = -1
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length
    if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length
    if (e.key === 'Home') n = 0
    if (e.key === 'End') n = tabs.length - 1
    if (n >= 0) {
      e.preventDefault()
      onChange(tabs[n].id)
      refs.current[n]?.focus()
    }
  }
  return (
    <div role="tablist" aria-label={label} className={cx('scrollbar-thin flex overflow-x-auto border-b border-outline-variant', className)}>
      {tabs.map((t, i) => {
        const active = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cx('sl relative flex h-11 shrink-0 items-center gap-2 px-4 text-sm font-medium whitespace-nowrap transition-colors', active ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface')}
          >
            {t.label}
            {t.count !== undefined && <span className={cx('rounded-full px-1.5 text-[11px] leading-4', active ? 'bg-primary text-on-primary' : 'bg-surface-highest')}>{t.count}</span>}
            {active && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full bg-primary" aria-hidden />}
          </button>
        )
      })}
    </div>
  )
}

export function Segmented<T extends string>({ options, value, onChange, label, size = 'md' }: { options: { id: T; label: string; icon?: LucideIcon }[]; value: T; onChange: (v: T) => void; label: string; size?: 'sm' | 'md' }) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('inline-flex rounded-full border border-outline', size === 'sm' ? 'h-8' : 'h-10')}>
      {options.map((o, i) => {
        const active = o.id === value
        const Icon = o.icon
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={cx(
              'sl inline-flex items-center gap-1.5 px-3 text-[13px] font-medium',
              i > 0 && 'border-l border-outline',
              i === 0 && 'rounded-l-full pl-4',
              i === options.length - 1 && 'rounded-r-full pr-4',
              active ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface',
            )}
          >
            {active ? <Check size={14} aria-hidden /> : Icon ? <Icon size={14} aria-hidden /> : null}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Display ---------- */

export function Progress({ value, tone = 'primary', label, indeterminate, className }: { value?: number; tone?: 'primary' | 'success' | 'warning' | 'error'; label?: string; indeterminate?: boolean; className?: string }) {
  const bar = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', error: 'bg-error' }[tone]
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={indeterminate ? undefined : value} aria-valuemin={0} aria-valuemax={100} className={cx('h-1.5 w-full overflow-hidden rounded-full bg-surface-highest', className)}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', bar, indeterminate && 'animate-shimmer w-2/5')} style={indeterminate ? undefined : { width: `${value}%` }} />
    </div>
  )
}

export function Avatar({ name, size = 32, className }: { name: string; size?: number; className?: string }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('')
  const hues = ['bg-primary-container text-on-primary-container', 'bg-secondary-container text-on-secondary-container', 'bg-tertiary-container text-on-tertiary-container']
  const h = hues[name.length % hues.length]
  return (
    <span className={cx('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', h, className)} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden>
      {initials}
    </span>
  )
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-[600] mb-2 -translate-x-1/2 rounded-xs bg-inverse-surface px-2 py-1 text-xs whitespace-nowrap text-inverse-on-surface opacity-0 transition-opacity duration-150 group-focus-within/tt:opacity-100 group-hover/tt:opacity-100">
        {label}
      </span>
    </span>
  )
}

export function TokenName({ name, value, className }: { name: string; value?: string; className?: string }) {
  const copy = useCopy()
  return (
    <button type="button" onClick={() => copy(value ? `${name}: ${value}` : name, name)} title="Copy token" className={cx('sl group inline-flex items-center gap-1.5 rounded-xs px-1 py-0.5 text-left font-mono text-xs text-on-surface', className)}>
      {name}
      <Copy size={12} className="opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-60" aria-hidden />
    </button>
  )
}

export function CopyValue({ value, label }: { value: string; label?: string }) {
  const copy = useCopy()
  return (
    <button type="button" onClick={() => copy(value, label ?? value)} className="sl inline-flex items-center gap-1.5 rounded-xs px-1 py-0.5 font-mono text-xs text-on-surface-variant" title={`Copy ${value}`}>
      {value}
      <Copy size={12} aria-hidden className="opacity-50" />
    </button>
  )
}

export function Kpi({ label, value, delta, hint, icon: Icon, tone = 'primary' }: { label: string; value: ReactNode; delta?: string; hint?: string; icon?: LucideIcon; tone?: Tone }) {
  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-on-surface-variant">{label}</span>
        {Icon && (
          <span className={cx('inline-flex size-8 items-center justify-center rounded-md', TONE[tone])}>
            <Icon size={16} aria-hidden />
          </span>
        )}
      </div>
      <div className="text-[28px] leading-8 font-semibold tracking-[-0.01em] tabular-nums">{value}</div>
      {(delta || hint) && (
        <div className="flex items-center gap-2 text-xs text-on-surface-variant">
          {delta && <span className={cx('font-medium', delta.startsWith('-') ? 'text-error' : 'text-success')}>{delta}</span>}
          {hint}
        </div>
      )}
    </Card>
  )
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-surface-container text-on-surface-variant">
        <Icon size={28} aria-hidden />
      </span>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-on-surface-variant">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ---------- Overlays ---------- */

export function useOutside(ref: React.RefObject<HTMLElement | null>, onOutside: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside()
    }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onOutside()
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', h)
      document.removeEventListener('keydown', k)
    }
  }, [ref, onOutside, active])
}

export function Popover({ trigger, children, align = 'right', width = 280 }: { trigger: (p: { open: boolean; toggle: () => void }) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right'; width?: number }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useOutside(ref, () => setOpen(false), open)
  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div className={cx('animate-fade-up absolute top-full z-[200] mt-2 overflow-hidden rounded-xs bg-surface-container shadow-e2', align === 'right' ? 'right-0' : 'left-0')} style={{ width }}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}

export function MenuItem({ icon: Icon, children, onClick, selected, hint }: { icon?: LucideIcon; children: ReactNode; onClick: () => void; selected?: boolean; hint?: string }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className={cx('sl flex h-10 w-full items-center gap-3 px-4 text-left text-sm', selected && 'bg-secondary-container text-on-secondary-container')}>
      {Icon && <Icon size={18} className="shrink-0 text-on-surface-variant" aria-hidden />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint && <span className="text-xs text-on-surface-variant">{hint}</span>}
      {selected && <Check size={16} aria-hidden />}
    </button>
  )
}

export function Dialog({ open, onClose, title, description, children, actions, width = 520 }: { open: boolean; onClose: () => void; title: string; description?: string; children?: ReactNode; actions?: ReactNode; width?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const node = ref.current
    const first = node?.querySelector<HTMLElement>('input, textarea, select, button:not([data-close])')
    first?.focus()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && node) {
        const f = Array.from(node.querySelectorAll<HTMLElement>('button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])')).filter((el) => !el.hasAttribute('disabled'))
        if (!f.length) return
        const a = f[0]
        const z = f[f.length - 1]
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault()
          z.focus()
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault()
          a.focus()
        }
      }
    }
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('keydown', k)
      prev?.focus?.()
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} className="animate-fade-up relative flex max-h-[90vh] w-full flex-col rounded-xl bg-surface-high shadow-e3" style={{ maxWidth: width }}>
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <h2 id={titleId} className="text-xl leading-7 font-semibold">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-on-surface-variant">{description}</p>}
          </div>
          <IconButton icon={X} label="Close dialog" onClick={onClose} data-close size="sm" />
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {actions && <div className="flex flex-wrap justify-end gap-2 px-6 pb-6">{actions}</div>}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, title, children, actions, width = 480 }: { open: boolean; onClose: () => void; title: string; children: ReactNode; actions?: ReactNode; width?: number }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[400] flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
      <aside role="dialog" aria-modal="true" aria-label={title} className="relative flex h-full w-full flex-col bg-surface-low shadow-e5" style={{ maxWidth: width, animation: 'gds-fade-up 250ms cubic-bezier(0.05,0.7,0.1,1)' }}>
        <div className="flex items-center justify-between gap-4 border-b border-outline-variant px-6 py-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <IconButton icon={X} label="Close panel" onClick={onClose} size="sm" />
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {actions && <div className="flex justify-end gap-2 border-t border-outline-variant px-6 py-4">{actions}</div>}
      </aside>
    </div>
  )
}

/* ---------- Tables ---------- */

export const th = 'h-10 px-4 text-left text-xs font-semibold tracking-[0.02em] text-on-surface-variant whitespace-nowrap'
export const td = 'h-12 px-4 text-sm border-t border-outline-variant'

export function DefinitionList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(110px,auto)_1fr] gap-x-6 gap-y-2.5 text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-on-surface-variant">{k}</dt>
          <dd className="min-w-0 text-on-surface">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
