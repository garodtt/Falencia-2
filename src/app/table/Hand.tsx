import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { A } from '../../game/actions.ts';
import { R, S } from '../../game/state.ts';
import { GobCard } from '../components/cards/GobCard.tsx';

// largura do elemento e a largura da carta (--cw), acompanhando o redimensionamento
function useMeasure() {
  const ref = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ w: 560, cw: 80 });
  const cur = useRef(m);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // a largura real de uma carta (o --cw é um clamp(), não dá para ler como número)
    const read = () => {
      const card = el.querySelector<HTMLElement>('[data-card]');
      const w = el.clientWidth || 560,
        cw = card ? card.offsetWidth : cur.current.cw;
      if (cur.current.w === w && cur.current.cw === cw) return;
      cur.current = { w, cw };
      setM(cur.current);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  });
  return [ref, m] as const;
}

// A mão em leque. A posição de cada carta vai em --base no invólucro (.fan-card, em styles.css),
// que sobe a carta ao passar o mouse ou quando ela está selecionada.
export function Hand() {
  const [ref, { w, cw }] = useMeasure();
  const hand = R.hand.slice().sort((a, b) => a.c - b.c || a.v - b.v);
  const n = hand.length;
  const canSel = R.ph === 'dormindo';
  // a rotação das pontas ocupa uns 40% de carta a mais
  const span = Math.min(cw * 0.78, Math.max(10, (w - cw * 1.45) / Math.max(n - 1, 1)));
  const many = n > 14;
  return (
    <div ref={ref} data-hand className="relative h-[calc(var(--ch)+30px)] w-full flex-none">
      {n ? (
        hand.map((g, i) => {
          const off = i - (n - 1) / 2;
          const base = `translateX(calc(-50% + ${off * span}px)) translateY(${off * off * (many ? 0.18 : 0.5)}px) rotate(${off * (many ? 1.2 : 2.2)}deg)`;
          const sel = S.sel.includes(g.uid!);
          return (
            <span
              key={g.uid}
              className="fan-card"
              data-sel={sel ? 'true' : 'false'}
              style={{ '--base': base, zIndex: i + 1 } as CSSProperties}
            >
              <GobCard g={g} sel={sel} onClick={canSel ? () => A.sel(g.uid) : undefined} />
            </span>
          );
        })
      ) : (
        <p className="m-0 pt-10 text-center text-page-ink">Sem cartas na mão.</p>
      )}
    </div>
  );
}
