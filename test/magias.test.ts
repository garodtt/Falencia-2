// Magias, uma por uma: cada teste monta a jogada na mesa e confere a soma, a margem ou o efeito
// que o texto da Magia promete (data/magias.ts). Feito na auditoria geral (v23.3).
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkCard } from '../src/game/cards.ts';
import { ajustarResultado, calcular, disparar } from '../src/game/efeitos.ts';
import { MAG } from '../src/game/data/magias.ts';
import { CHAOS } from '../src/game/data/caos.ts';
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
  [
    'peso',
    'o maior do rival volta para a mão dele',
    () => {
      mesa([g(5, ['peso'])], 20, { rv: [g(10), g(3)] });
      disparar('revelou', { lado: 'me' });
      assert.equal(R.rvPlay.length, 1);
      assert.equal(R.rv.hand.length, 3);
    },
  ],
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
    'dobradinha',
    'com par: os dois em dobro',
    () => assert.equal(soma([g(5, ['dobradinha']), g(5)], 30), 20),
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
    'pacto',
    'cancela o Caos; o próximo é Pesado',
    () => {
      mesa([g(5, ['pacto'])], 20, { p: { chaos: 'anao' } });
      disparar('jogou', { lado: 'me', cartas: R.play });
      assert.equal(R.chaos, null);
      assert.equal(CHAOS[R.forceNext!].tier, 3);
    },
  ],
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
  // v24: as Magias que eram ±N viraram regra, informação e golpe no rival
  [
    'sombra',
    'o rival não espia',
    () => {
      mesa([g(5, ['sombra'])], 20, { p: { rvUse: { delta: 0, escudo: false, peek: true } } });
      disparar('jogou', { lado: 'me', cartas: R.play });
      assert.equal(R.rvUse.peek, false);
    },
  ],
  [
    'fome',
    'cravando, o rival perde 1 item e 1 carta',
    () => {
      mesa([g(5, ['fome'])], 20);
      R.rv.items = ['porrete'];
      disparar('cravou', { lado: 'me', exato: true });
      assert.equal(R.rv.items.length, 0);
      assert.equal(R.rv.hand.length, 1);
    },
  ],
  [
    'gemeas',
    'em par, as duas voltam para a mão',
    () => {
      mesa([g(5, ['gemeas']), g(6, ['gemeas'])], 20);
      R.grave.push(...R.play);
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 4);
    },
  ],
  [
    'trinca',
    '3 da mesma cor: o rival perde 2',
    () => {
      mesa([g(5, ['trinca'], 1), g(6, [], 1), g(7, [], 1)], 20);
      R.rv.hand = [g(1), g(2), g(3)];
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.rv.hand.length, 1);
    },
  ],
  [
    'escadinha',
    'o rival joga o mesmo tanto',
    () => {
      mesa([g(5, ['escadinha']), g(6)], 20);
      assert.equal(calcular('rvMinJogar', { lado: 'rv' }, 1), 2);
      assert.equal(calcular('rvMaxJogar', { lado: 'rv' }, 3), 2);
    },
  ],
  [
    'contraste',
    'cores diferentes: compra 2',
    () => {
      mesa([g(5, ['contraste'], 0), g(6, [], 1)], 20);
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 4);
    },
  ],
  [
    'mascote',
    'diz o primeiro monstro',
    () => {
      mesa([g(5)], 27, { p: { hand: [g(2, ['mascote'])] } });
      disparar('inicioPartida', { lado: 'me' });
      assert.ok(R.log.some((t) => t.includes('Mascote') && t.includes('27')));
    },
  ],
  [
    'pedra',
    'o rival joga pelo menos 2',
    () => {
      mesa([g(5, ['pedra'])], 20);
      assert.equal(calcular('rvMinJogar', { lado: 'rv' }, 1), 2);
    },
  ],
  [
    'tempestade',
    'as duas mãos são embaralhadas de novo',
    () => {
      mesa([g(5, ['tempestade'])], 20);
      R.rv.grave = [g(9)];
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 2);
      assert.equal(R.pile.length, 3);
      assert.equal(R.rv.hand.length, 2);
      assert.equal(R.rv.grave.length, 1);
    },
  ],
  [
    'firme',
    'perdendo, os jogados vão para o fundo do monte',
    () => {
      mesa([g(5, ['firme'])], 20);
      R.grave.push(R.play[0]);
      disparar('perdeu', { lado: 'me', exato: false });
      assert.equal(R.grave.length, 0);
      assert.equal(R.pile[R.pile.length - 1], R.play[0]);
    },
  ],
  [
    'sanguefrio',
    'o rival não elimina',
    () => {
      mesa([g(5, ['sanguefrio'])], 20);
      assert.equal(calcular('elim', { lado: 'rv' }, 2), 0);
    },
  ],
  [
    'cabecudo',
    'as Magias do rival não valem',
    () => assert.equal(mesa([g(5, ['cabecudo'])], 20, { rv: [g(10, ['forca'])] }).rv.sum, 10),
  ],
  [
    'noturno',
    'diz o maior da mão do rival',
    () => {
      mesa([g(5)], 20, { p: { hand: [g(2, ['noturno'])] } });
      disparar('inicioRodada', { lado: 'me' });
      assert.ok(R.log.some((t) => t.startsWith('Olho de Coruja') && t.includes('8')));
    },
  ],
  [
    'diurno',
    'longe do monstro: ele é trocado',
    () => {
      mesa([g(5, ['diurno'])], 30, { p: { mons: [{ v: 6, ts: [3], curse: 0 }] } as Partial<Run> });
      disparar('revelou', { lado: 'me' });
      assert.equal(R.mon.v, 6);
    },
  ],
  [
    'cacula',
    '5 ou menos volta para a mão',
    () => {
      mesa([g(4, ['cacula'])], 20);
      R.grave.push(R.play[0]);
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.hand.length, 3);
    },
  ],
  [
    'barrigudo',
    'o menor do rival vale 0',
    () => assert.equal(mesa([g(5, ['barrigudo'])], 20, { rv: [g(10), g(3)] }).rv.sum, 10),
  ],
  [
    'tesoureiro',
    'vencendo por perto, rouba 1 item',
    () => {
      mesa([g(5, ['tesoureiro'])], 20);
      R.rv.items = ['porrete'];
      disparar('venceu', { lado: 'me', exato: false });
      assert.deepEqual(R.items, ['porrete']);
    },
  ],
  [
    'nomade',
    'o monstro fica da cor dele',
    () => {
      mesa([g(5, ['nomade'], 1)], 20);
      disparar('jogou', { lado: 'me', cartas: R.play });
      assert.deepEqual(R.mon.ts, [1]);
    },
  ],
  [
    'cacachefe',
    'cala o chefe na rodada',
    () => {
      mesa([g(5, ['cacachefe'])], 20);
      R.rv.boss = 1;
      disparar('jogou', { lado: 'me', cartas: R.play });
      assert.equal(R.silenced, true);
    },
  ],
  [
    'duelista',
    'empate vira vitória',
    () => {
      mesa([g(5, ['duelista'])], 20);
      assert.equal(ajustarResultado({ win: 'tie', exact: false, txt: '' }).win, 'me');
    },
  ],
  [
    'contador',
    'com mais cartas, o rival perde 1',
    () => {
      mesa([g(5, ['contador'])], 20, { p: { hand: [g(2), g(3), g(4)] } });
      disparar('fimRodada', { lado: 'me', exato: false });
      assert.equal(R.rv.hand.length, 1);
    },
  ],
  [
    'ganancia',
    'vencendo, o rival perde 1 a mais; perdendo, você',
    () => {
      mesa([g(5, ['ganancia'])], 20);
      disparar('venceu', { lado: 'me', exato: false });
      assert.equal(R.rv.hand.length, 1);
      disparar('venceu', { lado: 'rv', exato: false });
      assert.equal(R.hand.length, 1);
    },
  ],
  [
    'fragil',
    'perdendo, leva 1 carta do rival e sai da run',
    () => {
      const f = g(5, ['fragil']);
      mesa([f], 20, { p: { deck: [f] } });
      disparar('perdeu', { lado: 'me', exato: false });
      assert.equal(R.rv.hand.length, 1);
      assert.equal(f.out, true);
    },
  ],
  [
    'barulhento',
    'o rival joga sorteado o mesmo tanto',
    () => {
      mesa([g(5, ['barulhento'])], 20, { rv: [g(10)] });
      R.rv.hand = [g(1), g(2)];
      disparar('revelou', { lado: 'me' });
      assert.equal(R.rvPlay.length, 1);
      assert.equal(R.rv.hand.length, 2);
    },
  ],
];

for (const [k, o, f] of CASOS)
  void test(`Magia ${MAG[k] ? MAG[k].n : k}: ${o}`, () => {
    assert.ok(MAG[k], `${k} existe`);
    f();
  });
