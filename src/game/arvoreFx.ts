// O que as habilidades novas das árvores (v22) fazem: cada nó comprado com `ef` vira um efeito com
// gatilho (efeitos.ts). Vale a árvore do rei atual, a do território dele e o Reino. As árvores não
// mudam no meio da run, então a lista de efeitos é montada uma vez por run.
import { CHAOS } from './data/caos.ts';
import { COR } from './data/base.ts';
import { KSK, TSK, UPS } from './data/arvores.ts';
import { nv } from './data/arvoreTpl.ts';
import type { Ef } from './data/arvoreTpl.ts';
import { KINGS } from './data/reis.ts';
import { mkCard, rollItem } from './cards.ts';
import type { Contexto, Efeito } from './efeitos.ts';
import { registrarFonte } from './efeitos.ts';
import { take } from './match.ts';
import { ks, tl } from './meta.ts';
import { darItem } from './run.ts';
import { rnd, uid } from './rng.ts';
import { M, R } from './state.ts';
import type { Card, SkillNode } from './types.ts';

const log = (t: string) => R.log.unshift(t);

// nível de um nó para o rei atual (0 se não comprado ou de outra árvore)
const nivel = (id: string) => (UPS[id] ? M.up[id] || 0 : KSK[id] ? ks(id) : TSK[id] ? tl(id) : 0);
const no = (id: string): SkillNode => UPS[id] || KSK[id] || TSK[id];
const todos = () => [...Object.keys(KSK), ...Object.keys(TSK), ...Object.keys(UPS)];

// os nós comprados com efeito novo (e o nível de cada um)
export function nosAtivos(): [string, number][] {
  if (!M || M.rei == null) return [];
  return todos()
    .filter((id) => no(id).ef)
    .map((id) => [id, nivel(id)] as [string, number])
    .filter(([, l]) => l > 0);
}
// maior valor de um modelo entre os nós comprados (para quem lê fora da mesa: começo da run...)
export function efValor(tpl: string, arg = 0): number {
  let m = 0;
  for (const [id, l] of nosAtivos())
    for (const e of no(id).ef as Ef[])
      if (e[0] === tpl) m = Math.max(m, nv(e[1 + arg], l - 1) || 1);
  return m;
}

// condições dos modelos
function cond(c: string, x: Contexto, g?: Card): boolean {
  const cs = x.cartas || [];
  switch (c) {
    case '':
      return true;
    case 'perdeu':
      return !!R.lostPrev;
    case 'r1':
      return R.round === 1;
    case 'caos':
      return !!R.chaos;
    case 'chefe':
      return !!R.rv.boss;
    case 'atras':
      return R.hand.length < R.rv.hand.length;
    case 'frente':
      return R.hand.length > R.rv.hand.length;
    case 'sozinho':
      return cs.length === 1;
    case 'tres':
      return cs.length >= 3;
    case 'dupla':
      return !!R.rv.par;
    case 'corMon':
      return !!g && R.mon.ts.includes(g.c);
    case 'par':
      return R.round % 2 === 0;
  }
  return false;
}

// ativas (botão na mesa, com o monstro dormindo)
export const ATIVAS: Record<string, (nome: string) => boolean> = {
  espiar: () => {
    if (R.chaos === 'nevoa' || R.use.peek) return false;
    R.use.peek = true;
    return true;
  },
  rvMax2: () => {
    R.fxRodada.push('ar_rvmax2');
    return true;
  },
  anulaCaos: (nome) => {
    if (!R.chaos) return false;
    log(`${nome}: o Caos ${CHAOS[R.chaos].n} foi cancelado.`);
    R.chaos = null;
    R.chaos2 = null;
    return true;
  },
  compra: () => {
    const n = Math.min(2, R.pile.length);
    if (!n) return false;
    R.hand.push(...R.pile.splice(0, n));
    return true;
  },
  recupera: () => {
    if (!R.grave.length) return false;
    R.hand.push(R.grave.splice(rnd(R.grave.length), 1)[0]);
    return true;
  },
  silencio: () => {
    R.fxRodada.push('ar_silencio');
    return true;
  },
  atordoa: () => {
    R.stun = true;
    return true;
  },
  corRei: () => {
    R.fxRodada.push('ar_correi');
    return true;
  },
  // v24
  trocaMonstro: (nome) => {
    if (!R.mons.length) return false;
    const antes = R.mon.v;
    R.mons.unshift(R.mon);
    R.mon = R.mons.pop()!;
    if (R.chaos !== 'nevoa') R.use.peek = true;
    log(`${nome}: o monstro ${R.use.peek ? antes + ' ' : ''}foi para o fundo do monte.`);
    return true;
  },
  quebraFeitico: () => {
    R.fxRodada.push('ar_quebra');
    return true;
  },
  passoMarcado: () => {
    R.fxRodada.push('ar_mesmo');
    return true;
  },
};

function efeitoDo(id: string, l: number): Efeito {
  const n = no(id);
  const L = l - 1;
  const e: Efeito = { id: 'arv:' + id, nome: n.n, dono: 'me', calc: {}, quando: {} };
  const calc = e.calc!;
  const qd = e.quando!;
  const usos = (k: string) => (R.uses['arv:' + id + k] = (R.uses['arv:' + id + k] || 0) + 1);
  const usados = (k: string) => R.uses['arv:' + id + k] || 0;
  const somar = (k: keyof NonNullable<Efeito['calc']>, f: (x: Contexto, b: number) => number) => {
    const ant = calc[k];
    calc[k] = ant ? (x, b) => f(x, ant(x, b)) : f;
  };
  const em = (
    k: keyof NonNullable<Efeito['quando']>,
    f: NonNullable<Efeito['quando']>['venceu'],
  ) => {
    const ant = qd[k];
    qd[k] = ant
      ? (x) => {
          ant(x);
          f!(x);
        }
      : f;
  };
  for (const ef of n.ef as Ef[]) {
    const [t, ...a] = ef;
    const v = (i: number) => nv(a[i], L);
    const s = (i: number) => String(a[i] ?? '');
    switch (t) {
      // v23.2: bônus de soma das árvores são ±N (o jogo escolhe o sinal melhor)
      case 'somaCor':
        somar('flex', (x, b) =>
          x.lado === 'me'
            ? b + v(1) * (x.cartas || []).filter((g) => g.c === v(0) && cond(s(2), x, g)).length
            : b,
        );
        break;
      case 'somaTodos':
        somar('flex', (x, b) =>
          x.lado === 'me' && (x.cartas || []).length && cond(s(1), x) ? b + v(0) : b,
        );
        break;
      case 'margem':
        somar('margem', (x, b) => (x.lado === 'me' && cond(s(1), x) ? Math.max(b, v(0)) : b));
        break;
      case 'cobre': {
        const ev = s(0);
        const dar = (txt: string) => {
          R.coins += v(1);
          log(`${n.n}: +${v(1)} cobre(s)${txt}.`);
        };
        if (ev === 'rodada' || ev === 'caos')
          em('venceu', (x) => {
            if (x.lado === 'me' && (ev === 'rodada' || R.chaos)) dar('');
          });
        if (ev === 'crava') em('cravou', (x) => void (x.lado === 'me' && dar('')));
        if (ev === 'perde') em('perdeu', (x) => void (x.lado === 'me' && dar('')));
        if (ev === 'partida' || ev === 'chefe')
          em('fimPartida', (x) => {
            if (x.venceu && (ev === 'partida' || R.rv.boss)) dar('');
          });
        break;
      }
      case 'ouroRun':
        somar('ouroFim', (_x, b) => b + v(0) * R.wins);
        break;
      case 'elim':
        somar('elim', (x, b) => (x.lado === 'me' && cond(s(1), x) ? b + v(0) : b));
        break;
      case 'roubo':
        somar('roubo', (x, b) => (x.lado === 'me' && cond(s(1), x) ? b + v(0) : b));
        break;
      case 'rvItens':
        em('inicioPartida', () => {
          const k = Math.min(v(0), R.rv.items.length);
          if (k) {
            R.rv.items.splice(0, k);
            log(`${n.n}: o rival começou com ${k} item(ns) a menos.`);
          }
        });
        break;
      case 'compra':
        em('inicioRodada', () => {
          if (R.round > 1 && R.round % v(0) === 0 && R.pile.length) {
            R.hand.push(R.pile.shift()!);
            log(`${n.n}: você comprou 1 carta.`);
          }
        });
        break;
      case 'recupera':
        em(s(1) === 'perdeu' ? 'perdeu' : 'venceu', (x) => {
          if (x.lado !== 'me' || !R.grave.length || usados('rec') >= v(0)) return;
          usos('rec');
          const g = R.grave.splice(rnd(R.grave.length), 1)[0];
          R.hand.push(g);
          log(`${n.n}: o seu ${g.v} ${COR[g.c]} voltou do cemitério.`);
        });
        break;
      case 'caosCancela':
        em('inicioRodada', () => {
          if (!R.chaos || !CHAOS[R.chaos] || CHAOS[R.chaos].tier < 3 || usados('caos') >= v(0))
            return;
          usos('caos');
          log(`${n.n}: o Caos ${CHAOS[R.chaos].n} foi cancelado.`);
          R.chaos = null;
        });
        break;
      case 'barraca':
        somar('precoBruxa', (_x, b) => Math.max(1, b - v(0)));
        break;
      case 'loja':
        somar('precoLoja', (_x, b) => Math.max(1, b - v(0)));
        break;
      case 'bestMargem':
        somar('margem', (x, b) =>
          x.lado === 'me' && M.bst && M.bst[R.rv.n] && M.bst[R.rv.n].vezes > 1
            ? Math.max(b, v(0))
            : b,
        );
        break;
      case 'bestChefe':
        somar('flex', (x, b) =>
          x.lado === 'me' &&
          (x.cartas || []).length &&
          R.rv.boss &&
          M.bst &&
          M.bst[R.rv.n] &&
          M.bst[R.rv.n].vit > 0
            ? b + v(0)
            : b,
        );
        break;
      case 'duplaMenos':
        em('inicioPartida', () => {
          const p = R.rv.par;
          if (!p) return;
          const k = Math.min(v(0), Math.max(0, p.hand.length - 2));
          p.grave.push(...p.hand.splice(0, k));
          if (k) log(`${n.n}: ${p.n} começou com ${k} carta(s) a menos.`);
        });
        break;
      case 'espiaChance':
        em('inicioRodada', () => {
          if (R.use.peek || R.chaos === 'nevoa' || Math.random() * 100 >= v(0)) return;
          R.use.peek = true;
          log(`${n.n}: você viu o monstro.`);
        });
        break;
      case 'rvMaxAtras':
        somar('rvMaxJogar', (_x, b) => (R.hand.length < R.rv.hand.length ? Math.min(b, 2) : b));
        break;
      case 'itemVitoria':
        em('fimPartida', (x) => {
          if (!x.venceu || Math.random() * 100 >= v(0)) return;
          const k = rollItem(0.1, true);
          if (darItem(k) !== 'cheia') log(`${n.n}: você ganhou um item.`);
        });
        break;
      case 'magiaCresce':
        somar('cresce', (_x, b) => (b > 0 ? b + v(0) : b));
        break;
      case 'semDescarte':
        somar('descRodada', (_x, b) => Math.min(b, R.discUsed || 0));
        break;
      case 'maoMenos':
        somar('mao', (x, b) => (x.lado === 'me' ? b - v(0) : b));
        break;
      case 'rvMais':
        em('inicioPartida', () => {
          for (let i = 0; i < v(0); i++) {
            const g = mkCard(R.rv.lo + rnd(R.rv.hi - R.rv.lo + 1), rnd(4), 0);
            g.uid = uid();
            g.mg = [];
            R.rv.hand.push(g);
          }
        });
        break;
      case 'semItensRev':
        somar('semItens', (x, b) => (x.lado === 'me' && R.ph === 'acordado' ? 1 : b));
        break;
      case 'cobreMenos':
        em('fimPartida', (x) => {
          if (x.venceu) R.coins = Math.max(0, R.coins - v(0));
        });
        break;
      case 'perdeMais':
        em('perdeu', (x) => {
          if (x.lado !== 'me' || R.hand.length < 2) return;
          R.grave.push(...take('me', v(0), 'elim'));
        });
        break;
    }
  }
  return e;
}

// efeitos das ativas que valem pela rodada (R.fxRodada com prefixo ar_)
const RODADA: Efeito = {
  id: 'arv:rodada',
  nome: 'Habilidade',
  dono: 'me',
  calc: {
    rvMaxJogar: (_x, b) => {
      const f = R.fxRodada || [];
      if (f.includes('ar_rvmax2')) b = Math.min(b, 2);
      if (f.includes('ar_mesmo') && R.play.length) b = Math.min(b, R.play.length);
      return b;
    },
    rvMinJogar: (_x, b) =>
      (R.fxRodada || []).includes('ar_mesmo') ? Math.max(b, R.play.length) : b,
    semItens: (x, b) => (x.lado === 'rv' && (R.fxRodada || []).includes('ar_silencio') ? 1 : b),
    flex: (x, b) =>
      x.lado === 'me' && M.rei != null && (R.fxRodada || []).includes('ar_correi')
        ? b + 2 * (x.cartas || []).filter((g) => g.c === KINGS[M.rei!].cor).length
        : b,
  },
};

// junta os efeitos de todos os nós num só (o cálculo da soma roda milhares de vezes por rodada:
// uma função por cálculo, em vez de passar por cada nó)
function juntar(l: Efeito[]): Efeito {
  const calc: NonNullable<Efeito['calc']> = {};
  const quando: NonNullable<Efeito['quando']> = {};
  for (const e of l) {
    for (const [k, f] of Object.entries(e.calc || {}) as [
      keyof typeof calc,
      NonNullable<(typeof calc)[keyof typeof calc]>,
    ][]) {
      const ant = calc[k];
      calc[k] = ant ? (x, b) => f(x, ant(x, b)) : f;
    }
    for (const [k, f] of Object.entries(e.quando || {}) as [
      keyof typeof quando,
      NonNullable<(typeof quando)[keyof typeof quando]>,
    ][]) {
      const ant = quando[k];
      quando[k] = ant
        ? (x) => {
            ant(x);
            f(x);
          }
        : f;
    }
  }
  return { id: 'arvores', nome: 'Habilidades', dono: 'me', calc, quando };
}

let dono: unknown = null;
let cache: Efeito[] = [];
registrarFonte(() => {
  if (!R || !M) return [];
  const chave = R as unknown;
  if (chave !== dono) {
    dono = chave;
    cache = [juntar(nosAtivos().map(([id, l]) => efeitoDo(id, l))), RODADA];
  }
  return cache;
});
// a lista é refeita no começo de cada partida (e quando o teste troca as árvores)
export const refazerArvores = () => {
  dono = null;
};
