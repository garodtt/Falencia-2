import type { CSSProperties, ReactNode } from 'react';
import { paperOf } from './cards/cardBase.ts';

// cena ilustrada (evento, acampamento): xilogravura à esquerda, texto à direita
export function Scene({
  art,
  cor,
  children,
}: {
  art: ReactNode;
  cor: number;
  children: ReactNode;
}) {
  return (
    <div
      style={{ '--pp': paperOf(cor) } as CSSProperties}
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-5 bg-(--pp) p-5 print text-ink frame-print narrow:grid-cols-1"
    >
      <div className="text-ink">{art}</div>
      <div className="grid content-start gap-3">{children}</div>
    </div>
  );
}
