interface VulcanMarkProps {
  size?: number;
  variant?: 'badge' | 'bare';
}

/**
 * Approved Vulcan mark:
 * - Serif V with outward-facing top serifs
 * - Front-facing head formed by negative space
 * - Small pointed ears cutting into the V's arms
 * - Open top, no hair, crossbar, or facial features
 * - Mobile/app badge uses warm ivory (#F4EFE7) on aubergine (#352238)
 */
export function VulcanMark({ size = 32, variant = 'badge' }: VulcanMarkProps) {
  const svg = (
    <svg
      width={variant === 'badge' ? size * 0.64 : size}
      height={variant === 'badge' ? size * 0.64 : size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Left arm of serif V with outward top serif and pointed ear notch */}
      <path
        d="M6 10 H24 V14.5 H19.2 L24.8 31.5 L21.2 28.5 L25.6 34.8 L32 52 L28.2 54 L12.4 14.5 H6 V10 Z"
        fill={variant === 'badge' ? '#F4EFE7' : '#352238'}
      />
      {/* Right arm of serif V with outward top serif and pointed ear notch */}
      <path
        d="M58 10 H40 V14.5 H44.8 L39.2 31.5 L42.8 28.5 L38.4 34.8 L32 52 L35.8 54 L51.6 14.5 H58 V10 Z"
        fill={variant === 'badge' ? '#F4EFE7' : '#352238'}
      />
      {/* Crisp V apex join */}
      <path
        d="M28.2 54 L32 58 L35.8 54 L32 45.5 Z"
        fill={variant === 'badge' ? '#F4EFE7' : '#352238'}
      />
    </svg>
  );

  if (variant === 'bare') return svg;

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        background: '#352238',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 1px 3px rgba(53, 34, 56, 0.22)',
      }}
      aria-hidden="true"
    >
      {svg}
    </span>
  );
}
