// Combos: comprados na loja do início; só valem se o baralho cumprir a condição.
import { CN } from './data/base.ts';
import { KINGS } from './data/reis.ts';
import { traits } from './cards.ts';
import { M, R } from './state.ts';
import type { Card } from './types.ts';

export interface Combo {
  n: string;
  p: number;
  c: string; // condição
  t: string; // efeito
  ok: (d: Card[]) => boolean;
}

const byColor = (d: Card[], c: number) => d.filter((g) => g.c === c).length;

export const COMBOS: Record<string, Combo> = {
  bando_cor: {
    n: 'Bando da Cor',
    p: 80,
    c: '12+ goblins da mesma cor no baralho',
    t: 'Margem ±1 contra monstros dessa cor.',
    ok: (d) => [0, 1, 2, 3].some((c) => byColor(d, c) >= 12),
  },
  exercito: {
    n: 'Exército Puro',
    p: 200,
    c: '20 goblins da mesma cor',
    t: 'Margem ±2 contra monstros dessa cor.',
    ok: (d) => [0, 1, 2, 3].some((c) => byColor(d, c) >= 20),
  },
  quatro: {
    n: 'Quatro Reinos',
    p: 90,
    c: '4+ goblins de cada uma das 4 cores',
    t: '+1 descarte por partida.',
    ok: (d) => [0, 1, 2, 3].every((c) => byColor(d, c) >= 4),
  },
  gemeos: {
    n: 'Gêmeos',
    p: 100,
    c: '4+ goblins com o mesmo número',
    t: 'Jogar 2 ou mais goblins de mesmo número juntos dá ±2 na soma.',
    ok: (d) => {
      const m: Record<number, number> = {};
      d.forEach((g) => (m[g.v] = (m[g.v] || 0) + 1));
      return Object.values(m).some((x) => x >= 4);
    },
  },
  pesados: {
    n: 'Pesos-pesados',
    p: 110,
    c: '10+ goblins de 15 a 20',
    t: 'Vencer por aproximação com 2 ou mais goblins de 15 a 20 jogados elimina +1 carta.',
    ok: (d) => d.filter((g) => g.v >= 15).length >= 10,
  },
  miudos: {
    n: 'Miudeza',
    p: 130,
    c: '10+ goblins de 1 a 6',
    t: 'Você pode jogar até 4 goblins por rodada.',
    ok: (d) => d.filter((g) => g.v <= 6).length >= 10,
  },
  elite: {
    n: 'Elite',
    p: 120,
    c: '5+ goblins Raros ou melhores',
    t: 'Cravar com um goblin Raro ou melhor jogado rouba +1 carta.',
    ok: (d) => d.filter((g) => g.r >= 2).length >= 5,
  },
  familia: {
    n: 'Família Real',
    p: 120,
    c: '4+ herdeiros do seu rei (cor e números da coroa)',
    t: '+1 carta na mão no começo de cada partida.',
    ok: (d) => {
      const k = KINGS[M.rei!];
      return d.filter((g) => g.c === k.cor && g.v >= k.heirs[0] && g.v <= k.heirs[1]).length >= 4;
    },
  },
  fedor: {
    n: 'Fedor Coletivo',
    p: 70,
    c: '6+ goblins Fedorentos',
    t: 'Ao perder a rodada, 1 goblin Fedorento jogado volta para a mão.',
    ok: (d) => d.filter((g) => traits(g) & CN).length >= 6,
  },
  // v25: estandartes por número: o baralho inteiro tem que obedecer
  baixinhos: {
    n: 'Baixinhos',
    p: 130,
    c: 'todos os goblins do baralho de 1 a 7',
    t: 'Você pode jogar até 5 goblins por rodada.',
    ok: (d) => d.length > 0 && d.every((g) => g.v <= 7),
  },
  gigantes: {
    n: 'Gigantes',
    p: 130,
    c: 'todos os goblins do baralho de 14 a 20',
    t: 'Jogando 1 goblin só, você tem margem ±2.',
    ok: (d) => d.length > 0 && d.every((g) => g.v >= 14),
  },
  pares: {
    n: 'Só Pares',
    p: 90,
    c: 'todos os goblins do baralho com número par',
    t: 'No começo de cada rodada, o histórico diz se o monstro é par ou ímpar.',
    ok: (d) => d.length > 0 && d.every((g) => g.v % 2 === 0),
  },
};
export const CMK = Object.keys(COMBOS);
// v16: começa com 1 combo ativo; a Mesa de Combos dá mais 1 por nível
export const cmbSlots = () => 1 + (M.up.mesa || 0);
export const cmbDeck = (): Card[] =>
  R && R.deck
    ? R.deck.filter((g) => !g.out)
    : M.deck.map((id) => M.cards.find((g) => g.id === id)).filter((g) => !!g);
export const cmbActive = () => {
  const d = cmbDeck();
  const o: Record<string, number> = {};
  M.cmbEq.slice(0, cmbSlots()).forEach((k) => {
    if (COMBOS[k] && COMBOS[k].ok(d)) o[k] = 1;
  });
  return o;
};
export const cmbOn = (k: string) => !!(R && R.cmbAct && R.cmbAct[k]);
