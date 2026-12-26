// O que os poderes dos rivais novos (v18) fazem, como efeitos com gatilho (efeitos.ts).
// Cada poder em R.rv.pows com uma entrada em PODER vira um Efeito enquanto o rival estiver na mesa.
// Itens que o rival usou nesta rodada e agem depois (Apito, Cipó, Espantalho...) ficam em
// R.fxRodada com o prefixo 'rv_'.
import { COR, CN } from './data/base.ts';
import { IT } from './data/itens.ts';
import { traits } from './cards.ts';
import type { Efeito } from './efeitos.ts';
import { registrarFonte } from './efeitos.ts';
import { take } from './match.ts';
import { pw } from './rules.ts';
import { rnd } from './rng.ts';
import { R } from './state.ts';
import type { Card } from './types.ts';

const log = (t: string) => R.log.unshift(t);
const soma = (cs: Card[] | undefined, f: (g: Card) => number) =>
  (cs || []).reduce((a, g) => a + f(g), 0);
const nevoa = () => R.chaos === 'nevoa';

// um goblin que você jogou (e já foi para o seu cemitério) passa para a mão do rival
function puxaJogado(nome: string) {
  const g = R.play.find((x) => R.grave.includes(x));
  if (!g) return;
  R.grave.splice(R.grave.indexOf(g), 1);
  R.rv.hand.push(g);
  log(`${nome}: o seu ${g.v} ${COR[g.c]} passou para a mão de ${R.rv.n}.`);
}
// queima n cartas aleatórias da sua mão (vão para o seu cemitério)
function queima(n: number, nome: string) {
  let c = 0;
  for (; c < n && R.hand.length > 1; c++) R.grave.push(R.hand.splice(rnd(R.hand.length), 1)[0]);
  if (c) log(`${nome}: ${c} carta(s) da sua mão queimaram.`);
}
const lobo = () => pw('luacheia') || R.round % 3 === 0;

type Poder = Omit<Efeito, 'id' | 'dono'>;
const PODER: Record<string, () => Poder> = {
  // ----- rivais comuns -----
  galos: () => ({
    nome: 'Esporão',
    resultado: (r) =>
      r.win === 'tie'
        ? { win: 'rv', exact: false, txt: r.txt + 'Esporão: o empate foi dos Galos. ' }
        : r,
  }),
  sapos: () => ({
    nome: 'Língua',
    quando: { venceu: (c) => void (c.lado === 'rv' && !c.exato && puxaJogado('Língua')) },
  }),
  bufoes: () => ({
    nome: 'Pegadinha',
    quando: {
      revelou: () => {
        if (R.round % 2 !== 0 || !R.play.length || !R.hand.length) return;
        const i = rnd(R.play.length),
          j = rnd(R.hand.length);
        const a = R.play[i],
          b = R.hand[j];
        R.play[i] = b;
        R.hand[j] = a;
        log(`Pegadinha: os Bufões trocaram o seu ${a.v} jogado por um ${b.v} da sua mão.`);
      },
    },
  }),
  mendigos: () => ({
    nome: 'Esmola',
    quando: {
      perdeu: (c) => {
        if (c.lado !== 'rv' || R.coins <= 0) return;
        R.coins--;
        log('Esmola: você deu 1 cobre aos Mendigos.');
      },
    },
  }),
  contrabando: () => ({
    nome: 'Olho na Bolsa',
    quando: {
      inicioPartida: () => {
        if (!R.items.length || R.rv.items.includes('nao')) return;
        R.rv.items.push('nao');
        log('Olho na Bolsa: os Contrabandistas viram os seus itens e guardaram uma Rasteira.');
      },
    },
  }),
  cacadores: () => ({
    nome: 'Recompensa',
    quando: {
      inicioRodada: () => {
        if (R.round % 3 === 0 && !nevoa()) R.rvUse.peek = true;
      },
      cravou: (c) => {
        if (c.lado !== 'rv' || R.coins <= 0) return;
        const n = Math.min(3, R.coins);
        R.coins -= n;
        log(`Recompensa: os Caçadores levaram ${n} cobre(s).`);
      },
    },
  }),
  drago: () => ({
    nome: 'Bafo Quente',
    calc: {
      soma: (c, b) => (c.lado === 'rv' ? b + 2 * soma(c.cartas, (g) => (g.c === 0 ? 1 : 0)) : b),
    },
  }),
  visagem: () => ({
    nome: 'Assombração',
    calc: { margem: (c, b) => (c.lado === 'me' ? 0 : b) },
  }),
  // ----- chefes -----
  saci: () => ({
    nome: 'Redemoinho',
    quando: {
      inicioRodada: () => {
        if (!R.hand.length || !R.pile.length) return;
        const i = rnd(R.hand.length),
          j = rnd(R.pile.length);
        const a = R.hand[i];
        R.hand[i] = R.pile[j];
        R.pile[j] = a;
        log(`Redemoinho: o seu ${a.v} ${COR[a.c]} foi para o monte e veio outro no lugar.`);
      },
    },
  }),
  gorro: () => ({
    nome: 'Gorro Vermelho',
    quando: {
      venceu: (c) => {
        if (c.lado !== 'rv' || !R.items.length) return;
        const x = R.items.splice(rnd(R.items.length), 1)[0];
        log(`Gorro Vermelho: o Saci levou ${IT(x).n}.`);
      },
    },
  }),
  curupira: () => ({
    nome: 'Pés Virados',
    calc: {
      soma: (c, b) => {
        if (c.lado !== 'me' || !c.cartas || !c.cartas.length) return b;
        const g = c.cartas.reduce((a, x) => (x.v > a.v ? x : a));
        return b + (21 - g.v) - g.v;
      },
    },
  }),
  assobio: () => ({ nome: 'Assobio da Mata', calc: { maxJogar: (_c, b) => Math.min(b, 2) } }),
  mula: () => ({
    nome: 'Labareda',
    quando: { venceu: (c) => void (c.lado === 'rv' && queima(1, 'Labareda')) },
  }),
  boto: () => ({
    nome: 'Sedução',
    quando: { venceu: (c) => void (c.lado === 'rv' && puxaJogado('Sedução')) },
  }),
  luaazul: () => ({
    nome: 'Lua Cheia',
    calc: { margem: (c, b) => (c.lado === 'rv' && R.mon.ts.includes(2) ? Math.max(b, 2) : b) },
  }),
  iara: () => ({ nome: 'Canto', calc: { minJogar: (_c, b) => Math.max(b, 2) } }),
  afogar: () => ({
    nome: 'Afogar',
    quando: {
      perdeu: (c) => {
        if (c.lado !== 'me' || !R.hand.length) return;
        const el = take('me', 1, 'elim');
        R.grave.push(...el);
        if (el.length) log(`${R.rv.n}: você perdeu 1 carta a mais.`);
      },
    },
  }),
  pisadeira: () => ({ nome: 'Peso no Peito', calc: { mao: (_c, b) => b - 2 } }),
  sono: () => ({
    nome: 'Sono Pesado',
    calc: { semItens: (_c, b) => (R.round % 2 === 1 ? 1 : b) },
  }),
  corposeco: () => ({
    nome: 'Secura',
    calc: {
      soma: (c, b) => (c.lado === 'me' ? b - 2 * soma(c.cartas, (g) => (g.c === 1 ? 1 : 0)) : b),
    },
  }),
  raizmorta: () => ({
    nome: 'Raiz Morta',
    quando: {
      inicioRodada: () => {
        if (R.round % 2 !== 0 || !R.grave.length) return;
        const g = R.grave.splice(rnd(R.grave.length), 1)[0];
        R.rv.hand.push(g);
        log(`Raiz Morta: o seu ${g.v} ${COR[g.c]} saiu do cemitério para a mão de ${R.rv.n}.`);
      },
    },
  }),
  mapinguari: () => ({
    nome: 'Fedor',
    calc: {
      soma: (c, b) => {
        const fed = (g: Card) => (traits(g) & CN ? 1 : 0);
        if (c.lado === 'me') return b - soma(c.cartas, (g) => fed(g) * g.v);
        return b + 2 * soma(c.cartas, fed);
      },
    },
  }),
  cabra: () => ({
    nome: 'Faro',
    quando: {
      inicioRodada: () => {
        if (R.round % 2 === 0 && !nevoa()) R.rvUse.peek = true;
      },
    },
    calc: { roubo: (c, b) => (c.lado === 'rv' ? b + 1 : b) },
  }),
  engolir: () => ({ nome: 'Engolir', calc: { roubo: (c, b) => (c.lado === 'rv' ? b + 2 : b) } }),
  // ----- chefes complexos -----
  boitata: () => ({
    nome: 'Olhos de Fogo',
    quando: {
      inicioRodada: () => {
        if (R.round % 3 === 0 && !nevoa()) R.rvUse.peek = true;
      },
      cravou: (c) => void (c.lado === 'rv' && queima(2, 'Olhos de Fogo')),
    },
  }),
  fogoverm: () => ({
    nome: 'Cobra de Fogo',
    calc: {
      soma: (c, b) => (c.lado === 'me' ? b - soma(c.cartas, (g) => (g.c === 0 ? g.v : 0)) : b),
    },
  }),
  caldeirao: () => ({
    nome: 'Caldeirão',
    quando: {
      inicioRodada: () => {
        if (R.round % 2 !== 0 || R.hand.length < 3) return;
        const g = R.hand.splice(rnd(R.hand.length), 1)[0];
        R.grave.push(g);
        log(`Caldeirão: o seu ${g.v} ${COR[g.c]} foi para o caldeirão.`);
      },
    },
  }),
  lobisomem: () => ({
    nome: 'Lua',
    quando: {
      inicioRodada: () => {
        if (lobo()) log(`${R.rv.n} virou lobo nesta rodada: joga até 4 goblins e elimina 2.`);
      },
    },
    calc: {
      rvMaxJogar: (_c, b) => (lobo() ? Math.max(b, 4) : b),
      elim: (c, b) => (c.lado === 'rv' && lobo() ? b + 1 : b),
    },
  }),
  sangue: () => ({
    nome: 'Sangue',
    quando: {
      venceu: (c) => {
        if (c.lado !== 'rv' || !R.rv.grave.length) return;
        R.rv.hand.push(R.rv.grave.splice(rnd(R.rv.grave.length), 1)[0]);
        log(`Sangue: ${R.rv.n} recuperou 1 carta do cemitério.`);
      },
    },
  }),
  matinta: () => ({
    nome: 'Assobio',
    quando: {
      inicioRodada: () => {
        if (R.coins > 0) {
          R.coins--;
          log('Assobio: você deu 1 cobre de fumo para a Matinta.');
        } else if (!nevoa()) {
          R.rvUse.peek = true;
          log('Assobio: sem fumo, a Matinta espiou o monstro.');
        }
      },
    },
  }),
  cuia: () => ({
    nome: 'Correnteza',
    quando: {
      inicioRodada: () => {
        if (R.hand.length < 2 || R.rv.hand.length < 2) return;
        const i = rnd(R.hand.length),
          j = rnd(R.rv.hand.length);
        const a = R.hand[i];
        R.hand[i] = R.rv.hand[j];
        R.rv.hand[j] = a;
        log(`Correnteza: o seu ${a.v} ${COR[a.c]} trocou com um ${R.hand[i].v} dele.`);
      },
    },
  }),
  semcrava: () => ({
    nome: 'Cheia',
    resultado: (r) =>
      r.exact
        ? { ...r, exact: false, txt: r.txt + 'Cheia: ninguém crava, vale como aproximação. ' }
        : r,
  }),
  fulozinha: () => ({
    nome: 'Tranças',
    calc: { minJogar: (_c, b) => Math.max(b, 2), maxJogar: (_c, b) => Math.min(b, 2) },
  }),
};

// itens que o rival usou nesta rodada e agem até ela acabar
const RODADA: Record<string, () => Poder> = {
  rv_apito: () => ({ nome: 'Apito', calc: { maxJogar: (_c, b) => Math.max(1, b - 1) } }),
  rv_cipo: () => ({ nome: 'Cipó Trançado', calc: { maxJogar: (_c, b) => Math.min(b, 2) } }),
  rv_espantalho: () => ({
    nome: 'Espantalho',
    resultado: (r) =>
      r.win === 'me' && r.exact
        ? { ...r, exact: false, txt: r.txt + 'Espantalho do rival: você acertou, mas não cravou. ' }
        : r,
  }),
  rv_semitens: () => ({ nome: 'Travesseiro de Pedra', calc: { semItens: () => 1 } }),
};

// os efeitos mudam pouco (só quando o rival troca de fase ou usa item): guarda a última lista
let chave = '';
let cache: Efeito[] = [];
registrarFonte(() => {
  if (!R || !R.rv) return [];
  const fx = R.fxRodada || [];
  const k = R.rv.pows.join(',') + '|' + fx.join(',') + '|' + (R.silenced ? 1 : 0);
  if (k === chave) return cache;
  chave = k;
  const out: Efeito[] = [];
  // a Mordaça tira os poderes do rival (os itens que ele usou continuam valendo)
  if (!R.silenced)
    for (const p of R.rv.pows) {
      const f = PODER[p];
      if (f) out.push({ id: 'rv:' + p, dono: 'rv', ...f() });
    }
  for (const id of fx) {
    const f = RODADA[id];
    if (f) out.push({ id, dono: 'rv', ...f() });
  }
  cache = out;
  return out;
});
