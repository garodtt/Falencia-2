// Leituras do estado usadas por vários pedaços da mesa.
import { selN } from '../../game/actions.ts';
import { IT } from '../../game/data/itens.ts';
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

// v23: dá para usar este item da Bolsa agora? (☾ antes de jogar, ☀ depois)
export const itemAgora = (k: string) => {
  const w = IT(k).w;
  return (w === 'D' && R.ph === 'dormindo') || (w === 'A' && R.ph === 'acordado');
};
// e, se não dá, por quê
export const itemPorQue = (k: string) => {
  const w = IT(k).w;
  if (itemAgora(k)) return undefined;
  return w === 'P'
    ? 'Use na tela da aposta, antes da partida.'
    : w === 'R'
      ? 'Funciona sozinho, na hora certa.'
      : w === 'D'
        ? 'Só com o monstro dormindo, antes de jogar.'
        : 'Só com o monstro acordado, depois de jogar.';
};
