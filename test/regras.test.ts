// Regras pontuais do motor, uma por teste. Regra nova = teste novo aqui.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { mkCard, traits } from '../src/game/cards.ts';
import { CH, CN, LUNETAS, MA, TR, folgaMao } from '../src/game/data/base.ts';
import { motorNovo } from '../ferramentas/motor.ts';
import { jogar, seeded } from '../ferramentas/robo.ts';
import { A } from '../src/game/actions.ts';
import { rollItem } from '../src/game/cards.ts';
import { fxSum, priceOf, reqOk, rp, sellBlock } from '../src/game/meta.ts';
import { take } from '../src/game/match.ts';
import { desempacotar, empacotar } from '../src/game/salvar.ts';
import { calcular, disparar, registrarFonte, tirarFonte } from '../src/game/efeitos.ts';
import type { Efeito } from '../src/game/efeitos.ts';
import { PRECO_V15 } from '../src/game/data/arvores-v15.ts';
import { KSK, TSK, UPS } from '../src/game/data/arvores.ts';
import { refazerArvores } from '../src/game/arvoreFx.ts';
import { save } from '../src/game/state.ts';
import {
  alvosRival,
  buildRival,
  fimRodadaDupla,
  rivalChoose,
  rivalEspia,
  rivalFor,
  saiDaDupla,
  sortearChefes,
  valeDupla,
} from '../src/game/rival.ts';
import { BOSSB, BOSSC, RIV } from '../src/game/data/rivais.ts';
import { ESPOLIO_CHANCE } from '../src/game/data/baralho.ts';
import { CHAOS, CK, caosDoChefe } from '../src/game/data/caos.ts';
import { MAG, MK } from '../src/game/data/magias.ts';
import { CONQ } from '../src/game/data/conquistas.ts';
import {
  conta,
  encontro,
  feita,
  novo,
  pendentes,
  resgatar,
  temaLiberado,
  versoLiberado,
} from '../src/game/conquistas.ts';
import { slotsUsados } from '../src/game/cards.ts';
import { baseTarget } from '../src/game/rules.ts';
import { maoRival, nextChaos2 } from '../src/game/rival.ts';
import { minPlay } from '../src/game/rules.ts';
import { evalSide, options } from '../src/game/rules.ts';
import { sinoDeAlarme } from '../src/game/match.ts';
import { cobrarDivida, darItem, goldOf, isStop, mkShop } from '../src/game/run.ts';
import { ITEMS, ITENS_BASE } from '../src/game/data/itens.ts';
import { caosTemEfeito } from '../src/game/caosFx.ts';
import { comNivel } from '../src/game/cards.ts';
import { ajustarResultado } from '../src/game/efeitos.ts';
import { newMonsters } from '../src/game/cards.ts';
import { motorNovo as motorTeste } from '../ferramentas/motor.ts';
import {
  M,
  R,
  S,
  ARVORES,
  STORAGE_KEY,
  fresh,
  freshFlow,
  load,
  loadRun,
  persist,
  saveRun,
  exportar,
  importar,
  setM,
  setR,
  setS,
} from '../src/game/state.ts';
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
const gob = (v: number, c = 0, mg: string[] = []): Card => ({
  ...mkCard(v, c, 0),
  mg,
});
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

void test('v24: a mão do rival vem da complexidade dele (5 a 12); a pressão da jornada dá poderes', () => {
  // comuns de nível 0 a 3: 5, 7, 8 e 9 cartas (mais o ajuste próprio, como as Lesmas com −2)
  assert.equal(maoRival({ n: 'x', tier: 0 } as never), 5);
  assert.equal(maoRival({ n: 'x', tier: 3 } as never), 9);
  assert.equal(maoRival({ n: 'x', tier: 0, size: -2 } as never), 3);
  assert.equal(maoRival({ n: 'x', boss: 1 } as never), 10);
  assert.equal(maoRival({ n: 'x', boss: 2, size: 1 } as never), 12, 'teto de 12');
  // a partida não muda o tamanho: um rival de nível 0 tem 5 na partida 1 e na 40
  for (let i = 0; i < 20; i++) {
    const r = buildRival(1);
    if (!r.par) assert.equal(r.hand.length, maoRival(r));
  }
  // a pressão da jornada: um poder novo a cada 5 partidas, desde a 6ª (Trolls da Caverna e
  // Gigantes da Colina têm a margem como poder próprio; a pressão é que dá a todos)
  const proprio = (n?: string) => !!RIV.find((x) => x.n === n)?.pows.includes('trolls');
  let r19 = buildRival(9);
  while (proprio(r19.n) || proprio(r19.par?.n)) r19 = buildRival(9);
  assert.ok(!r19.pows.includes('trolls'));
  assert.ok(buildRival(22).pows.includes('trolls'));
  assert.ok(buildRival(12).pows.includes('bando'));
  assert.ok(buildRival(7).pows.includes('escudeiros'));
  assert.ok(!buildRival(4).pows.includes('escudeiros'));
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

void test('preços da loja: tabela × 0,8, de 5 em 5', () => {
  assert.equal(rp(30), 25);
  assert.equal(rp(55), 45);
  assert.equal(priceOf('mochila'), 30);
});

void test('árvore: o andar da árvore do rei abre com a maestria; território e Reino, com pontos', () => {
  M.rei = 0;
  M.ouro = 5000;
  M.xp = { 0: 0 };
  A.buyNode('qc_brigao');
  assert.equal(reqOk('qc_furia'), false, 'sem maestria o andar 2 não abre');
  M.xp = { 0: 10 };
  assert.equal(reqOk('qc_furia'), true, 'maestria 10 abre o andar 2');
  assert.equal(reqOk('qc_fome'), false, 'Fome de Briga pede Couro de Javali');
  assert.equal(reqOk('qc_carn'), false, 'o final pede maestria 90');
  M.xp = { 0: 160 };
  assert.equal(reqOk('qc_lenda'), false, 'andar 8 aberto, mas pede o nó de cima');
  // território continua com pontos
  assert.equal(reqOk('v_recr'), false);
});

void test('teto: ao cravar você tira no máximo 3 cartas do rival; por aproximação, 2', () => {
  runMin({
    rv: { hand: [1, 2, 3, 4, 5, 6, 7, 8].map((v) => gob(v)), pows: [] },
  } as unknown as Partial<Run>);
  R.teto = 3;
  R.tirados = 0;
  assert.equal(take('rv', 5, 'steal').length, 3);
  assert.equal(take('rv', 2, 'elim').length, 0);
  assert.equal(R.tetoBateu, true);
  R.teto = 2;
  R.tirados = 0;
  assert.equal(take('rv', 1, 'elim').length, 1);
  assert.equal(take('rv', 3, 'elim').length, 1);
  R.teto = null;
  assert.equal(take('rv', 2, 'elim').length, 2, 'fora da resolução não há teto');
});

void test('efeitos simples das árvores somam, até o teto de cada um', () => {
  M.rei = 0;
  M.ks.qc_casca = 2; // escudo 2
  assert.equal(fxSum('escudo'), 2);
  M.up.r_escudo = 1; // +1 do Reino passaria de 2
  assert.equal(fxSum('escudo'), 2);
  M.ks.qc_fome = 1;
  M.ks.qc_veter = 1;
  M.up.r_couro = 1;
  assert.equal(fxSum('mao'), 2);
  assert.equal(fxSum('perde'), 1);
  M.rei = 1; // árvore de outro rei não vale
  assert.equal(fxSum('mao'), 0);
});

void test('árvores novas: o que foi comprado nas antigas volta em ouro', () => {
  const salvo = JSON.stringify({ ...fresh(), ouro: 10, ks: { qc_furia: 2, v_sang: 1 } });
  const mem: Record<string, string> = { [STORAGE_KEY]: salvo };
  const g = globalThis as unknown as { localStorage?: unknown };
  g.localStorage = { getItem: (k: string) => mem[k] ?? null, setItem: () => {} };
  try {
    const m = load();
    assert.equal(m.ouro, 10 + PRECO_V15.qc_furia[0] + PRECO_V15.qc_furia[1] + PRECO_V15.v_sang[0]);
    assert.deepEqual(m.ks, {});
    assert.equal(m.arv, ARVORES, 'marca a versão para não devolver de novo');
  } finally {
    delete g.localStorage;
  }
});

void test('Luneta: nunca é sorteada; a loja do caminho oferece uma até 3 compradas na run', () => {
  runMin({ n: 5, lunetas: 0 } as Partial<Run>);
  for (let i = 0; i < 3000; i++) assert.notEqual(rollItem(i % 2), 'luneta');
  assert.equal(mkShop().its.filter((x) => x.k === 'luneta').length, 1);
  R.lunetas = LUNETAS;
  assert.equal(mkShop().its.filter((x) => x.k === 'luneta').length, 0);
});

void test('rival sem a habilidade de espiar nunca espia', () => {
  const [r0, d0] = [Math.random, Date.now];
  Date.now = () => 0;
  Math.random = seeded(7);
  const orig = A.resolve.bind(A);
  let vistas = 0;
  A.resolve = () => {
    if (R.rvUse.peek) {
      vistas++;
      assert.ok(rivalEspia(), `${R.rv.n} espiou sem ter a habilidade`);
    }
    orig();
  };
  try {
    for (const K of [0, 1, 2, 3]) jogar(motorNovo(), { K, CFG: 'rei', N: 1, MAXN: 25 });
  } finally {
    A.resolve = orig;
    [Math.random, Date.now] = [r0, d0];
  }
  assert.ok(vistas > 0, 'algum chefe com a habilidade espiou');
});

void test('rival que espia joga 1 goblin a menos, a Hidra também (cabeça de Gelo: até 2)', () => {
  runMin({
    ph: 'dormindo',
    chaos: null,
    head: 'Gelo',
    mon: { v: 30, ts: [], curse: 0 },
    rvUse: { delta: 0, escudo: false, peek: true },
    rv: {
      pows: ['hidra'],
      boss: 2,
      hand: [3, 7, 9, 11, 14, 18].map((v) => gob(v)),
    },
  } as unknown as Partial<Run>);
  for (let i = 0; i < 20; i++) {
    R.rv.hand.push(...R.rvPlay);
    rivalChoose();
    assert.ok(R.rvPlay.length <= 2, `jogou ${R.rvPlay.length}`);
  }
});

void test('árvore: devolver um ponto devolve o ouro todo, mas não o que outro nó exige', () => {
  M.ouro = 1000;
  A.buyNode('mochila');
  A.buyNode('mochila');
  const gasto = 1000 - M.ouro;
  A.sellNode('mochila');
  A.sellNode('mochila');
  assert.equal(M.ouro, 1000);
  assert.equal(M.up.mochila, 0);
  A.buyNode('mochila');
  A.buyNode('mochila');
  assert.equal(1000 - M.ouro, gasto);
  A.buyNode('pacote'); // pede Mochila maior no Nv2
  assert.equal(M.up.pacote, 1);
  assert.match(sellBlock('mochila') || '', /Antes, devolva Pacote em rival comum/);
  A.sellTree(['mochila', 'pacote'].join(','));
  assert.equal(M.up.mochila, 0);
  assert.equal(M.up.pacote, 0);
  assert.equal(M.ouro, 1000);
});

void test('Bolsa: dá para descartar item fora da mesa, não durante a partida', () => {
  runMin({ items: ['porrete', 'pe'] } as Partial<Run>);
  S.scr = 'lojaRun';
  A.dropIt('0');
  assert.deepEqual(R.items, ['pe']);
  S.scr = 'mesa';
  A.dropIt('0');
  assert.deepEqual(R.items, ['pe']);
});

void test('ouro do fim da run: cada 4 cobres que sobram viram 1 de ouro, até 3 por vitória e 100', () => {
  M.rei = 0;
  runMin({ coins: 37, wins: 3, bosses: 0, victory: false } as Partial<Run>);
  assert.equal(goldOf().gain, 9 + 18);
  // perdeu na 2ª partida com a bolsa cheia de cobre: só 3 de ouro pelos cobres
  R.coins = 400;
  R.wins = 1;
  assert.equal(goldOf().parts.c, 3);
  R.coins = 5000;
  R.wins = 40;
  R.bosses = 1;
  assert.equal(goldOf().parts.c, 100);
  assert.equal(goldOf().gain, 100 + 240 + 20);
});

void test('v23.1: no começo (partidas 1 a 5) o único Caos que dá cobre é o Tesouro no Covil', () => {
  const cobre = CK.filter((k) => CHAOS[k].tier === 1 && /cobre/.test(CHAOS[k].t));
  assert.deepEqual(cobre, ['tesouro']);
});

void test('a cor do monstro não entrega o número dele', () => {
  const cores = new Set<number>();
  for (let i = 0; i < 40; i++) cores.add(newMonsters().find((m) => m.v === 10)!.ts[0]);
  assert.equal(cores.size, 4);
});

void test('robô: testar uma jogada numa cópia da mesa não muda o jogo de verdade', () => {
  const [r0, d0] = [Math.random, Date.now];
  Date.now = () => 0;
  Math.random = seeded(3);
  try {
    const G = motorTeste();
    let feito = false;
    jogar(G, {
      K: 0,
      CFG: 'none',
      N: 1,
      parar: () => {
        const R1 = G.R();
        if (feito || !R1 || R1.ph !== 'dormindo' || G.S().scr !== 'mesa' || R1.round < 2)
          return false;
        feito = true;
        return true;
      },
    });
    assert.ok(feito);
    const antes = JSON.stringify([G.R(), G.S(), G.M()]);
    const rnd = Math.random;
    const sel = [G.R()!.hand[0].uid!];
    const v = G.simular!(sel, 8, [20, 25, 30], 7);
    assert.equal(typeof v, 'number');
    assert.equal(Math.random, rnd, 'o sorteio do jogo volta');
    assert.equal(JSON.stringify([G.R(), G.S(), G.M()]), antes);
  } finally {
    [Math.random, Date.now] = [r0, d0];
  }
});

void test('save: objetos repetidos continuam sendo o mesmo objeto depois de guardar', () => {
  const carta = { v: 7 };
  const o = { mao: [carta], monte: [carta, { v: 2 }], ciclo: {} as Record<string, unknown> };
  o.ciclo.volta = o;
  const d = desempacotar(JSON.parse(JSON.stringify(empacotar(o)))) as typeof o;
  assert.equal(d.mao[0], d.monte[0]);
  assert.equal(d.ciclo.volta, d);
  assert.equal(d.monte[1].v, 2);
});

void test('save: a run em andamento volta igual depois de atualizar a página', () => {
  const mem: Record<string, string> = {};
  const g = globalThis as unknown as { localStorage?: unknown };
  g.localStorage = {
    getItem: (k: string) => mem[k] ?? null,
    setItem: (k: string, v: string) => (mem[k] = v),
    removeItem: (k: string) => delete mem[k],
  };
  const [r0, d0] = [Math.random, Date.now];
  Date.now = () => 0;
  Math.random = seeded(4);
  try {
    const G = motorTeste();
    jogar(G, {
      K: 2,
      CFG: 'none',
      N: 1,
      parar: () => G.S().scr === 'mesa' && G.R()?.ph === 'dormindo' && G.R()!.round >= 2,
    });
    saveRun();
    const antes = JSON.stringify([R, S.scr, S.sel]);
    const run = loadRun();
    assert.ok(run, 'achou a run salva');
    assert.equal(JSON.stringify([run.R, run.S.scr, run.S.sel]), antes);
    // as cartas da mão continuam sendo as mesmas do baralho da run, como no jogo
    const h = run.R.hand[0];
    assert.ok(h);
    // exportar e importar levam a run junto
    const txt = exportar();
    setR(null);
    assert.equal(importar(txt), true);
    assert.equal(JSON.stringify([R, S.scr, S.sel]), antes);
    assert.equal(importar('{"x":1}'), false);
    // o sandbox não grava nada
    persist.on = false;
    delete mem[STORAGE_KEY];
    save();
    saveRun();
    assert.equal(mem[STORAGE_KEY], undefined);
  } finally {
    persist.on = true;
    [Math.random, Date.now] = [r0, d0];
    delete g.localStorage;
  }
});

void test('efeitos com gatilho: uma fonte registrada ajusta valores e age nos momentos certos', () => {
  const vistos: string[] = [];
  const ef: Efeito = {
    id: 'teste',
    nome: 'Teste',
    dono: 'me',
    quando: {
      cravou: (c) => vistos.push('cravou ' + c.lado),
      perdeu: (c) => vistos.push('perdeu ' + c.lado),
    },
    calc: { soma: (c, b) => (c.lado === 'me' ? b + 5 : b), roubo: (_c, b) => b + 1 },
  };
  const fonte = () => [ef];
  assert.equal(calcular('soma', { lado: 'me' }, 10), 10, 'sem fonte nada muda');
  registrarFonte(fonte);
  try {
    assert.equal(calcular('soma', { lado: 'me' }, 10), 15);
    assert.equal(calcular('soma', { lado: 'rv' }, 10), 10);
    assert.equal(calcular('roubo', { lado: 'me', exato: true }, 2), 3);
    disparar('cravou', { lado: 'me', exato: true });
    disparar('perdeu', { lado: 'rv' });
    assert.deepEqual(vistos, ['cravou me', 'perdeu rv']);
  } finally {
    tirarFonte(fonte);
  }
  assert.equal(calcular('soma', { lado: 'me' }, 10), 10);
});

void test('Arsenal: só itens desbloqueados aparecem nos sorteios; a forja garante o nível', () => {
  M.ars = [];
  M.forja = {};
  for (let i = 0; i < 2000; i++) {
    const k = rollItem(0.5).split(':')[0];
    assert.ok(ITENS_BASE.includes(k), `${k} não está desbloqueado`);
  }
  M.ars = ['rede'];
  let viu = false;
  for (let i = 0; i < 3000 && !viu; i++) viu = rollItem(1).startsWith('rede');
  assert.ok(viu, 'depois de desbloquear, a Rede de Pesca aparece');
  M.forja = { porrete: 3 };
  assert.equal(comNivel('porrete'), 'porrete:3');
  assert.equal(comNivel('funda'), 'funda:1:3', 'item de cargas leva as cargas');
});

void test('item com cargas gasta uma carga por uso e some na última', () => {
  runMin({ ph: 'acordado', items: ['funda:1:2'], log: [] } as Partial<Run>);
  A.item('0');
  assert.equal(R.use.delta, 1);
  assert.deepEqual(R.items, ['funda:1:1']);
  A.item('0');
  assert.equal(R.use.delta, 2);
  assert.deepEqual(R.items, []);
});

void test('equipáveis: valem pelo efeito e, com as vagas cheias, o novo abre a troca', () => {
  M.up.r_cinto = 0;
  runMin({
    equip: ['bornal'],
    items: [],
    log: [],
    deck: Array.from({ length: 20 }, () => gob(5)),
  } as unknown as Partial<Run>);
  assert.equal(calcular('desc', { lado: 'me' }, 2), 3, 'Bornal: +1 descarte');
  assert.equal(darItem('trevo'), 'troca');
  assert.ok(S.modal);
  A.trocaEquip('0');
  assert.deepEqual(R.equip, ['trevo']);
  assert.equal(calcular('margem', { lado: 'me' }, 0), 1, 'Trevo: margem ±1');
  M.up.r_cinto = 1;
  assert.equal(darItem('bornal'), 'equip');
  assert.deepEqual(R.equip, ['trevo', 'bornal']);
});

void test('Espantalho: o rival acerta o alvo mas não crava', () => {
  runMin({ fxRodada: ['espantalho'], items: [] } as unknown as Partial<Run>);
  const r = ajustarResultado({ win: 'rv', exact: true, txt: '' });
  assert.equal(r.win, 'rv');
  assert.equal(r.exact, false);
});

void test('Nota Promissória: sem cobre na loja, o agiota leva o item mais caro da Bolsa', () => {
  runMin({ coins: 4, divida: 15, items: ['porrete', 'rede'], log: [] } as unknown as Partial<Run>);
  const msg = cobrarDivida();
  assert.match(msg || '', /agiota levou Rede de Pesca/);
  assert.deepEqual(R.items, ['porrete']);
  assert.equal(R.coins, 0);
  assert.equal(R.divida, 0);
});

void test('Arsenal antigo: cópias repetidas viram ouro e o nível vai para a forja', () => {
  const salvo = JSON.stringify({
    ...fresh(),
    ouro: 0,
    ars: ['porrete', 'porrete:2', 'grito'],
    kit: ['grito'],
  });
  const m = load(salvo);
  assert.deepEqual(m.ars, ['porrete', 'grito']);
  assert.equal(m.forja!.porrete, 2);
  assert.equal(m.ouro, 10);
  assert.deepEqual(m.kit, []);
});

void test('v18: a ordem dos chefes muda a cada run e o primeiro é sempre um dos leves', () => {
  const leves = [
    'Javali Coroado',
    'Rainha das Aranhas',
    'Saci Pererê',
    'Iara',
    'Caipora',
    'Pisadeira',
  ];
  const vistos = new Set<string>();
  for (let i = 0; i < 60; i++) {
    runMin({ n: 5, ordemChefes: sortearChefes() } as Partial<Run>);
    const b = rivalFor(5);
    assert.ok(leves.includes(b.n), `${b.n} não é leve`);
    vistos.add(rivalFor(15).n);
  }
  assert.ok(vistos.size > 5, 'a partida 15 varia entre muitos chefes');
  assert.equal(BOSSB.length, 15);
});

void test('v18: chefe tem monte e compra 1 carta por rodada', () => {
  runMin({ n: 5, ordemChefes: { b: [0], c: [0] } } as Partial<Run>);
  const rv = buildRival(5);
  assert.equal(rv.hand.length, 8);
  assert.ok(rv.pile && rv.pile.length > 0);
  assert.ok(rv.items.length >= 1);
  assert.ok(!buildRival(3).pile, 'rival comum não tem monte');
});

void test('v18: na dupla vale a jogada mais perto; a outra vai para o cemitério do parceiro', () => {
  runMin({ mon: { v: 20, ts: [], curse: 0 }, play: [gob(5)], log: [] } as unknown as Partial<Run>);
  R.rv = {
    n: 'A',
    pow: '',
    pows: [],
    lo: 1,
    hi: 20,
    hand: [gob(1)],
    grave: [],
    items: [],
    start: 2,
    guard: false,
    phase: 0,
    fx: {},
    par: { n: 'B', pow: '', pows: [], lo: 1, hi: 20, hand: [], grave: [], items: [] },
  } as unknown as Run['rv'];
  R.rvPlay = [gob(3)];
  R.parPlay = [gob(19)];
  valeDupla();
  assert.equal(R.rv.n, 'B', 'B chegou mais perto (19 contra 3)');
  assert.equal(R.rvPlay[0].v, 19);
  fimRodadaDupla();
  assert.equal(R.rv.par!.n, 'A');
  assert.deepEqual(
    R.rv.par!.grave.map((g) => g.v),
    [3],
  );
  // B fica sem cartas: A segue sozinho
  saiDaDupla();
  assert.equal(R.rv.n, 'A');
  assert.equal(R.rv.par, null);
});

void test('v18: o rival enxerga os monstros que faltam no monte (o da rodada entre eles)', () => {
  runMin({
    mon: { v: 33, ts: [], curse: 0 },
    mons: newMonsters().slice(0, 5),
  } as unknown as Partial<Run>);
  const d = alvosRival();
  assert.equal(d.length, 6);
  assert.ok(d.includes(33));
});

void test('v18: Galos ficam com o empate; Iara obriga 2 goblins; Curupira vira o seu maior', () => {
  runMin({ rv: { pows: ['galos'] } as unknown as Run['rv'] });
  assert.equal(ajustarResultado({ win: 'tie', exact: false, txt: '' }).win, 'rv');
  runMin({
    hand: [gob(1), gob(2), gob(3)],
    rv: { pows: ['iara'] } as unknown as Run['rv'],
  } as Partial<Run>);
  assert.equal(minPlay(), 2);
  runMin({ rv: { pows: ['curupira'] } as unknown as Run['rv'] });
  const e = evalSide([gob(18), gob(2)], [], ctx(5), 0, 'me');
  assert.equal(e.sum, 3 + 2, 'o 18 vale 21 − 18 = 3');
});

void test('v18: a Rasteira do rival derruba o item que você ia usar', () => {
  runMin({
    ph: 'acordado',
    items: ['porrete'],
    log: [],
    hand: [gob(4)],
  } as unknown as Partial<Run>);
  S.scr = 'mesa';
  R.rv = {
    n: 'Contrabandistas',
    pows: [],
    items: ['nao'],
    hand: [],
    grave: [],
  } as unknown as Run['rv'];
  A.item('0');
  assert.equal(R.use.delta, 0, 'o Porrete não fez efeito');
  assert.deepEqual(R.items, []);
  assert.deepEqual(R.rv.items, []);
});

void test('v18: rivais com jeito de jogar escolhem uma jogada válida', () => {
  Math.random = seeded(7);
  runMin({
    n: 12,
    round: 2,
    hand: [gob(5), gob(6), gob(7)],
    mon: { v: 25, ts: [1], curse: 0 },
    mons: newMonsters().slice(0, 10),
    chaos: null,
    minhasSomas: [24, 30],
  } as unknown as Partial<Run>);
  for (const estilo of ['cauteloso', 'agressivo', 'leitor', 'imitador', 'blefador', 'cacador']) {
    R.rv = {
      n: 'X',
      pows: [],
      tier: 2,
      estilo,
      lo: 1,
      hi: 20,
      items: [],
      grave: [],
      hand: [gob(4), gob(9), gob(12), gob(15), gob(20)],
    } as unknown as Run['rv'];
    rivalChoose();
    assert.ok(R.rvPlay.length >= 1 && R.rvPlay.length <= 3, estilo);
    assert.equal(R.rv.hand.length + R.rvPlay.length, 5);
  }
});

void test('v19: Caos comuns na proporção 40/20/20/20 e 10 Caos próprios por chefe complexo', () => {
  const f = (x: string) => CK.filter((k) => CHAOS[k].f === x).length;
  const tot = CK.length;
  assert.ok(tot >= 50, `${tot} Caos comuns`);
  assert.ok(f('Dinâmica') / tot >= 0.33, 'Dinâmica com cerca de um terço');
  for (const x of ['Monstro', 'Disputa', 'Espólio']) assert.ok(f(x) / tot >= 0.17, x);
  for (const b of BOSSC) {
    const own = caosDoChefe(b.n);
    assert.ok(own.length >= 10, `${b.n}: ${own.length}`);
    assert.equal(new Set(own.map((k) => CHAOS[k].n)).size, own.length, `${b.n}: nomes repetidos`);
  }
});

void test('v19: Monstro Âncora fixa o alvo em 25; Dois Caos sorteia um segundo Caos diferente', () => {
  runMin({ chaos: 'ancora', mon: { v: 37, ts: [], curse: 0 } } as unknown as Partial<Run>);
  assert.equal(baseTarget(), 25);
  runMin({
    chaos: 'ancora',
    rv: { pows: ['doisCaos'], n: 'X' } as unknown as Run['rv'],
  } as Partial<Run>);
  for (let i = 0; i < 50; i++) {
    const k = nextChaos2('ancora')!;
    assert.ok(k && k !== 'ancora' && CHAOS[k].fx, k);
  }
  runMin({ rv: { pows: [], n: 'X' } as unknown as Run['rv'] });
  assert.equal(nextChaos2('ancora'), null, 'sem a habilidade, um Caos só');
});

void test('v19: Estouro: quem passa de 30 perde', () => {
  runMin({
    chaos: 'estouro',
    mon: { v: 31, ts: [], curse: 0 },
    play: [gob(20), gob(12)],
    rvPlay: [gob(15), gob(10)],
  } as unknown as Partial<Run>);
  const r = ajustarResultado({ win: 'me', exact: false, txt: '' });
  assert.equal(r.win, 'rv');
});

void test('v19: Caos de chefe: Juros cobra 1 cobre no começo da rodada', () => {
  const k = caosDoChefe('O Cobrador').find((x) => CHAOS[x].n === 'Juros')!;
  runMin({ chaos: k, coins: 5, log: [], hand: [gob(3)] } as unknown as Partial<Run>);
  disparar('inicioRodada', { lado: 'me' });
  assert.equal(R.coins, 4);
});

void test('v20: 104 Magias sem nome repetido (v25: +4); grandes ocupam 2 slots', () => {
  assert.equal(MK.length, 104);
  assert.equal(new Set(MK.map((k) => MAG[k].n)).size, 104);
  assert.equal(slotsUsados(['forca', 'tempestade']), 3);
  for (const t of [
    'Gatilho',
    'Crescimento',
    'Transformação',
    'Pares e grupos',
    'Mão e monte',
    'Contra o rival',
    'Informação',
    'Amaldiçoada',
    'Lendária',
  ])
    assert.ok(
      MK.some((k) => MAG[k].tipo === t),
      t,
    );
});

void test('v20: a mesma Magia de nível no mesmo goblin sobe de nível em vez de ocupar slot', () => {
  const g = { ...gob(8), r: 2, mg: ['forca'], uid: 'g1' } as Card;
  runMin({ deck: [g], log: [] } as unknown as Partial<Run>);
  S.pending = { kind: 'm', k: 'forca' };
  A.equipRun('g1');
  assert.deepEqual(g.mg, ['forca']);
  assert.equal(g.mgLv!.forca, 2);
  assert.equal(evalSide([g], [], ctx(12), 0, 'me').sum, 8 + 4, 'Força II vale +4');
  // grande: sem 2 slots livres, abre a troca
  S.pending = { kind: 'm', k: 'tempestade' };
  A.equipRun('g1');
  assert.ok(S.modal, 'pede para substituir');
});

void test('v20: Crescente cresce ao vencer; Dobradinha dobra os goblins de mesmo número', () => {
  const g = { ...gob(5), r: 1, mg: ['crescente'], uid: 'c1' } as Card;
  runMin({ deck: [g], play: [g], log: [], coins: 0 } as unknown as Partial<Run>);
  disparar('venceu', { lado: 'me', exato: false });
  assert.equal(g.cresce!.crescente, 1);
  assert.equal(evalSide([g], [], ctx(10), 0, 'me').sum, 6);
  const a = { ...gob(6), mg: ['dobradinha'] } as Card;
  const b = gob(6);
  runMin({ play: [] } as unknown as Partial<Run>);
  assert.equal(evalSide([a, b], [], ctx(20), 0, 'me').sum, 6 + 6 + 12);
});

void test('v20: Barraca da Bruxa vende Magia e no máximo 2 negócios', () => {
  const g = { ...gob(8), r: 3, mg: [], uid: 'b1' } as Card;
  runMin({
    deck: [g],
    coins: 100,
    log: [],
    barraca: { of: ['forca', 'faro', 'eco'], feitas: 0 },
  } as unknown as Partial<Run>);
  A.bruxaCompra('0');
  assert.ok(R.coins < 100);
  A.equipRun('b1');
  assert.deepEqual(g.mg, ['forca']);
  A.bruxaCompra('0');
  A.equipRun('b1');
  const c = R.coins;
  A.bruxaCompra('0');
  assert.equal(R.coins, c, 'terceiro negócio não vale');
});

void test('v21: cerca de 120 conquistas, com ouro, temas e versos de recompensa', () => {
  assert.ok(CONQ.length >= 120, `${CONQ.length}`);
  assert.equal(new Set(CONQ.map((c) => c.id)).size, CONQ.length);
  assert.ok(CONQ.some((c) => c.rec.tema) && CONQ.some((c) => c.rec.verso));
});

void test('v23.1: conquista feita espera o resgate; o tema só libera depois de resgatar', () => {
  M.st = {};
  M.cq = {};
  M.cqPend = [];
  const o = M.ouro;
  conta('part');
  assert.ok(feita('part_1'));
  assert.equal(M.ouro, o, 'o ouro não cai sozinho');
  assert.deepEqual(pendentes(), ['part_1']);
  assert.ok(resgatar('part_1'));
  assert.equal(M.ouro, o + 10);
  assert.equal(resgatar('part_1'), null, 'resgata uma vez só');
  assert.equal(temaLiberado('couro'), false);
  conta('part', 49);
  assert.ok(feita('part_3'));
  assert.equal(temaLiberado('couro'), false, 'feita, mas ainda não resgatada');
  resgatar('part_2');
  resgatar('part_3');
  assert.equal(temaLiberado('couro'), true);
  assert.equal(temaLiberado('feltro'), true, 'os temas antigos são livres');
  assert.equal(versoLiberado('f'), true);
});

void test('v21: o bestiário anota o rival e o cartão Novo! aparece uma vez só', () => {
  M.bst = {};
  M.vistos = {};
  runMin({
    rv: { n: 'Saci Pererê', boss: 1, pows: [], items: [] } as unknown as Run['rv'],
  } as Partial<Run>);
  encontro();
  assert.equal(M.bst['Saci Pererê'].vezes, 1);
  assert.equal(S.novo, 'chefe');
  S.novo = null;
  novo('chefe');
  assert.equal(S.novo, null);
});

void test('v22: árvores com 40 a 50 habilidades, ramos, escolhas no meio e habilidades-chave', () => {
  for (let k = 0; k < 4; k++) {
    const n = Object.values(KSK).filter((x) => x.k === k);
    assert.ok(n.length >= 40 && n.length <= 50, `rei ${k}: ${n.length}`);
    assert.ok(
      n.some((x) => x.chave && (x.lv || []).some((t) => t.includes('Custo'))),
      'chave com custo',
    );
    assert.ok(
      n.some((x) => x.ex && (x.tier || 0) < 6),
      'escolha exclusiva no meio',
    );
    assert.ok(n.filter((x) => x.act).length >= 3, 'ativas');
    const t = Object.values(TSK).filter((x) => x.c === k);
    assert.ok(t.length >= 40 && t.length <= 50, `território ${k}: ${t.length}`);
  }
  const r = Object.keys(UPS).length;
  assert.ok(r >= 40 && r <= 50, `Reino: ${r}`);
});

void test('v22: habilidade nova: Punho Fechado soma no goblin Vermelho jogado sozinho', () => {
  M.rei = 0;
  M.ks = { qc_punho: 2 };
  runMin({ round: 2 } as Partial<Run>);
  refazerArvores();
  assert.equal(evalSide([gob(7, 0)], [], ctx(30), 0, 'me').sum, 7 + 2);
  assert.equal(
    evalSide([gob(7, 0), gob(5, 1)], [], ctx(30), 0, 'me').sum,
    12,
    'acompanhado não vale',
  );
  M.ks = {};
  refazerArvores();
});

void test('v22: cada partida jogada com o rei dá 1 de maestria', () => {
  M.rei = 1;
  M.xp = { 1: 3 };
  runMin({ rv: { n: 'X', pows: [], boss: 0 } as unknown as Run['rv'] } as Partial<Run>);
  disparar('fimPartida', { lado: 'me', venceu: false });
  assert.equal(M.xp[1], 4);
});

void test('v23: 100 itens do jogador sem nome repetido; 100 Caos comuns sem nome repetido', () => {
  const its = Object.keys(ITEMS).filter((k) => !ITEMS[k].chefe);
  assert.equal(its.length, 100);
  assert.equal(new Set(its.map((k) => ITEMS[k].n)).size, its.length, 'nomes de item repetidos');
  for (const k of its.filter(
    (x) => ITEMS[x].tipo === 'equip' && !ITEMS[x].maldito && !ITEMS[x].rare,
  ))
    assert.equal(ITEMS[k].lv?.length, 3, `${k}: equipável comum tem 3 níveis`);
  assert.equal(CK.length, 100);
  assert.equal(new Set(CK.map((k) => CHAOS[k].n)).size, CK.length, 'nomes de Caos repetidos');
  for (const k of CK.filter((x) => CHAOS[x].fx))
    assert.ok(caosTemEfeito(k), `${k}: Caos com fx sem efeito em caosFx.ts`);
});

void test('v24: Bigorna esmaga o maior do rival; Balança dá o empate; Régua alarga a margem', () => {
  runMin({
    ph: 'acordado',
    items: ['bigorna', 'balanca', 'regua'],
    play: [gob(3), gob(4)],
    rvPlay: [gob(12), gob(5)],
    log: [],
    fxRodada: [],
  } as unknown as Partial<Run>);
  A.item('0');
  assert.equal(calcular('soma', { lado: 'rv', cartas: R.rvPlay }, 17), 5, 'o 12 vale 0');
  A.item('0');
  assert.equal(ajustarResultado({ win: 'tie', exact: false, txt: '' }).win, 'me');
  A.item('0');
  assert.equal(calcular('margem', { lado: 'me' }, 0), 2);
  assert.equal(calcular('margem', { lado: 'rv' }, 0), 0, 'a Régua é só sua');
});

void test('v24: Dedo-Duro troca o maior do rival; Monóculo Torto dá a vitória a quem ficou mais longe', () => {
  const a = [gob(3)],
    b = [gob(12)];
  runMin({
    ph: 'acordado',
    items: ['nariz', 'monoculo'],
    play: a,
    rvPlay: b,
    log: [],
    fxRodada: [],
    mon: { v: 20, ts: [], curse: 0 },
  } as unknown as Partial<Run>);
  R.rv.hand = [gob(1)];
  A.item('0');
  assert.deepEqual(
    R.rvPlay.map((g) => g.v),
    [1],
  );
  assert.deepEqual(
    R.rv.hand.map((g) => g.v),
    [12],
  );
  A.item('0');
  assert.equal(
    ajustarResultado({ win: 'me', exact: true, txt: '' }).win,
    'rv',
    'o rival (1) ficou mais longe de 20',
  );
});

void test('v23: Peneira mostra o topo do monte e traz a carta escolhida', () => {
  const p = [5, 9, 13, 17].map((v, i) => ({ ...gob(v), uid: 'p' + i }));
  runMin({
    ph: 'dormindo',
    items: ['peneira'],
    pile: p.slice(),
    hand: [],
    log: [],
  } as unknown as Partial<Run>);
  A.item('0');
  assert.equal(S.modal?.choices?.length, 3);
  A.itemEsc('peneira:' + p[1].uid);
  assert.deepEqual(
    R.hand.map((g) => g.v),
    [9],
  );
  assert.equal(R.pile.length, 3);
  assert.deepEqual(R.items, [], 'gastou o item');
});

void test('v23: equipáveis novos: Gibão segura o roubo, Chifre troca descartes por goblin, Sapo cala os dois', () => {
  runMin({ equip: ['gibao'], items: [] } as unknown as Partial<Run>);
  assert.equal(calcular('roubo', { lado: 'rv' }, 2), 1);
  assert.equal(calcular('roubo', { lado: 'rv' }, 1), 1, 'nível I: pelo menos 1');
  assert.equal(calcular('roubo', { lado: 'me' }, 2), 2);
  runMin({ equip: ['chifre'], items: [] } as unknown as Partial<Run>);
  assert.equal(calcular('maxJogar', { lado: 'me' }, 3), 4);
  assert.equal(calcular('desc', { lado: 'me' }, 2), 0);
  runMin({ equip: ['sapo'], items: [] } as unknown as Partial<Run>);
  assert.equal(calcular('semItens', { lado: 'me' }, 0), 1);
  assert.equal(calcular('semItens', { lado: 'rv' }, 0), 1);
});

void test('v23: Mealheiro vale a partida toda e só na partida seguinte ao uso', () => {
  runMin({ items: ['mealheiro'], coins: 0, log: [] } as unknown as Partial<Run>);
  S.scr = 'aposta';
  A.item('0');
  assert.deepEqual(R.fxProx, ['mealheiro']);
  R.fxPartida = R.fxProx!;
  R.fxProx = [];
  disparar('venceu', { lado: 'me' });
  assert.equal(R.coins, 2);
  S.scr = 'mesa';
});

void test('v23: Caos novos: Goblins Cansados, Preço Certo, Monstro Morno e Mãos Atadas', () => {
  runMin({ chaos: 'cansados', round: 3 } as unknown as Partial<Run>);
  assert.equal(calcular('soma', { lado: 'rv', cartas: [gob(4), gob(7), gob(10)] }, 21), 15);
  runMin({
    chaos: 'precocerto',
    mon: { v: 20, ts: [], curse: 0 },
    play: [gob(15), gob(6)],
    rvPlay: [gob(10), gob(7)],
  } as unknown as Partial<Run>);
  assert.equal(ajustarResultado({ win: 'me', exact: false, txt: '' }).win, 'rv');
  runMin({ chaos: 'morno', mon: { v: 38, ts: [], curse: 0 } } as unknown as Partial<Run>);
  assert.equal(baseTarget(), 33);
  runMin({ chaos: 'atadas', disc: 3 } as unknown as Partial<Run>);
  assert.equal(calcular('descRodada', { lado: 'me' }, 3), 0);
});

void test('v23.1: há conquistas que dão Magia e item; o resgate põe a Magia no Livro e libera o item', () => {
  assert.ok(CONQ.some((c) => c.rec.magia) && CONQ.some((c) => c.rec.item));
  M.st = {};
  M.cq = {};
  M.cqPend = [];
  M.gal = {};
  M.ars = [];
  conta('crav');
  conta('itens', 10);
  assert.deepEqual(pendentes().sort(), ['crav_1', 'itens_1']);
  resgatar('crav_1');
  assert.equal(M.gal.mira, 1);
  resgatar('itens_1');
  assert.ok(M.ars.includes('peneira'));
});

void test('v23.2: bônus ±N: o jogo usa +N ou −N, o que deixar mais perto do alvo', () => {
  runMin();
  // Dragão (±5) num 10: contra 6 vale 5; contra 14 vale 15
  const d = gob(10, 0, ['dragao']);
  assert.equal(evalSide([d], [], ctx(6), 0, 'me').sum, 5);
  assert.equal(evalSide([d], [], ctx(14), 0, 'me').sum, 15);
  // Magia nova de bônus fixo (Coroa do Rei ±5) passa pelo mesmo caminho
  const p = gob(12, 0, ['coroa']);
  assert.equal(evalSide([p], [], ctx(8), 0, 'me').sum, 7);
  // Força continua sendo só para cima (é a escolha da Magia, junto com Leveza)
  assert.equal(evalSide([gob(10, 0, ['forca'])], [], ctx(6), 0, 'me').sum, 12);
});

void test('v23.2: Sino de Alarme toca depois de tudo que faz o rival espiar no começo da rodada', () => {
  runMin({ items: ['sino'], log: [] } as unknown as Partial<Run>);
  R.use.peek = false;
  R.rvUse.peek = false;
  sinoDeAlarme();
  assert.deepEqual(R.items, ['sino'], 'sem espiada, o sino fica na Bolsa');
  // um poder ou item do rival marcou a espiada no começo da rodada (antes, o sino já tinha
  // sido conferido e não tocava)
  R.rvUse.peek = true;
  sinoDeAlarme();
  assert.equal(R.use.peek, true);
  assert.deepEqual(R.items, []);
});

void test('v24: a sua mão começa com as cartas do rival mais a folga, que diminui na jornada', () => {
  assert.deepEqual(
    [1, 4, 5, 10, 11, 20, 21, 30, 31, 40, 41, 50].map(folgaMao),
    [4, 4, 2, 2, 1, 1, 0, 0, -1, -1, -2, -2],
  );
});

void test('v24: Gorjeta da Dente-de-Ouro: 1 por rodada e no máximo 3 por partida', () => {
  runMin({ ph: 'acordado', coins: 20, gorj: 0, gorjP: 0, log: [] } as unknown as Partial<Run>);
  setM({ ...M, rei: 3 });
  for (let r = 0; r < 4; r++) {
    R.gorj = 0;
    A.gorjeta('1');
  }
  assert.equal(R.gorjP, 3);
  assert.equal(R.coins, 17);
});

void test('v26: o Espólio só vem depois de vencer um chefe (10%) ou um complexo (25%)', () => {
  assert.deepEqual(ESPOLIO_CHANCE, [0, 0.1, 0.25]);
  const [r0, d0] = [Math.random, Date.now];
  Date.now = () => 0;
  Math.random = seeded(11);
  const [levar, deixar] = [A.espolio.bind(A), A.espolioDeixar.bind(A)];
  const vistos: number[] = [];
  A.espolio = (v: string) => {
    vistos.push(R.rv.boss || 0);
    levar(v);
  };
  A.espolioDeixar = () => {
    vistos.push(R.rv.boss || 0);
    deixar();
  };
  try {
    for (const K of [0, 1, 2, 3]) jogar(motorNovo(), { K, CFG: 'rei', N: 2, MAXN: 50 });
  } finally {
    A.espolio = levar;
    A.espolioDeixar = deixar;
    [Math.random, Date.now] = [r0, d0];
  }
  assert.ok(
    vistos.every((b) => b >= 1),
    'rival comum não dá Espólio',
  );
});
