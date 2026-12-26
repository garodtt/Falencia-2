import type { ReactElement } from 'react';

// Ilustrações de objetos (balcão do início, acampamento). Tinta = currentColor; papel = --pp.
const P = 'var(--pp)';
export const OBJ: Record<string, ReactElement> = {
  bau: (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full">
      <path d="M8 28 Q8 12 32 12 Q56 12 56 28Z" fill="currentColor" />
      <rect x="8" y="28" width="48" height="26" fill="currentColor" />
      <path d="M8 30 h48 M14 18 q18 -6 36 0" stroke={P} strokeWidth="2.5" fill="none" />
      <rect x="28" y="26" width="8" height="12" fill={P} />
      <circle cx="32" cy="32" r="2" fill="currentColor" />
      <path d="M14 40 v10 M50 40 v10" stroke={P} strokeWidth="2" />
    </svg>
  ),
  loja: (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full">
      <path d="M6 24 L12 10 H52 L58 24Z" fill="currentColor" />
      <path
        d="M6 24 q6 6 13 0 q6 6 13 0 q6 6 13 0 q6 6 13 0"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M20 10 l-4 14 M32 10 v14 M44 10 l4 14" stroke={P} strokeWidth="2.4" />
      <rect x="10" y="30" width="5" height="26" fill="currentColor" />
      <rect x="49" y="30" width="5" height="26" fill="currentColor" />
      <rect x="10" y="42" width="44" height="6" fill="currentColor" />
      <circle cx="24" cy="38" r="3.5" fill="currentColor" />
      <circle cx="34" cy="38" r="3.5" fill="currentColor" />
    </svg>
  ),
  armas: (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full">
      <path d="M10 6 L40 40 L36 44 L6 10Z M54 6 L24 40 L28 44 L58 10Z" fill="currentColor" />
      <path d="M30 40 l8 8 M34 40 l-8 8" stroke="currentColor" strokeWidth="5" />
      <path d="M14 46 Q32 38 50 46 L48 58 Q32 64 16 58Z" fill="currentColor" />
      <path d="M22 50 q10 -4 20 0" stroke={P} strokeWidth="2" fill="none" />
    </svg>
  ),
  // v21: Galeria de Conquistas
  medalha: (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full">
      <path d="M20 4h10l4 18h-8zM44 4h-10l-4 18h8z" fill="currentColor" />
      <circle cx="32" cy="40" r="18" fill="currentColor" />
      <path d="M32 28l4 8l9 1l-7 6l2 9l-8-5l-8 5l2-9l-7-6l9-1z" fill={P} />
    </svg>
  ),
  livro: (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full">
      <path d="M6 14 Q20 8 32 16 Q44 8 58 14 V54 Q44 48 32 56 Q20 48 6 54Z" fill="currentColor" />
      <path
        d="M32 16 V56 M12 22 q8 -3 15 1 M12 30 q8 -3 15 1 M37 23 q8 -4 15 -1 M37 31 q8 -4 15 -1"
        stroke={P}
        strokeWidth="2"
        fill="none"
      />
      <path d="M44 36 l3 6 l6 1 l-5 4 l2 6 l-6 -3 l-6 3 l2 -6 l-5 -4 l6 -1Z" fill={P} />
    </svg>
  ),
};
