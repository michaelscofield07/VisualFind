type LogoProps = {
  dark?: boolean;
  className?: string;
  markOnly?: boolean;
};

export function Logo({ dark = false, className = '', markOnly = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`relative grid h-8 w-8 place-items-center rounded-[9px] ${
          dark ? 'bg-ivory' : 'bg-ink'
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M4 8.5V6.5A2.5 2.5 0 0 1 6.5 4h2M15.5 4h2A2.5 2.5 0 0 1 20 6.5v2M20 15.5v2a2.5 2.5 0 0 1-2.5 2.5h-2M8.5 20h-2A2.5 2.5 0 0 1 4 17.5v-2"
            stroke={dark ? '#111111' : '#FFF785'}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.7" fill={dark ? '#111111' : '#FFF785'} />
        </svg>
      </span>
      {markOnly ? null : (
        <span
          className={`text-[19px] font-semibold leading-none tracking-[-0.02em] ${
            dark ? 'text-ivory' : 'text-ink'
          }`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          VisualFind
        </span>
      )}
    </span>
  );
}
