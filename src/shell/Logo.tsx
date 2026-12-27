export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--c-primary)" />
      <path d="M9 9h7a7 7 0 0 1 0 14H9z" fill="var(--c-on-primary)" opacity="0.95" />
      <circle cx="22" cy="10.5" r="3" fill="var(--c-primary-container)" />
      <rect x="19" y="18" width="6" height="6" rx="1.5" fill="var(--c-on-primary)" opacity="0.55" />
    </svg>
  )
}
