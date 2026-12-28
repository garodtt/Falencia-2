// v25: o baralho como ponto forte. Feira, Forja de goblins, Espólio, carimbos, capas,
// estandartes por número, baralho enxuto, veterano e as Magias dos folhetos.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { A } from '../src/game/actions.ts';
import {
  abrirFeira,
  capaLiberada,
  capaOk,
  carimbar,
  colar,
  espolioLevar,
  feiraLevar,
  feiraMarca,
  ferreiro,
  mkEspolio,
  partir,
  podeForja,
  tinta,
} from '../src/game/baralho.ts';
import { mkCard, traits } from '../src/game/cards.ts';
import { COMBOS } from '../src/game/combos.ts';
import { CN, TR } from '../src/game/data/base.ts';
import { FEIRA, FERREIRO, TALHA_PARTIR, marcasPara } from '../src/game/data/baralho.ts';
import { calcular, disparar } from '../src/game/efeitos.ts';
import { take } from '../src/game/match.ts';
import { maxPlay, evalBoth, options } from '../src/game/rules.ts';
import { M, R, S, fresh, freshFlow, setM, setR, setS } from '../src/game/state.ts';
import type { Card, Run } from '../src/game/types.ts';

beforeEach(() => {
  setM(fresh());
  setS(freshFlow());
  setR(null);
});
const g = (v: number, mg: string[] = [], c = 0, r = 0): Card => ({ ...mkCard(v, c, r), mg });
const ctx = { T: 20, ts: [], curse: 0, chaos: null, minmax: false };
// a mesa mínima: o que as contas e os gatilhos leem
function mesa(me: Card[], T: number, p: Partial<Run> = {}) {
  setR({
    deck: me.slice(),
    use: { peek: false, tambor: false, band: null, delta: 0, escudo: false, grito: 0 },
    rvUse: { delta: 0, escudo: false, peek: false },
    play: me,
    rvPlay: [g(1)],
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
    won: [],
    lostPrev: false,
    festa: null,
    stun: false,
    cmbAct: {},
    chaos: null,
    mon: { v: T, ts: [3], curse: 0 },
    rv: { pows: [], hand: [g(7), g(8)], grave: [], items: [], fx: {} },
    cnt: { me: 2, rv: 2 },
    ...p,
  } as unknown as Run);
}

// ----- Feira -----
void test('Feira: o pacote custa ouro, traz 5 goblins e você fica com até 2 na Mochila', () => {
  M.ouro = 100;
  assert.equal(abrirFeira('normal'), null);
  assert.equal(M.ouro, 100 - FEIRA.normal.p);
  assert.equal(S.feira!.cards.length, 5);
  const [a, b, c] = S.feira!.cards;
  feiraMarca(a.id);
  feiraMarca(b.id);
  feiraMarca(c.id);
  assert.deepEqual(S.feira!.keep, [a.id, b.id], 'só 2');
  const antes = M.cards.length;
  feiraLevar();
  assert.equal(M.cards.length, antes + 2);
  assert.equal(S.feira, null);
});

void test('Feira: pacote do Território só tem a cor; o de Característica só tem a característica', () => {
  M.ouro = 200;
  abrirFeira('terr', 2);
  assert.ok(S.feira!.cards.every((x) => x.c === 2));
  S.feira = null;
  abrirFeira('trait', CN);
  assert.ok(S.feira!.cards.every((x) => TR(x.v) & CN && traits(x) & CN));
});

void test('Feira: sem ouro ou sem 2 vagas na Mochila, não abre', () => {
  M.ouro = 5;
  assert.ok(abrirFeira('normal'));
  M.ouro = 100;
  M.up.mochila = 0;
  M.cards = Array.from({ length: 19 }, () => g(5));
  assert.ok(abrirFeira('normal'), 'só 1 vaga');
  assert.equal(M.ouro, 100);
});

// ----- Forja de goblins -----
void test('Ferreiro muda o número em 1 (de 1 a 20) e cobra pela raridade', () => {
  const x = g(20, [], 1, 2);
  M.cards = [x];
  M.ouro = 100;
  assert.ok(podeForja('ferreiro', [x], 1), 'não passa de 20');
  assert.equal(podeForja('ferreiro', [x], -1), null);
  ferreiro(x.id, -1);
  assert.equal(x.v, 19);
  assert.equal(M.ouro, 100 - FERREIRO[2]);
});

void test('Tinturaria troca a cor; carimbo fica na carta', () => {
  const x = g(9);
  M.cards = [x];
  M.ouro = 100;
  tinta(x.id, 3);
  assert.equal(x.c, 3);
  carimbar(x.id, 'vidro');
  assert.equal(x.cb, 'vidro');
  assert.ok(podeForja('carimbo', [x], 'vidro'), 'já tem');
});

void test('Talhador parte (metades uma raridade abaixo) e cola (soma até 20)', () => {
  const x = g(12, [], 1, 2);
  M.cards = [x];
  M.deck = [x.id];
  M.equip[x.id] = ['forca'];
  M.ouro = 100;
  partir(x.id, 5);
  assert.equal(M.ouro, 100 - TALHA_PARTIR);
  assert.deepEqual(
    M.cards.map((c) => c.v).sort((a, b) => a - b),
    [5, 7],
  );
  assert.ok(M.cards.every((c) => c.r === 1 && c.c === 1));
  assert.equal(M.deck.length, 1, 'a primeira metade fica no lugar dele no baralho');
  assert.equal(M.equip[x.id], undefined, 'a Magia volta para o Livro');
  const [a, b] = M.cards;
  colar([a.id, b.id]);
  assert.equal(M.cards.length, 1);
  assert.equal(M.cards[0].v, 12);
  const y = g(15),
    z = g(9);
  assert.ok(podeForja('colar', [y, z]), '15 + 9 passa de 20');
});

// ----- Espólio -----
void test('Espólio: 3 cartas do rival; de comum fica só na run, de chefe fica para sempre', () => {
  mesa([], 20, {
    rv: { pows: [], hand: [g(7), g(8), g(9), g(10)], grave: [], items: [], fx: {} },
  } as unknown as Partial<Run>);
  const e = mkEspolio()!;
  assert.equal(e.opts.length, 3);
  assert.ok(e.opts.every((x) => !x.mg && !x.own));
  S.espolio = e;
  assert.equal(espolioLevar(e.opts[0].id), 'deck');
  const n = R.deck[R.deck.length - 1];
  assert.equal(n.tmp, 1);
  S.espolio = { ...e, boss: 1 };
  espolioLevar(e.opts[1].id);
  assert.equal(R.deck[R.deck.length - 1].fresh, 1);
  assert.equal(R.won.length, 1, 'a de chefe vai para a Mochila no fim');
});

void test('Espólio com o baralho cheio: a de comum espera a troca como um roubado', () => {
  mesa(
    Array.from({ length: 20 }, () => g(5)),
    20,
  );
  S.espolio = { opts: [g(9)], boss: 0 };
  assert.equal(espolioLevar(S.espolio.opts[0].id), 'espera');
  assert.equal(R.stolenWait!.length, 1);
});

// ----- carimbos -----
void test('Carimbo de Couro: o rival não rouba esse goblin', () => {
  const cu = { ...g(9), cb: 'couro' };
  mesa([], 20, { hand: [cu] } as Partial<Run>);
  assert.deepEqual(take('me', 1, 'steal'), []);
  assert.equal(take('me', 1, 'elim').length, 1, 'eliminar, pode');
});

void test('Carimbo de Ouro: cravando com ele, +1 cobre', () => {
  mesa([{ ...g(9), cb: 'ouro' }], 9);
  disparar('cravou', { lado: 'me', exato: true });
  assert.equal(R.coins, 1);
});

void test('Carimbo de Ferro: perdendo, volta para o fundo do monte', () => {
  const fe = { ...g(9), cb: 'ferro' };
  mesa([fe], 20, { grave: [fe] } as Partial<Run>);
  disparar('perdeu', { lado: 'me', exato: false });
  assert.equal(R.grave.length, 0);
  assert.equal(R.pile[R.pile.length - 1], fe);
});

void test('Carimbo de Vidro: vale o dobro e pode quebrar (sai da run e perde o carimbo)', () => {
  const vi = { ...g(8), cb: 'vidro' };
  assert.deepEqual(options(vi, ctx, new Set()), [16]);
  M.cards = [{ ...vi }];
  mesa([vi], 20, { grave: [vi] } as Partial<Run>);
  const r0 = Math.random;
  Math.random = () => 0;
  try {
    disparar('fimRodada', { lado: 'me', exato: false });
  } finally {
    Math.random = r0;
  }
  assert.equal(R.grave.length, 0);
  assert.equal(R.deck[0].out, true);
  assert.equal(M.cards[0].cb, undefined);
});

// ----- capas -----
void test('capas: condições do baralho e liberadas pelas façanhas', () => {
  assert.ok(capaOk('escadinha', [g(1), g(2), g(3)]));
  assert.ok(!capaOk('escadinha', [g(1), g(1)]));
  assert.ok(
    capaOk(
      'enxuta',
      Array.from({ length: 15 }, () => g(5)),
    ),
  );
  assert.ok(
    !capaOk(
      'enxuta',
      Array.from({ length: 16 }, () => g(5)),
    ),
  );
  assert.ok(
    capaOk(
      'tropa',
      Array.from({ length: 12 }, () => g(5, [], 2)),
    ),
  );
  assert.ok(!capaLiberada('feirante'));
  M.cq = { f_bolso: 1 };
  M.cqPend = [];
  assert.ok(capaLiberada('feirante'));
  M.cqPend = ['f_bolso'];
  assert.ok(!capaLiberada('feirante'), 'só depois de resgatar');
});

void test('Capa do Feirante: +3 cobres por partida e 1 descarte a menos', () => {
  mesa(
    Array.from({ length: 20 }, () => g(5)),
    20,
    { capa: 'feirante' } as Partial<Run>,
  );
  disparar('inicioPartida', { lado: 'me' });
  assert.equal(R.coins, 3);
  assert.equal(calcular('desc', { lado: 'me' }, 2), 1);
});

void test('Capa da Escadinha: jogada em sequência ganha margem ±1', () => {
  mesa([g(7), g(8), g(9)], 20, { capa: 'escadinha' } as Partial<Run>);
  assert.equal(calcular('margem', { lado: 'me', cartas: R.play }, 0), 1);
  assert.equal(calcular('margem', { lado: 'me', cartas: [g(7), g(9)] }, 0), 0);
});

void test('Capa Enxuta: +1 carta na mão; baralho de 12 ou menos: +1 descarte', () => {
  mesa(
    Array.from({ length: 12 }, () => g(5)),
    20,
    { capa: 'enxuta' } as Partial<Run>,
  );
  assert.equal(calcular('mao', { lado: 'me' }, 8), 9);
  assert.equal(calcular('desc', { lado: 'me' }, 2), 3);
});

void test('Capa da Tropa: perdendo só com a cor dominante, 1 volta para a mão', () => {
  const t = [g(4, [], 1), g(6, [], 1)];
  mesa(t, 20, {
    capa: 'tropa',
    deck: [...t, ...Array.from({ length: 12 }, () => g(5, [], 1))],
    grave: t.slice(),
    hand: [],
  } as unknown as Partial<Run>);
  disparar('perdeu', { lado: 'me', exato: false });
  assert.equal(R.hand.length, 1);
  assert.equal(R.grave.length, 1);
});

// ----- estandartes por número -----
void test('estandartes: Baixinhos joga até 5; Gigantes com 1 goblin só tem margem ±2', () => {
  assert.ok(COMBOS.baixinhos.ok([g(1), g(7)]));
  assert.ok(!COMBOS.baixinhos.ok([g(1), g(8)]));
  assert.ok(COMBOS.gigantes.ok([g(14), g(20)]));
  assert.ok(COMBOS.pares.ok([g(2), g(20)]));
  mesa([g(15)], 20, { cmbAct: { baixinhos: 1, gigantes: 1 } } as unknown as Partial<Run>);
  assert.equal(maxPlay(), 5);
  assert.equal(calcular('margem', { lado: 'me', cartas: R.play }, 0), 2);
});

void test('Só Pares: o histórico diz se o monstro é par ou ímpar', () => {
  mesa([g(2)], 27, { cmbAct: { pares: 1 } } as unknown as Partial<Run>);
  disparar('inicioRodada', { lado: 'me' });
  assert.ok(R.log.some((t) => t.includes('ímpar')));
});

// ----- veterano -----
void test('Veterano: cravadas viram marcas e o goblin sobe de raridade na coleção', () => {
  const c = g(9);
  M.cards = [c];
  const run = { ...c, own: 1, uid: 'u1' };
  mesa([run], 9);
  for (let i = 0; i < marcasPara(0); i++) disparar('cravou', { lado: 'me', exato: true });
  assert.equal(M.cards[0].r, 1, 'Básica virou Escassa');
  assert.equal(M.cards[0].mk, 0);
  assert.equal(run.r, 1, 'a cópia da run também');
  disparar('cravou', { lado: 'me', exato: true });
  assert.equal(M.cards[0].mk, 1);
});

void test('Veterano: carta roubada do rival não ganha marca', () => {
  const c = g(9);
  M.cards = [c];
  mesa([{ ...c, own: 1, tmp: 1 }], 9);
  disparar('cravou', { lado: 'me', exato: true });
  assert.equal(M.cards[0].mk, undefined);
});

// ----- Magias dos folhetos -----
void test('Coringa Miúdo vale de 1 a 10; Boneco de Palha vale 0 e protege; Papagaio copia', () => {
  assert.deepEqual(options(g(15, ['coringam']), ctx, new Set()), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(options(g(15, ['espantalho']), ctx, new Set()), [0]);
  mesa([g(15, ['espantalho'])], 20);
  assert.equal(calcular('roubo', { lado: 'rv', exato: true }, 2), 0);
  assert.equal(calcular('elim', { lado: 'rv' }, 1), 0);
  mesa([g(3, ['papagaio']), g(10)], 20);
  assert.equal(evalBoth().me.sum, 20, 'o 3 vira 10');
});

void test('Corneta: no fim da rodada compra 2 cartas', () => {
  mesa([g(5, ['corneta'])], 20);
  disparar('fimRodada', { lado: 'me', exato: false });
  assert.equal(R.hand.length, 4);
});

void test('ações da Forja pela tela: marcar 1 goblin e usar o Ferreiro', () => {
  const x = g(10);
  M.cards = [x];
  M.ouro = 50;
  S.fsel = [x.id];
  A.forja1('ferreiro:1');
  assert.equal(x.v, 11);
});
