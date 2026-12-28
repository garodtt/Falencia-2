// Caos comuns, um por um: cada teste põe o Caos na mesa e confere o alvo, a soma, a margem ou o
// gatilho que o texto promete (data/caos.ts). Feito na auditoria geral (v23.3).
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkCard } from '../src/game/cards.ts';
import { calcular, disparar } from '../src/game/efeitos.ts';
import { CHAOS } from '../src/game/data/caos.ts';
import { evalBoth, maxPlay, minPlay, target, discTotal } from '../src/game/rules.ts';
import { R, fresh, freshFlow, setM, setR, setS } from '../src/game/state.ts';
import type { Card, Run } from '../src/game/types.ts';
import '../src/game/caosFx.ts';

beforeEach(() => {
  setM(fresh());
  setS(freshFlow());
  setR(null);
});

const g = (v: number, c = 0): Card => ({ ...mkCard(v, c, 0), mg: [] });
function mesa(
  chaos: string,
  o: { me?: Card[]; rv?: Card[]; T?: number; ts?: number[]; p?: Partial<Run> } = {},
) {
  setR({
    deck: [],
    use: { peek: false, tambor: false, band: null, delta: 0, escudo: false, grito: 0 },
    rvUse: { delta: 0, escudo: false, peek: false, grito: 0 },
    play: o.me || [g(10)],
    rvPlay: o.rv || [g(1)],
    hand: [g(2), g(3)],
    pile: [g(4), g(5), g(6)],
    grave: [g(9)],
    items: [],
    coins: 0,
    uses: {},
    log: [],
    fxRodada: [],
    ph: 'acordado',
    round: 2,
    n: 3,
    disc: 3,
    lostPrev: false,
    festa: null,
    stun: false,
    cmbAct: {},
    chaos,
    mon: { v: o.T ?? 20, ts: o.ts || [3], curse: 0 },
    rv: { pows: [], hand: [g(7), g(8), g(11)], grave: [g(12)], items: ['porrete'], fx: {} },
    cnt: { me: 2, rv: 3 },
    ...o.p,
  } as unknown as Run);
  return evalBoth();
}
const me = (k: string, o?: Parameters<typeof mesa>[1]) => mesa(k, o).me;
const alvo = (k: string, T: number, p?: Partial<Run>) => (mesa(k, { T, p }), target());

const CASOS: [string, string, () => void][] = [
  ['anao', 'monstro −6', () => assert.equal(alvo('anao', 20), 14)],
  ['gigante', 'monstro +10', () => assert.equal(alvo('gigante', 20), 30)],
  [
    'faminto',
    '+1 por goblin na mesa',
    () => assert.equal((mesa('faminto', { me: [g(5), g(6)], rv: [g(3)] }), target()), 23),
  ],
  [
    'ima',
    'somas de 20 a 30 contam 3 mais longe',
    () => assert.equal(me('ima', { me: [g(12), g(10)], T: 22 }).dist, 3),
  ],
  [
    'minmax',
    'goblins valem 21 − n',
    () => assert.equal(me('minmax', { me: [g(5)], T: 30 }).sum, 16),
  ],
  [
    'festa',
    'cor sorteada vale +3',
    () => assert.equal(me('festa', { me: [g(5, 1)], T: 30, p: { festa: 1 } }).sum, 8),
  ],
  [
    'tropa',
    '+2 com outro da mesma cor',
    () => assert.equal(me('tropa', { me: [g(5), g(6)], T: 30 }).sum, 15),
  ],
  ['solitario', 'só 1 goblin', () => (mesa('solitario'), assert.equal(maxPlay(), 1))],
  ['horda', 'até 4 goblins', () => (mesa('horda'), assert.equal(maxPlay(), 4))],
  [
    'dupla2',
    'exatamente 2',
    () => {
      mesa('dupla2', { p: { hand: [g(1), g(2), g(3)] } });
      assert.equal(maxPlay(), 2);
      assert.equal(minPlay(), 2);
    },
  ],
  [
    'trio',
    'exatamente 3',
    () => {
      mesa('trio', { p: { hand: [g(1), g(2), g(3), g(4)] } });
      assert.equal(maxPlay(), 3);
      assert.equal(minPlay(), 3);
    },
  ],
  ['maoleve', '+2 descartes', () => (mesa('maoleve'), assert.equal(discTotal(), 5))],
  ['atadas', 'ninguém descarta', () => (mesa('atadas'), assert.equal(discTotal(), 0))],
  [
    'repetidos',
    'mesmo número dos dois lados vale 0',
    () => {
      const e = mesa('repetidos', { me: [g(7), g(5)], rv: [g(7)], T: 30 });
      assert.equal(e.me.sum, 5);
      assert.equal(e.rv.sum, 0);
    },
  ],
  [
    'bandeira',
    'fora da cor mais jogada vale metade',
    () => assert.equal(me('bandeira', { me: [g(10, 0), g(8, 0), g(6, 1)], T: 40 }).sum, 21),
  ],
  [
    'pechao',
    'acima de 15 vale 15',
    () => assert.equal(me('pechao', { me: [g(18)], T: 40 }).sum, 15),
  ],
  [
    'gigmesa',
    'abaixo de 6 vale 6',
    () => assert.equal(me('gigmesa', { me: [g(3)], T: 40 }).sum, 6),
  ],
  [
    'corproibida',
    'cor sorteada vale 0',
    () =>
      assert.equal(me('corproibida', { me: [g(5, 0), g(6, 1)], T: 40, p: { caosCor: 0 } }).sum, 6),
  ],
  [
    'menorvale',
    'o menor vale o dobro',
    () => assert.equal(me('menorvale', { me: [g(5), g(10)], T: 40 }).sum, 20),
  ],
  ['ancora', 'alvo 25', () => assert.equal(alvo('ancora', 12), 25)],
  ['espelhado', 'alvo 50 − monstro', () => assert.equal(alvo('espelhado', 12), 38)],
  ['crescente', '+2 por rodada', () => assert.equal(alvo('crescente', 20, { round: 3 }), 26)],
  ['redondo', 'dezena mais próxima', () => assert.equal(alvo('redondo', 23), 20)],
  [
    'parlonge',
    'soma par conta 2 mais longe',
    () => assert.equal(me('parlonge', { me: [g(10)], T: 10 }).dist, 2),
  ],
  [
    'menoscartas',
    'quem joga menos tem margem ±2',
    () => assert.equal(me('menoscartas', { me: [g(18)], rv: [g(3), g(4)], T: 20 }).dist, 0),
  ],
  [
    'dobro',
    'elimina e rouba o dobro',
    () => {
      mesa('dobro');
      assert.equal(calcular('elim', { lado: 'me' }, 1), 2);
      assert.equal(calcular('roubo', { lado: 'me', exato: true }, 2), 4);
    },
  ],
  ['pares', 'pares +2', () => assert.equal(me('pares', { me: [g(4), g(7)], T: 40 }).sum, 13)],
  ['impares', 'ímpares +2', () => assert.equal(me('impares', { me: [g(4), g(7)], T: 40 }).sum, 13)],
  [
    'primeira',
    'o primeiro +3',
    () => assert.equal(me('primeira', { me: [g(4), g(7)], T: 40 }).sum, 14),
  ],
  [
    'maiorvale',
    'o maior em dobro',
    () => assert.equal(me('maiorvale', { me: [g(4), g(7)], T: 40 }).sum, 18),
  ],
  [
    'maiormetade',
    'o maior vale metade',
    () => assert.equal(me('maiormetade', { me: [g(4), g(7)], T: 40 }).sum, 8),
  ],
  [
    'vizinhos',
    'números seguidos +3 cada',
    () => assert.equal(me('vizinhos', { me: [g(7), g(8)], T: 40 }).sum, 21),
  ],
  [
    'arcoiris',
    'cores todas diferentes +4',
    () => assert.equal(me('arcoiris', { me: [g(5, 0), g(6, 1)], T: 40 }).sum, 15),
  ],
  [
    'cansados',
    '−1 por rodada jogada',
    () => assert.equal(me('cansados', { me: [g(10)], T: 40, p: { round: 3 } }).sum, 8),
  ],
  ['bando', '+1 por goblin', () => assert.equal(me('bando', { me: [g(5), g(6)], T: 40 }).sum, 13)],
  [
    'chao',
    '−2 por goblin além do 1º',
    () => assert.equal(me('chao', { me: [g(5), g(6), g(7)], T: 40 }).sum, 14),
  ],
  [
    'doisbom',
    '+2 com 2 goblins',
    () => assert.equal(me('doisbom', { me: [g(5), g(6)], T: 40 }).sum, 13),
  ],
  [
    'imitacao',
    'soma o menor do outro',
    () => assert.equal(me('imitacao', { me: [g(5)], rv: [g(3), g(9)], T: 40 }).sum, 8),
  ],
  [
    'contrapeso',
    '+1 por carta de diferença',
    () =>
      assert.equal(me('contrapeso', { me: [g(5)], T: 40, p: { cnt: { me: 2, rv: 5 } } }).sum, 8),
  ],
  ['carniceiro', '+1 por carta nos cemitérios', () => assert.equal(alvo('carniceiro', 20), 22)],
  [
    'minguante',
    '−2 por rodada (mín. 10)',
    () => assert.equal(alvo('minguante', 20, { round: 3 }), 14),
  ],
  ['inchado', 'metade a mais', () => assert.equal(alvo('inchado', 20), 30)],
  ['murcho', 'metade + 10', () => assert.equal(alvo('murcho', 20), 20)],
  ['morno', '5 mais perto de 25', () => assert.equal(alvo('morno', 38), 33)],
  ['extremo', '5 mais longe de 25', () => assert.equal(alvo('extremo', 25), 30)],
  [
    'tirocurto',
    'ninguém tem margem',
    () => assert.equal(me('tirocurto', { me: [g(19, 3)], ts: [3], T: 20 }).margin, 0),
  ],
  [
    'miralarga',
    'margem de pelo menos ±1',
    () => assert.equal(me('miralarga', { me: [g(19)], T: 20 }).dist, 0),
  ],
  [
    'quemmais',
    'mais goblins: margem ±2',
    () => assert.equal(me('quemmais', { me: [g(9), g(9)], rv: [g(3)], T: 20 }).dist, 0),
  ],
  [
    'virada',
    'quem está atrás tem margem ±2',
    () => assert.equal(me('virada', { me: [g(18)], T: 20 }).dist, 0),
  ],
  [
    'tremula',
    '3+ goblins contam 1 mais longe',
    () => assert.equal(me('tremula', { me: [g(5), g(6), g(9)], T: 20 }).dist, 1),
  ],
  [
    'principiante',
    '1 goblin só: margem ±2',
    () => assert.equal(me('principiante', { me: [g(18)], T: 20 }).dist, 0),
  ],
  [
    'misericordia',
    'aproximação não elimina',
    () => (mesa('misericordia'), assert.equal(calcular('elim', { lado: 'me' }, 2), 0)),
  ],
  [
    'sempiedade',
    'aproximação elimina +1',
    () => (mesa('sempiedade'), assert.equal(calcular('elim', { lado: 'me' }, 1), 2)),
  ],
  [
    'colheita',
    'quem vence compra 2',
    () => {
      mesa('colheita');
      disparar('venceu', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 4);
    },
  ],
  [
    'volta',
    'quem perde compra 1',
    () => {
      mesa('volta');
      disparar('perdeu', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 3);
    },
  ],
  [
    'resgate',
    'quem vence recupera 1 do cemitério',
    () => {
      mesa('resgate');
      disparar('venceu', { lado: 'me', exato: false });
      assert.equal(R.grave.length, 0);
      assert.equal(R.hand.length, 3);
    },
  ],
  [
    'caridade',
    'quem vence dá 1 carta ao perdedor',
    () => {
      mesa('caridade');
      disparar('venceu', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 1);
      assert.equal(R.rv.hand.length, 4);
    },
  ],
  [
    'pilhagem',
    'aproximação rouba 1 da mão',
    () => {
      mesa('pilhagem');
      disparar('venceu', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 3);
      assert.equal(R.rv.hand.length, 2);
    },
  ],
  [
    'gatuno',
    'quem tem mais cartas perde 1',
    () => {
      mesa('gatuno');
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.rv.hand.length, 2);
    },
  ],
  [
    'cabeca',
    '+1 cobre por goblin ao vencer',
    () => {
      mesa('cabeca', { me: [g(5), g(6)] });
      disparar('venceu', { lado: 'me', exato: false });
      assert.equal(R.coins, 2);
    },
  ],
  [
    'bolsafurada',
    'quem perde perde 1 item',
    () => {
      mesa('bolsafurada');
      disparar('perdeu', { lado: 'rv', exato: false });
      assert.equal(R.rv.items.length, 0);
    },
  ],
  [
    'oferenda',
    'cada lado perde 1 da mão',
    () => {
      mesa('oferenda', { p: { hand: [g(1), g(2), g(3)] } });
      disparar('inicioRodada', { lado: 'me' });
      assert.equal(R.hand.length, 2);
      assert.equal(R.rv.hand.length, 2);
    },
  ],
  [
    'presente',
    'trocam o maior da mão',
    () => {
      mesa('presente');
      disparar('inicioRodada', { lado: 'me' });
      assert.ok(R.hand.some((x) => x.v === 11));
      assert.ok(R.rv.hand.some((x) => x.v === 3));
    },
  ],
];

for (const [k, o, f] of CASOS)
  void test(`Caos ${CHAOS[k] ? CHAOS[k].n : k}: ${o}`, () => {
    assert.ok(CHAOS[k], `${k} existe`);
    f();
  });
