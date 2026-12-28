// Auditoria geral: testa um por um os itens, Caos e Magias e roda runs do robô conferindo as
// regras do jogo a cada passo (carta repetida em dois lugares, número que vira NaN, cobre
// negativo, robô travado). Conta também quantas vezes cada efeito agiu (efeitos.ts: espiao).
//
//   node ferramentas/auditoria.ts [parte] [saída.json]
//   partes: varredura | itens | equipaveis | caos | magias | tudo (padrão)
import { writeFileSync } from 'node:fs';
import { motorNovo } from './motor.ts';
import { jogar, seeded } from './robo.ts';
import { A } from '../src/game/actions.ts';
import { espiao } from '../src/game/efeitos.ts';
import { CHAOS, CK } from '../src/game/data/caos.ts';
import { ITEMS } from '../src/game/data/itens.ts';
import { MAG } from '../src/game/data/magias.ts';
import { EQUIP } from '../src/game/itensFx.ts';
import { evalBoth, target } from '../src/game/rules.ts';
import { R, S, setR, setS } from '../src/game/state.ts';
import type { Card, Flow, Run } from '../src/game/types.ts';

type Achado = { onde: string; tipo: string; msg: string; vezes: number };
const achados: Record<string, Achado> = {};
const acha = (onde: string, tipo: string, msg: string) => {
  const k = onde + '|' + tipo + '|' + msg;
  (achados[k] ||= { onde, tipo, msg, vezes: 0 }).vezes++;
};

// ---------- as regras que valem em todo passo ----------
let passos = 0;
function confere(onde: string) {
  if (++passos > 60000) throw new Error('robô travado (60 mil passos sem acabar)');
  if (!R || S.scr !== 'mesa') return;
  const zonas: [string, Card[] | undefined][] = [
    ['mão', R.hand],
    ['monte', R.pile],
    ['cemitério', R.grave],
    ['mão do rival', R.rv.hand],
    ['cemitério do rival', R.rv.grave],
    ['monte do rival', R.rv.pile],
    ['casulo', R.cocoon],
    ['mão do parceiro', R.rv.par?.hand],
  ];
  // na fase de jogar, a jogada não pode estar também na mão
  if (R.ph === 'acordado') zonas.push(['jogada', R.play], ['jogada do rival', R.rvPlay]);
  const visto = new Map<Card, string>();
  for (const [z, cs] of zonas)
    for (const g of cs || []) {
      if (!g || typeof g.v !== 'number' || !Number.isFinite(g.v))
        acha(onde, 'carta inválida', `${z}: carta sem número`);
      const ant = visto.get(g);
      if (ant) acha(onde, 'carta em dois lugares', `${ant} e ${z} (fase ${R.ph})`);
      visto.set(g, z);
    }
  if (!Number.isFinite(R.coins) || R.coins < 0) acha(onde, 'cobre', `cobres = ${R.coins}`);
  if (!Number.isFinite(R.disc)) acha(onde, 'descartes', `descartes = ${R.disc}`);
  if (R.ph === 'acordado' || R.ph === 'fim') {
    const T = target();
    if (!Number.isFinite(T)) acha(onde, 'alvo', `alvo = ${T}`);
    const e = evalBoth();
    if (!Number.isFinite(e.me.sum) || !Number.isFinite(e.rv.sum))
      acha(onde, 'soma', `somas ${e.me.sum} / ${e.rv.sum}`);
    if (e.me.dist < 0 || e.rv.dist < 0) acha(onde, 'distância', 'distância negativa');
  }
  if (R.items.some((k) => !ITEMS[k.split(':')[0]]))
    acha(onde, 'item', `item desconhecido na Bolsa: ${R.items.join(',')}`);
}

// joga com o robô, conferindo tudo; `antes` mexe no estado a cada passo
function roda(
  onde: string,
  o: { K: number; CFG: 'none' | 'tudoA'; semente: number; MAXN: number },
  antes?: () => void,
) {
  Math.random = seeded(o.semente);
  passos = 0;
  try {
    const r = jogar(motorNovo(), {
      K: o.K,
      CFG: o.CFG,
      N: 1,
      MAXN: o.MAXN,
      parar: () => {
        if (R && antes) antes();
        confere(onde);
        return false;
      },
    });
    if (!r.runs.length) acha(onde, 'robô travado', 'a run não terminou (limite de passos)');
    return r;
  } catch (e) {
    const err = e as Error;
    const lugar = (err.stack || '').split('\n').find((l) => l.includes('/src/game/')) || '';
    acha(onde, 'erro', `${err.message} ${lugar.trim()}`);
    return null;
  }
}

const out: Record<string, unknown> = {};
const parte = process.argv[2] || 'tudo';
const arquivo = process.argv[3] || '/tmp/auditoria.json';
const t0 = Date.now();
const tempo = () => `${Math.round((Date.now() - t0) / 1000)}s`;

// ---------- 1. varredura: runs inteiras com tudo liberado e com nada ----------
if (parte === 'varredura' || parte === 'tudo') {
  const res: string[] = [];
  for (const CFG of ['none', 'tudoA'] as const)
    for (let K = 0; K < 4; K++)
      for (const semente of [1, 2, 3, 4, 5, 6]) {
        const r = roda(`run ${CFG} rei ${K} s${semente}`, {
          K,
          CFG,
          semente,
          MAXN: CFG === 'tudoA' ? 30 : 40,
        });
        res.push(`${CFG} ${K} ${semente}: ${r ? r.runs.join(',') : 'erro'}`);
      }
  out.varredura = res;
  console.log('varredura', tempo());
}

// ---------- 2. itens de usar, um por um, numa mesa de verdade ----------
function fotos() {
  const f: Record<string, { R: Run; S: Flow }> = {};
  Math.random = seeded(11);
  jogar(motorNovo(), {
    K: 0,
    CFG: 'tudoA',
    N: 1,
    MAXN: 20,
    parar: () => {
      if (!R || R.n < 3) return false;
      const guarda = (k: string) => {
        if (f[k]) return;
        R.log = R.log.slice(0, 5);
        f[k] = structuredClone({ R, S });
      };
      if (S.scr === 'aposta') guarda('P');
      if (S.scr === 'mesa' && !S.modal && R.ph === 'dormindo' && R.hand.length >= 6) guarda('D');
      if (S.scr === 'mesa' && !S.modal && R.ph === 'acordado' && R.play.length >= 2) guarda('A');
      return !!(f.P && f.D && f.A);
    },
  });
  return f;
}
// a mesa inteira, menos o histórico (para saber se o item mudou alguma coisa)
const marca = () => JSON.stringify({ ...R, log: null, uses: null });

if (parte === 'itens' || parte === 'tudo') {
  const f = fotos();
  const res: Record<string, string> = {};
  for (const k of Object.keys(ITEMS)) {
    const it = ITEMS[k];
    if (it.tipo === 'equip' || it.w === 'R' || it.chefe) continue;
    const foto = f[it.w];
    if (!foto) {
      res[k] = 'sem mesa para testar';
      continue;
    }
    for (const favoravel of [false, true]) {
      setR(structuredClone(foto.R));
      setS(structuredClone(foto.S));
      S.modal = null;
      S.toast = null;
      if (favoravel) {
        // segunda tentativa, com a mesa a favor: cemitério com cartas, rival com itens, Caos na
        // mesa, monstro com maldição
        if (!R.grave.length) R.grave.push(...R.pile.splice(0, 3));
        if (!R.rv.items.length) R.rv.items = ['porrete', 'pe'];
        if (!R.chaos) R.chaos = 'gigante';
        if (!R.mon.curse) R.mon = { ...R.mon, curse: 1 };
      }
      R.items = [k];
      const m0 = marca();
      try {
        A.item('0');
        let passosModal = 0;
        const fl = () => S as Flow;
        while (fl().modal && fl().modal!.choices && passosModal++ < 3) {
          const cs = fl().modal!.choices!;
          const c = cs.find((x) => x.a !== 'close') || cs[0];
          (A as unknown as Record<string, (v?: string) => void>)[c.a](c.v);
        }
        confere(`item ${k}`);
        const gastou = !R.items.length || R.items[0] !== k;
        const mudou = marca() !== m0;
        res[k] = gastou
          ? mudou
            ? 'ok'
            : 'gastou sem efeito visível'
          : `não usou: ${fl().toast?.msg || '(sem recado)'}`;
        if (gastou && !mudou) acha(`item ${k}`, 'sem efeito', 'gastou e nada mudou na mesa');
      } catch (e) {
        res[k] = 'ERRO ' + (e as Error).message;
        acha(`item ${k}`, 'erro', (e as Error).message);
      }
      if (!res[k].startsWith('não usou')) break;
    }
  }
  out.itens = res;
  console.log('itens', tempo());
}

// ---------- 3. equipáveis e reações: forçados na run, contando quando agem ----------
if (parte === 'equipaveis' || parte === 'tudo') {
  const res: Record<string, string> = {};
  const lista = Object.keys(ITEMS).filter(
    (k) => ITEMS[k].tipo === 'equip' || (ITEMS[k].w === 'R' && !ITEMS[k].chefe),
  );
  lista.forEach((k, i) => {
    const eq = ITEMS[k].tipo === 'equip';
    const vezes: string[] = [];
    for (const nv of eq ? [1, 3] : [1]) {
      const x = eq && ITEMS[k].lv ? `${k}:${nv}` : k;
      espiao.on = true;
      espiao.agiu = {};
      let some = 0,
        tinha = false;
      roda(
        `${eq ? 'equipável' : 'reação'} ${x}`,
        { K: i % 4, CFG: 'none', semente: 7 + i, MAXN: 10 },
        () => {
          if (eq) {
            if (!R.equip.includes(x)) R.equip = [x];
          } else if (S.scr === 'mesa' && R.ph === 'dormindo') {
            // reação: sempre uma na Bolsa; cada vez que some, ela foi usada
            if (tinha && !R.items.includes(x)) some++;
            if (!R.items.includes(x)) R.items = [x];
            tinha = true;
          } else if (S.scr !== 'mesa') tinha = false;
        },
      );
      espiao.on = false;
      const n = Object.entries(espiao.agiu)
        .filter(([id]) => id.split(':')[0] === k)
        .reduce((a, [, v]) => a + v, 0);
      vezes.push(eq ? `nível ${nv}: agiu ${n}` : `agiu ${n}, gasto ~${some}`);
      if (eq && !EQUIP[k] && !n)
        acha(`equipável ${k}`, 'não medido', 'efeito no código direto (sem espião)');
      else if (!n && !some)
        acha(
          `${eq ? 'equipável' : 'reação'} ${x}`,
          'não agiu',
          'nenhuma vez numa run de 10 partidas',
        );
    }
    res[k] = vezes.join(' · ');
  });
  out.equipaveis = res;
  console.log('equipáveis', tempo());
}

// ---------- 4. Caos: cada um forçado em todas as rodadas ----------
if (parte === 'caos' || parte === 'tudo') {
  const res: Record<string, string> = {};
  const chefes = Object.keys(CHAOS).filter((k) => CHAOS[k].chefe);
  [...CK, ...chefes].forEach((k, i) => {
    espiao.on = true;
    espiao.agiu = {};
    let rodadas = 0,
      ultima = '',
      falou = 0;
    const nome = CHAOS[k].n;
    roda(`Caos ${k}`, { K: i % 4, CFG: 'none', semente: 100 + i, MAXN: 4 }, () => {
      R.forceNext = k;
      const id = `${R.n}.${R.round}`;
      if (R.chaos === k && R.ph === 'fim' && id !== ultima) {
        ultima = id;
        rodadas++;
        if (R.out && R.out.txt.includes(nome)) falou++;
        if (R.log.slice(0, 8).some((l) => l.includes(nome))) falou++;
      }
    });
    espiao.on = false;
    const n = Object.entries(espiao.agiu)
      .filter(([id]) => id.startsWith('caos:' + k + ':'))
      .reduce((a, [, v]) => a + v, 0);
    res[k] = `${rodadas} rodadas com ele · efeito agiu ${n} · citado ${falou}`;
    if (!rodadas) acha(`Caos ${k}`, 'não saiu', 'forçado e não apareceu em nenhuma rodada');
    else if (CHAOS[k].fx && !n && !falou)
      acha(`Caos ${k}`, 'não agiu', `${rodadas} rodadas e o efeito não mudou nada`);
  });
  out.caos = res;
  console.log('caos', tempo());
}

// ---------- 5. Magias: cada uma em todos os goblins do jogador ----------
if (parte === 'magias' || parte === 'tudo') {
  const res: Record<string, string> = {};
  Object.keys(MAG).forEach((k, i) => {
    espiao.on = true;
    espiao.agiu = {};
    let falou = 0,
      somaMudou = 0,
      ultima = '';
    const nome = MAG[k].n;
    roda(`Magia ${k}`, { K: i % 4, CFG: 'none', semente: 300 + i, MAXN: 4 }, () => {
      for (const g of [...(R.hand || []), ...(R.pile || [])])
        if (!(g.mg || []).includes(k)) g.mg = [k];
      const id = `${R.n}.${R.round}`;
      if (S.scr === 'mesa' && R.ph === 'acordado' && id !== ultima && R.play.length) {
        ultima = id;
        const e1 = evalBoth().me;
        const mg = R.play.map((g) => g.mg);
        R.play.forEach((g) => (g.mg = []));
        const e0 = evalBoth().me;
        R.play.forEach((g, j) => (g.mg = mg[j]));
        if (e1.sum !== e0.sum || e1.margin !== e0.margin) somaMudou++;
      }
      if (R.log.slice(0, 4).some((l) => l.includes(nome))) falou++;
    });
    espiao.on = false;
    const n = Object.entries(espiao.agiu)
      .filter(([id]) => id.startsWith('magias:'))
      .reduce((a, [, v]) => a + v, 0);
    res[k] = `soma/margem mudou ${somaMudou} · efeito agiu ${n} · citada ${falou}`;
    if (!somaMudou && !n && !falou)
      acha(`Magia ${k}`, 'não observada', 'nenhum sinal numa run de 4 partidas');
  });
  out.magias = res;
  console.log('magias', tempo());
}

out.achados = Object.values(achados).sort((a, b) => a.tipo.localeCompare(b.tipo));
writeFileSync(arquivo, JSON.stringify(out, null, 1));
console.log(`fim ${tempo()} · ${Object.keys(achados).length} achados → ${arquivo}`);
