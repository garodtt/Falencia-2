import type { ReactElement } from 'react';
import { M } from '../../../game/state.ts';
import { CARD } from './cardBase.ts';

// v21: os desenhos do verso (liberados na Galeria de Conquistas); todos em tinta sobre a cor do tema
const DESENHO: Record<string, ReactElement> = {
  estrelas: (
    <g fill="currentColor">
      {[
        [20, 22],
        [50, 40],
        [80, 20],
        [30, 70],
        [70, 76],
        [50, 110],
        [20, 120],
        [82, 118],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 7}l2 5l5 2l-5 2l-2 5l-2-5l-5-2l5-2z`} />
      ))}
    </g>
  ),
  alvo: (
    <g fill="none" stroke="currentColor" strokeWidth="5">
      <circle cx="50" cy="70" r="36" />
      <circle cx="50" cy="70" r="22" />
      <circle cx="50" cy="70" r="8" fill="currentColor" />
    </g>
  ),
  losangos: (
    <g fill="currentColor">
      {[0, 1, 2, 3, 4].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <path
            key={`${r}-${c}`}
            d={`M${20 + c * 30 + (r % 2) * 15} ${14 + r * 28}l9 12l-9 12l-9-12z`}
          />
        )),
      )}
    </g>
  ),
  sol: (
    <g stroke="currentColor" strokeWidth="5" fill="currentColor">
      <circle cx="50" cy="70" r="16" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line
            key={i}
            x1={50 + Math.cos(a) * 24}
            y1={70 + Math.sin(a) * 24}
            x2={50 + Math.cos(a) * 40}
            y2={70 + Math.sin(a) * 40}
          />
        );
      })}
    </g>
  ),
  ondas: (
    <g fill="none" stroke="currentColor" strokeWidth="4">
      {[20, 40, 60, 80, 100, 120].map((y) => (
        <path key={y} d={`M4 ${y} q12 -10 23 0 t23 0 t23 0 t23 0`} />
      ))}
    </g>
  ),
  xilo: (
    <g fill="currentColor">
      <path d="M50 30c-20 0-30 16-30 34c0 22 14 40 30 40s30-18 30-40c0-18-10-34-30-34z" />
      <path d="M22 44l-12-14l18 6zM78 44l12-14l-18 6z" />
      <g className="text-back" fill="currentColor">
        <circle cx="40" cy="62" r="6" />
        <circle cx="60" cy="62" r="6" />
        <path d="M36 82q14 10 28 0l-2 6q-12 6-24 0z" />
      </g>
    </g>
  ),
  coroa: (
    <g fill="currentColor">
      <path d="M18 92l-6-40l20 18l18-30l18 30l20-18l-6 40z" />
      <rect x="18" y="98" width="64" height="10" />
    </g>
  ),
};

// verso de carta (a mão do rival, o monte): o verso escolhido, na cor do tema
export function CardBack({ className = '', verso }: { className?: string; verso?: string }) {
  const v = verso || (M && M.verso) || 'f';
  const d = DESENHO[v];
  return (
    <div
      data-card="verso"
      data-verso={v}
      className={`${CARD} grid place-items-center border-2 border-ink bg-back text-ink shadow-[inset_0_0_0_3px_var(--color-back),inset_0_0_0_4.5px_var(--color-ink)] ${className}`}
    >
      {d ? (
        <svg viewBox="0 0 100 140" aria-hidden="true" className="h-[86%] w-[86%]">
          {d}
        </svg>
      ) : (
        <span className="grid size-[48%] place-items-center rounded-full bg-ink font-display text-[calc(var(--cw)*0.3)] leading-none font-black text-paper">
          F
        </span>
      )}
    </div>
  );
}
