// Regras pontuais do motor, uma por teste. Regra nova = teste novo aqui.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { mkCard, traits } from '../src/game/cards.ts';
import { CH, CN, MA, TR } from '../src/game/data/base.ts';
import { rp, priceOf } from '../src/game/meta.ts';
import { buildRival, rivalFor } from '../src/game/rival.ts';
import { evalSide, options } from '../src/game/rules.ts';
import { isStop } from '../src/game/run.ts';
import { fresh, freshFlow, setM, setR, setS } from '../src/game/state.ts';
import type { Card, Run } from '../src/game/types.ts';

beforeEach(() => {
  setM(fresh());
  setS(freshFlow());
  setR(null);
});
const ctx = (T: number, ts: number[] = [], chaos: string | null = null) => ({
  T,
  ts,
  curse: 0,
  chaos,
  minmax: false,
});
const gob = (v: number, c = 0, mg: string[] = []): Card => ({ ...mkCard(v, c, 0), mg });
// uma run mínima, só com o que as contas leem
const runMin = (p: Partial<Run> = {}) =>
  setR({
    deck: [],
    use: {
      peek: false,
      tambor: false,
      band: null,
      delta: 0,
      escudo: false,
      amuleto: false,
      grito: 0,
      pancada: false,
    },
    rvUse: { delta: 0, escudo: false, peek: false },
    play: [],
    rvPlay: [],
    ph: 'acordado',
    lostPrev: false,
    festa: null,
    stun: false,
    cmbAct: {},
    rv: { pows: [] },
    ...p,
  } as unknown as Run);

void test('características: 1 e 20 têm as mesmas, 2 e 19 também', () => {
  for (let v = 1; v <= 10; v++) assert.equal(TR(v), TR(21 - v));
  assert.equal(TR(1), CN | MA);
});

void test('Básica não ganha característica extra; Rara ganha 1', () => {
  const b = mkCard(5, 0, 0),
    r = mkCard(5, 0, 2);
  assert.equal(traits(b), TR(5));
  assert.equal(traits(r).toString(2).split('1').length - 1, TR(5).toString(2).split('1').length);
});

void test('soma exata crava; um goblin da cor do monstro dá margem ±1', () => {
  runMin();
  const e = evalSide([gob(12), gob(9)], [], ctx(21), 0, 'me');
  assert.equal(e.sum, 21);
  assert.equal(e.dist, 0);
  const m = evalSide([gob(12, 2), gob(10)], [], ctx(21, [2]), 0, 'me');
  assert.equal(m.margin, 1);
  assert.equal(m.dist, 0, '22 contra 21 com margem 1 conta como cravar');
});

void test('Gêmeo pode valer +10, Espelho pode valer 21 − número', () => {
  runMin();
  assert.deepEqual(options(gob(4, 0, ['gemeo']), ctx(20), new Set()), [4, 14]);
  assert.deepEqual(options(gob(4, 0, ['espelho']), ctx(20), new Set()), [4, 17]);
});

void test('passiva do monstro: goblin com a característica amaldiçoada vale 0', () => {
  runMin();
  const g = gob(3); // 3 tem Chapéu
  assert.ok(traits(g) & CH);
  assert.deepEqual(options(g, { ...ctx(20), curse: CH }, new Set()), [0]);
});

void test('Queda de Braço: o melhor é a maior soma', () => {
  runMin();
  const e = evalSide([gob(20, 0, ['ajust'])], [], ctx(10, [], 'maior'), 0, 'me');
  assert.equal(e.sum, 22);
});

void test('chefes: a cada 5 partidas; complexo a cada 10; o Rei Falido na 50', () => {
  assert.equal(rivalFor(5).boss, 1);
  assert.equal(rivalFor(10).boss, 2);
  assert.equal(rivalFor(50).n, 'O Rei Falido');
  assert.equal(rivalFor(3).boss, undefined);
});

void test('rival da partida 1 tem 5 cartas; da 26 em diante ganha margem ±1', () => {
  assert.equal(buildRival(1).hand.length, 5);
  assert.ok(buildRival(27).pows.includes('trolls'));
});

void test('trilha: paradas só depois das partidas 2 e 4 de cada bloco de 5', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 9, 12].map(isStop), [
    false,
    true,
    false,
    true,
    false,
    false,
    true,
    true,
    true,
  ]);
});

void test('preços da loja: tabela × 0,6, de 5 em 5', () => {
  assert.equal(rp(30), 20);
  assert.equal(rp(55), 35);
  assert.equal(priceOf('mochila'), 25);
});
