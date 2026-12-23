import { useLayoutEffect, useRef } from 'react';
import { Coin } from '../components/Coin.tsx';
import { coinLanded } from '../fx.ts';
import type { CoinFlight } from '../store.ts';
import { useUi } from '../store.ts';

// uma moeda voando (some sozinha no fim)
function Flying({ c, lastOf }: { c: CoinFlight; lastOf: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const a = el.animate(
      [
        { transform: `translate(${c.x0}px,${c.y0}px) scale(.6)`, opacity: 0 },
        { transform: `translate(${c.x0}px,${c.y0 - 40}px) scale(1.1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${c.x1}px,${c.y1}px) scale(.8)`, opacity: 1 },
      ],
      { duration: 650, delay: c.delay, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'backwards' },
    );
    a.onfinish = () => {
      useUi.setState((s) => ({ coins: s.coins.filter((x) => x.id !== c.id) }));
      if (lastOf) coinLanded(c.run);
    };
    return () => a.cancel();
  }, [c, lastOf]);
  return (
    <span ref={ref} className="pointer-events-none fixed top-0 left-0 z-fly">
      <Coin run={c.run} />
    </span>
  );
}

// efeitos por cima da tela: moedas voando
export function FxLayer() {
  const coins = useUi((s) => s.coins);
  return (
    <>
      {coins.map((c, i) => (
        <Flying key={c.id} c={c} lastOf={i === coins.length - 1} />
      ))}
    </>
  );
}
