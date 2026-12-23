import type { CSSProperties, ReactNode } from 'react';
import { paperOf } from './cards/cardBase.ts';

// folheto de cordel: papel colorido com filete duplo de tinta
export function Folheto({
  cor,
  children,
  className = '',
  tilt,
}: {
  cor: number;
  children: ReactNode;
  className?: string;
  tilt?: boolean;
}) {
  return (
    <article
      style={{ '--pp': paperOf(cor) } as CSSProperties}
      className={`print relative bg-(--pp) px-[18px] py-4 text-ink frame-print ${tilt ? '-rotate-1' : ''} ${className}`}
    >
      {children}
    </article>
  );
}
