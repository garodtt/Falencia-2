import type { ReactElement } from 'react';

// Ícones de traço (24×24, cor = currentColor). Ícone novo = uma entrada aqui; ele aparece sozinho
// no sandbox (seção Peças).
export const ICONS: Record<string, ReactElement> = {
  // características
  hat: (
    <>
      <path d="M3 20h18M7 20l4-15c.3-1 1.7-1 2 0l4 15" />
      <path d="M9 13h6" />
    </>
  ),
  scar: (
    <>
      <path d="M5 20l4-4-2-2 5-5-2-2 5-5" />
      <path d="M7.5 15.5l2-2M12.5 10.5l2-2" />
    </>
  ),
  monocle: (
    <>
      <circle cx="10" cy="10" r="5" />
      <path d="M14 6l2-2M13.5 13.5c2 2 3 5 2 8.5" />
    </>
  ),
  stink: (
    <path d="M7 21c0-2.5 2-2.5 2-5s-2-2.5-2-5 2-2.5 2-5M12 21c0-2.5 2-2.5 2-5s-2-2.5-2-5 2-2.5 2-5M17 21c0-2.5 2-2.5 2-5s-2-2.5-2-5 2-2.5 2-5" />
  ),
  spiral: <path d="M12 12a1.5 1.5 0 1 1 1.5-1.5A3.5 3.5 0 1 1 10 7a5.5 5.5 0 1 1-4 9" />,
  sore: (
    <>
      <path d="M8 9c-1.5 2-1.5 5 0 7 1.5 2 3 2.5 4 2.5s2.5-.5 4-2.5c1.5-2 1.5-5 0-7-1.5-2-3-2.5-4-2.5s-2.5.5-4 2.5z" />
      <circle cx="12" cy="12" r="1.4" />
    </>
  ),
  // o resto
  // monte: uma pilha de cartas viradas
  deck: (
    <>
      <rect x="5" y="9" width="14" height="11" rx="2" />
      <path d="M7 6h10M9 3h6" />
    </>
  ),
  cards: (
    <>
      <rect x="4" y="6" width="11" height="15" rx="2" />
      <path d="M8 3h10a2 2 0 0 1 2 2v13" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </>
  ),
  crown: <path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="1" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <path d="M4 19V5" />
    </>
  ),
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h0M4 12h0M4 18h0" />,
  grave: (
    <>
      <path d="M7 21V10a5 5 0 0 1 10 0v11" />
      <path d="M4 21h16M10 12h4M12 10v5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3l10 18H2z" />
      <path d="M12 10v5M12 18h0" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5h0" />
    </>
  ),
  home: (
    <>
      <path d="M4 11l8-7 8 7v9H4z" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  rotate: (
    <>
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <path d="M5.5 8A8 8 0 0 1 18 6" />
      <path d="M18.5 2.5V6.5h-4" />
    </>
  ),
  swords: <path d="M4 4l9 9M20 4l-9 9M6 16l-2 4M18 16l2 4M8 14l2 2M16 14l-2 2" />,
  spark: (
    <>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
      <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" />
    </>
  ),
  snd: (
    <>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </>
  ),
  flag: <path d="M5 21V4M5 4h12l-2 4 2 4H5" />,
  tema: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-1-1.6-1-2.6c0-1 .8-1.4 2-1.4h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z" />
      <circle cx="7.5" cy="11" r="1.2" />
      <circle cx="10.5" cy="7" r="1.2" />
      <circle cx="15" cy="7.5" r="1.2" />
    </>
  ),
  back: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
};

// ícone de cada característica (máscara de bits)
export const TRAIT_ICON: Record<number, string> = {
  1: 'hat',
  2: 'scar',
  4: 'monocle',
  8: 'stink',
  16: 'spiral',
  32: 'sore',
};

export function Icon({
  name,
  className = 'size-[1.1em]',
  stroke = 2,
}: {
  name: string;
  className?: string;
  stroke?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`inline-block flex-none ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}
