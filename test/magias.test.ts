// Magias, uma por uma: cada teste monta a jogada na mesa e confere a soma, a margem ou o efeito
// que o texto da Magia promete (data/magias.ts). Feito na auditoria geral (v23.3).
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkCard } from '../src/game/cards.ts';
import { calcular, disparar } from '../src/game/efeitos.ts';
import { MAG } from '../src/game/data/magias.ts';
import { evalBoth } from '../src/game/rules.ts';
import { R, fresh, freshFlow, setM, setR, setS } from '../src/game/state.ts';
import type { Card, Run } from '../src/game/types.ts';
import '../src/game/magiaFx.ts';

beforeEach(() => {
  setM(fresh());
  setS(freshFlow());
  setR(null);
});

const g = (v: number, mg: string[] = [], c = 0): Card => ({ ...mkCard(v, c, 0), mg });
// a mesa acordada: a sua jogada, a do rival e o monstro (cor 3 = amarelo, longe das cartas)
function mesa(me: Card[], T: number, o: { rv?: Card[]; ts?: number[]; p?: Partial<Run> } = {}) {
  setR({
    deck: [],
    use: { peek: false, tambor: false, band: null, delta: 0, escudo: false, grito: 0 },
    rvUse: { delta: 0, escudo: false, peek: false },
    play: me,
    rvPlay: o.rv || [g(1)],
    hand: [g(2), g(3)],
    pile: [g(4), g(5), g(6)],
    grave: [],
    items: [],
    coins: 0,
    uses: {},
    log: [],
    fxRodada: [],
    ph: 'acordado',
    round: 2,
    n: 3,
    lostPrev: false,
    festa: null,
    stun: false,
    cmbAct: {},
    chaos: null,
    mon: { v: T, ts: o.ts || [3], curse: 0 },
    rv: { pows: [], hand: [g(7), g(8)], grave: [], items: [], fx: {} },
    cnt: { me: 2, rv: 2 },
    ...o.p,
  } as unknown as Run);
  return evalBoth();
}
const soma = (me: Card[], T: number, o?: Parameters<typeof mesa>[2]) => mesa(me, T, o).me.sum;

// [Magia, o que se espera, conferência]
const CASOS: [string, string, () => void][] = [
  ['forca', '10 vale 12', () => assert.equal(soma([g(10, ['forca'])], 30), 12)],
  ['leveza', '10 vale 8', () => assert.equal(soma([g(10, ['leveza'])], 2), 8)],
  [
    'faisca',
    '±3 na 1ª rodada',
    () => {
      assert.equal(soma([g(10, ['faisca'])], 20, { p: { round: 1 } }), 13);
      assert.equal(soma([g(10, ['faisca'])], 20, { p: { round: 2 } }), 10);
    },
  ],
  [
    'sombra',
    '−3 com alvo acima de 30',
    () => {
      assert.equal(soma([g(10, ['sombra'])], 35), 7);
      assert.equal(soma([g(10, ['sombra'])], 20), 10);
    },
  ],
  ['faro', 'margem ±1', () => assert.equal(mesa([g(19, ['faro'])], 20).me.dist, 0)],
  [
    'tocha',
    '±2 com monstro da cor',
    () => {
      assert.equal(soma([g(10, ['tocha'], 3)], 20, { ts: [3] }), 12);
      assert.equal(soma([g(10, ['tocha'])], 20, { ts: [3] }), 10);
    },
  ],
  [
    'pavio',
    '±3 depois de perder',
    () => assert.equal(soma([g(10, ['pavio'])], 20, { p: { lostPrev: true } }), 13),
  ],
  ['ajust', 'de −2 a +2', () => assert.equal(soma([g(10, ['ajust'])], 12), 12)],
  ['solit', 'sozinho vale o dobro', () => assert.equal(soma([g(7, ['solit'])], 14), 14)],
  ['bando', '±1 por outro da mesma cor', () => assert.equal(soma([g(5, ['bando']), g(6)], 20), 12)],
  ['peso', 'rival −2', () => assert.equal(mesa([g(5, ['peso'])], 20, { rv: [g(10)] }).rv.sum, 8)],
  ['parp', '±3 com par de número', () => assert.equal(soma([g(5, ['parp']), g(5)], 13), 13)],
  ['gemeo', 'pode valer +10', () => assert.equal(soma([g(4, ['gemeo'])], 14), 14)],
  ['espelho', 'pode valer 21 − n', () => assert.equal(soma([g(4, ['espelho'])], 17), 17)],
  ['mira', 'margem ±2', () => assert.equal(mesa([g(18, ['mira'])], 20).me.dist, 0)],
  [
    'anular',
    'mesmo número do rival: os dois valem 0',
    () => {
      const e = mesa([g(9, ['anular'])], 20, { rv: [g(9)] });
      assert.equal(e.me.sum, 0);
      assert.equal(e.rv.sum, 0);
    },
  ],
  ['maestro', 'os outros valem ±1', () => assert.equal(soma([g(5, ['maestro']), g(6)], 20), 12)],
  ['coringa', 'vale de 1 a 20', () => assert.equal(soma([g(3, ['coringa'])], 17), 17)],
  ['miraP', 'margem ±4', () => assert.equal(mesa([g(16, ['miraP'])], 20).me.dist, 0)],
  [
    'arco',
    'as 4 cores para a margem',
    () => assert.equal(mesa([g(19, ['arco'])], 20, { ts: [2] }).me.dist, 0),
  ],
  [
    'praga',
    'distância do rival em dobro',
    () => assert.equal(mesa([g(5, ['praga'])], 20, { rv: [g(15)] }).rv.dist, 10),
  ],
  ['dragao', '±5', () => assert.equal(soma([g(10, ['dragao'])], 4), 5)],
  [
    'saideira',
    '±5 com a mão vazia',
    () => assert.equal(soma([g(10, ['saideira'])], 15, { p: { hand: [] } }), 15),
  ],
  [
    'crescente',
    'soma o quanto cresceu',
    () => assert.equal(soma([{ ...g(10, ['crescente']), cresce: { crescente: 2 } }], 30), 12),
  ],
  ['semente', 'começa em −2', () => assert.equal(soma([g(10, ['semente'])], 1), 8)],
  [
    'espelhoq',
    'vale o maior do rival',
    () => assert.equal(soma([g(5, ['espelhoq'])], 30, { rv: [g(15)] }), 15),
  ],
  ['avesso', '21 − n', () => assert.equal(soma([g(5, ['avesso'])], 30), 16)],
  [
    'metamorfo',
    'vale o maior da jogada',
    () => assert.equal(soma([g(5, ['metamorfo']), g(12)], 30), 24),
  ],
  ['colosso', 'vale 20', () => assert.equal(soma([g(5, ['colosso'])], 30), 20)],
  [
    'gemeas',
    '±3 com outra Almas Gêmeas',
    () => assert.equal(soma([g(5, ['gemeas']), g(6, ['gemeas'])], 17), 17),
  ],
  [
    'trinca',
    '±4 com 3 da mesma cor',
    () => assert.equal(soma([g(3, ['trinca']), g(4), g(5)], 16), 16),
  ],
  [
    'escadinha',
    '±3 em sequência',
    () => assert.equal(soma([g(4, ['escadinha']), g(5), g(6)], 18), 18),
  ],
  [
    'contraste',
    '±3 com cores diferentes',
    () => assert.equal(soma([g(5, ['contraste'], 0), g(6, [], 1)], 14), 14),
  ],
  [
    'dobradinha',
    'com par: os dois em dobro',
    () => assert.equal(soma([g(5, ['dobradinha']), g(5)], 30), 20),
  ],
  [
    'mascote',
    '±1 na mão',
    () => assert.equal(soma([g(10)], 11, { p: { hand: [g(2, ['mascote'])] } }), 11),
  ],
  [
    'confusao',
    'margem do rival vira 0',
    () =>
      assert.equal(mesa([g(5, ['confusao'])], 20, { rv: [g(19, [], 3)], ts: [3] }).rv.margin, 0),
  ],
  [
    'tropeco',
    'o maior do rival vale metade',
    () => assert.equal(mesa([g(5, ['tropeco'])], 30, { rv: [g(10), g(6)] }).rv.sum, 11),
  ],
  [
    'pedra',
    'rival −1 por goblin',
    () => assert.equal(mesa([g(5, ['pedra'])], 30, { rv: [g(10), g(6)] }).rv.sum, 14),
  ],
  [
    'tempestade',
    '±4 e rival −2',
    () => {
      const e = mesa([g(10, ['tempestade'])], 14, { rv: [g(10)] });
      assert.equal(e.me.sum, 14);
      assert.equal(e.rv.sum, 8);
    },
  ],
  ['firme', '±2 se for o maior', () => assert.equal(soma([g(10, ['firme']), g(5)], 17), 17)],
  [
    'sanguefrio',
    '±2 com mais cartas na mão',
    () => assert.equal(soma([g(10, ['sanguefrio'])], 12, { p: { hand: [g(2), g(3), g(4)] } }), 12),
  ],
  [
    'cabecudo',
    '±2 com menos cartas na mão',
    () => assert.equal(soma([g(10, ['cabecudo'])], 12, { p: { hand: [g(2)] } }), 12),
  ],
  [
    'noturno',
    '±2 com Caos',
    () => assert.equal(soma([g(10, ['noturno'])], 12, { p: { chaos: 'tregua' } }), 12),
  ],
  ['diurno', '±2 sem Caos', () => assert.equal(soma([g(10, ['diurno'])], 12), 12)],
  ['cacula', '±3 se for 5 ou menos', () => assert.equal(soma([g(4, ['cacula'])], 7), 7)],
  [
    'barrigudo',
    '±1 a cada 10 cobres',
    () => assert.equal(soma([g(10, ['barrigudo'])], 12, { p: { coins: 25 } }), 12),
  ],
  [
    'tesoureiro',
    '±3 com 3 itens',
    () =>
      assert.equal(
        soma([g(10, ['tesoureiro'])], 13, { p: { items: ['porrete', 'pe', 'ajuste'] } }),
        13,
      ),
  ],
  [
    'nomade',
    '±2 se o monstro não tem a cor',
    () => assert.equal(soma([g(10, ['nomade'])], 12), 12),
  ],
  [
    'cacachefe',
    '±3 contra chefe',
    () =>
      assert.equal(
        soma([g(10, ['cacachefe'])], 13, {
          p: { rv: { pows: [], hand: [], grave: [], items: [], fx: {}, boss: true } as never },
        }),
        13,
      ),
  ],
  [
    'duelista',
    '±3 com o mesmo número de goblins',
    () => assert.equal(soma([g(10, ['duelista'])], 13, { rv: [g(4)] }), 13),
  ],
  [
    'contador',
    '±1 por rodada jogada',
    () => assert.equal(soma([g(10, ['contador'])], 12, { p: { round: 3 } }), 12),
  ],
  ['pacto', '±5', () => assert.equal(soma([g(10, ['pacto'])], 5), 5)],
  ['ganancia', '±4', () => assert.equal(soma([g(10, ['ganancia'])], 6), 6)],
  ['fragil', '±4', () => assert.equal(soma([g(10, ['fragil'])], 14), 14)],
  ['barulhento', '±3', () => assert.equal(soma([g(10, ['barulhento'])], 13), 13)],
  [
    'coroa',
    '±5 e margem ±1',
    () => {
      const e = mesa([g(10, ['coroa'])], 16);
      assert.equal(e.me.sum, 15);
      assert.equal(e.me.dist, 0);
    },
  ],
  [
    'egoista',
    'dobro e os outros valem 0',
    () => assert.equal(soma([g(8, ['egoista']), g(5)], 30), 16),
  ],
  [
    'intimida',
    'rival joga no máximo 2',
    () => {
      mesa([g(5, ['intimida'])], 20);
      assert.equal(calcular('rvMaxJogar', { lado: 'rv' }, 3), 2);
    },
  ],
  [
    'medo',
    'rival sem itens depois da revelação',
    () => {
      mesa([g(5, ['medo'])], 20);
      assert.equal(calcular('semItens', { lado: 'rv' }, 0), 1);
    },
  ],
  [
    'reflexo',
    'rival rouba 2 a menos',
    () => {
      mesa([g(5, ['reflexo'])], 20);
      assert.equal(calcular('roubo', { lado: 'rv', exato: true }, 3), 1);
    },
  ],
  [
    'brasaviva',
    '+2 cobres ao vencer',
    () => {
      mesa([g(5, ['brasaviva'])], 20);
      disparar('venceu', { lado: 'me', exato: false });
      assert.equal(R.coins, 2);
    },
  ],
  [
    'troco',
    '+3 cobres ao perder',
    () => {
      mesa([g(5, ['troco'])], 20);
      disparar('perdeu', { lado: 'me', exato: false });
      assert.equal(R.coins, 3);
    },
  ],
  [
    'chamariz',
    'compra 1 no fim da rodada',
    () => {
      mesa([g(5, ['chamariz'])], 20);
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 3);
    },
  ],
];

for (const [k, o, f] of CASOS)
  void test(`Magia ${MAG[k] ? MAG[k].n : k}: ${o}`, () => {
    assert.ok(MAG[k], `${k} existe`);
    f();
  });
