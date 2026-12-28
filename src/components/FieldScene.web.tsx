import { useId } from 'react';

/** Drawing beside the login form: crop rows running to the hills at sunrise. */
export function FieldScene() {
  // Unique names: the login and code pages can both be in the document at once.
  const id = useId();
  // Rows fan out from one point on the horizon.
  const rows = Array.from({ length: 15 }, (_, i) => (i - 7) * 150);
  return (
    <svg
      viewBox="0 0 800 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#123D2C" />
          <stop offset="0.45" stopColor="#1F5A3E" />
          <stop offset="0.62" stopColor="#7FA65A" />
        </linearGradient>
        <linearGradient id={`${id}field`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5F9A3F" />
          <stop offset="1" stopColor="#24612F" />
        </linearGradient>
      </defs>
      <rect width="800" height="900" fill={`url(#${id}sky)`} />
      <circle cx="560" cy="535" r="72" fill="#F6D06F" />
      <path d="M0 560 C120 500 210 520 320 550 S560 480 800 545 V700 H0Z" fill="#4C8447" />
      <path d="M0 596 C160 560 300 610 460 584 S700 560 800 590 V700 H0Z" fill="#397340" />
      <path d="M0 622 C200 606 600 606 800 622 V900 H0Z" fill={`url(#${id}field)`} />
      {rows.map((x) => (
        <path key={x} d={`M400 613 L${400 + x * 1.55 - 26} 900 H${400 + x * 1.55 + 26}Z`} fill="#174A27" opacity="0.55" />
      ))}
      <path d="M0 622 C200 606 600 606 800 622" fill="none" stroke="#A9CC6A" strokeWidth="3" />
    </svg>
  );
}
