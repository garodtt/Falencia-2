import { useState } from 'react';
import { App } from '../app/App.tsx';
import { hooks } from '../game/state.ts';
import { CENAS, montarCena } from './scenes.ts';

// uma cena da mesa, sozinha na página (o sandbox mostra cada uma num iframe)
export function Cena({ id }: { id: string }) {
  const [ok] = useState(() => {
    const c = CENAS.find((x) => x.id === id);
    // o robô joga sem redesenhar (estamos dentro do primeiro render)
    const r = hooks.render,
      sfx = hooks.sfx;
    hooks.render = () => {};
    hooks.sfx = () => {};
    try {
      return c ? montarCena(c) : false;
    } finally {
      hooks.render = r;
      hooks.sfx = sfx;
    }
  });
  if (!ok) return <p className="p-6">Cena “{id}” não aconteceu.</p>;
  return <App />;
}
