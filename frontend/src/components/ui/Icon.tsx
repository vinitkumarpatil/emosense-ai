import type { SVGProps } from 'react';

// A small, dependency-free icon set (stroke-based, inherits currentColor).
// Keeping icons inline avoids adding an icon library to the pinned deps.

export type IconName =
  | 'logo'
  | 'home'
  | 'camera'
  | 'camera-off'
  | 'chat'
  | 'chart'
  | 'settings'
  | 'play'
  | 'stop'
  | 'shield'
  | 'alert'
  | 'check'
  | 'refresh'
  | 'trash'
  | 'close'
  | 'send'
  | 'sparkles'
  | 'info';

const PATHS: Record<IconName, JSX.Element> = {
  logo: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2" />
      <path d="M9 10h.01M15 10h.01" />
    </>
  ),
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </>
  ),
  camera: (
    <>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7H7l1.5-2h7L17 7h2.5A1.5 1.5 0 0 1 21 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18Z" />
      <circle cx="12" cy="12.5" r="3.2" />
    </>
  ),
  'camera-off': (
    <>
      <path d="M3 3l18 18" />
      <path d="M8.5 5H15l1.5 2H19.5A1.5 1.5 0 0 1 21 8.5V18m-2.1 1.4A1.5 1.5 0 0 1 18 19.5h-15A1.5 1.5 0 0 1 1.5 18V8.5A1.5 1.5 0 0 1 3 7h1" />
    </>
  ),
  chat: (
    <>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9A1.5 1.5 0 0 1 18.5 16H9l-4 4V5.5Z" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-4M12 16V7M16 16v-6" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
    </>
  ),
  play: <path d="M7 5l12 7-12 7V5Z" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6Z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3 2.5 20h19Z" />
      <path d="M12 9v5M12 17h.01" />
    </>
  ),
  check: <path d="M4.5 12.5 10 18 20 6" />,
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-1.5 5" />
      <path d="M20 5v6h-6" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  send: <path d="M4 12l16-7-7 16-2.5-6.5L4 12Z" />,
  sparkles: (
    <>
      <path d="M12 3l1.8 4.5L18 9l-4.2 1.5L12 15l-1.8-4.5L6 9l4.2-1.5Z" />
      <path d="M18 15l.9 2.2L21 18l-2.1.8L18 21l-.9-2.2L15 18l2.1-.8Z" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
};

export function Icon({
  name,
  size = 20,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}
