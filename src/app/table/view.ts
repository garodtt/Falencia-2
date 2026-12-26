// Leituras do estado usadas por vários pedaços da mesa.
import { selN } from '../../game/actions.ts';
import { discMax } from '../../game/meta.ts';
import { discTotal, maxPlay, minPlay } from '../../game/rules.ts';
import { R, S } from '../../game/state.ts';

// soma crua da seleção (antes de jogar)
export function selSum() {
  const cards = S.sel.map((id) => R.hand.find((g) => g.uid === id)).filter((g) => !!g);
  return {
    n: cards.length,
    s: cards.reduce((s, g) => s + (R.chaos === 'minmax' ? 21 - g.v : g.v), 0),
  };
}
export const canPlay = () =>
  R.ph === 'dormindo' && S.sel.length >= minPlay() && selN() <= maxPlay();
export const canDiscard = () => {
  const n = S.sel.length;
  return (
    R.ph === 'dormindo' && n > 0 && n <= discMax() && R.discUsed < discTotal() && R.pile.length >= n
  );
};
