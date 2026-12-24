// Robô que joga runs inteiras sozinho. Ele só fala com o jogo por um "adaptador", então o mesmo
// robô joga o motor novo (src/game) e a versão 13, de um arquivo só (lida do histórico do git, num
// jsdom). Com o mesmo sorteio fixo, os dois têm que jogar exatamente as mesmas partidas: é
// a paridade (npm run paridade). Também serve de simulador de balanço (sim.ts).
import type { Card, Flow, Meta, Run, SkillNode } from '../src/game/types.ts';

export interface Escolha {
  a: string;
  v: string;
}
// o que o robô precisa enxergar e fazer no jogo
export interface Adaptador {
  A: Record<string, (v?: string) => void>;
  R: () => Run | null;
  S: () => Flow;
  M: () => Meta;
  evalBoth: () => { me: { dist: number }; rv: { dist: number } };
  maxPlay: () => number;
  bolsaCap: () => number;
  deckLimit: () => number;
  gorjMax: () => number;
  gorjCost: () => number;
  gorjVal: () => number;
  ib: (k: string) => string;
  ilv: (k: string) => number;
  itemW: (k: string) => string;
  mkCard: (v: number, c: number, r: number) => Card;
  KINGS: { cor: number }[];
  KSK: Record<string, SkillNode>;
  TSK: Record<string, SkillNode>;
  UPS: Record<string, SkillNode>;
  CMK: string[];
  comboOk: (k: string, d: Card[]) => boolean;
  // escolhas da janela aberta (sem as de fechar)
  escolhas: () => Escolha[];
  clicar: (e: Escolha) => void;
  comprar?: (ouro: number) => void;
}

export interface Resultado {
  runs: number[]; // vitórias em cada run
  trace: string[]; // o texto de cada rodada e o fim de cada run, em ordem
}

export interface Opcoes {
  K: number; // rei
  CFG: 'none' | 'rei' | 'terr' | 'tudoA' | 'tudoB';
  N: number; // runs
  MAXN?: number; // para a run quando chega nesta partida
  parar?: () => boolean; // para no meio (cenas do sandbox): o estado fica como está
}

const rnd = (n: number) => Math.floor(Math.random() * n);
const PREF = [
  'porrete',
  'ajuste',
  'pe',
  'luneta',
  'escudo',
  'amuleto',
  'grito',
  'selo',
  'monoculo',
  'pomada',
  'chapeu',
  'nariz',
  'machucado',
  'pocao',
  'tambor',
  'pancada',
  'mordaca',
  'saco',
  'reforco',
  'sacomoedas',
];

export function jogar(G: Adaptador, o: Opcoes): Resultado {
  const { A, K, CFG } = { A: G.A, K: o.K, CFG: o.CFG };
  const runs: number[] = [];
  const trace: string[] = [];
  const kitPick = (a: string[]) =>
    a.slice().sort((x, y) => {
      const px = PREF.indexOf(G.ib(x)),
        py = PREF.indexOf(G.ib(y));
      return (px < 0 ? 99 : px) - (py < 0 ? 99 : py) || G.ilv(y) - G.ilv(x);
    });
  const setCfg = () => {
    const M = G.M();
    M.ks = {};
    for (const k in M.up) M.up[k] = 0;
    M.rei = K;
    if (!M.reis.includes(K)) M.reis.push(K);
    const color = G.KINGS[K].cor,
      cap = CFG === 'tudoB' ? 1 : 0;
    const kIds = Object.keys(G.KSK).filter((x) => G.KSK[x].k === K),
      tIds = Object.keys(G.TSK).filter((x) => G.TSK[x].c === color);
    // compra a árvore toda; nos finais (escolha 1 de 2) fica com o primeiro (tudoB: o segundo)
    const encher = (ids: string[], nos: Record<string, SkillNode>) => {
      const fins: Record<string, string[]> = {};
      ids.forEach((x) => {
        const n = nos[x];
        if (n.ex) (fins[n.ex] = fins[n.ex] || []).push(x);
        else M.ks[x] = n.max || (n.lv ? n.lv.length : 1);
      });
      Object.values(fins).forEach((f) => (M.ks[f[Math.min(cap, f.length - 1)]] = 1));
    };
    if (['rei', 'tudoA', 'tudoB'].includes(CFG)) encher(kIds, G.KSK);
    if (['tudoA', 'tudoB'].includes(CFG)) {
      M.ars = [
        'porrete',
        'porrete:2',
        'pe:2',
        'ajuste:2',
        'ajuste',
        'grito',
        'escudo',
        'amuleto',
        'luneta',
        'selo',
        'monoculo',
        'pomada',
      ];
      const d = M.deck.map((id) => M.cards.find((g) => g.id === id)!);
      M.cmb = {};
      M.cmbEq = [];
      if (!process.env.SEMCMB)
        G.CMK.filter((k) => G.comboOk(k, d))
          .slice(0, 2 + (M.up.mesa || 0))
          .forEach((k) => {
            M.cmb[k] = 1;
            M.cmbEq.push(k);
          });
    }
    M.kit = process.env.SEMKIT ? [] : kitPick(M.ars || []);
    if (process.env.OURO && G.comprar) G.comprar(+process.env.OURO);
    if (['terr', 'tudoA', 'tudoB'].includes(CFG)) {
      encher(tIds, G.TSK);
    }
    if (['tudoA', 'tudoB'].includes(CFG)) {
      if (!process.env.SEMUPS) for (const k in G.UPS) if (!G.UPS[k].ex) M.up[k] = G.UPS[k].max!;
      M.up[cap ? 'guerr' : 'merc'] = 1;
      while (M.deck.length < G.deckLimit()) {
        const g = G.mkCard(
          1 + Math.floor(Math.random() * 20),
          Math.floor(Math.random() * 4),
          Math.floor(Math.random() * 3),
        );
        M.cards.push(g);
        M.deck.push(g.id);
      }
    }
  };
  const usarItem = (i: number, best?: boolean) => {
    const R = G.R()!;
    A.item(String(i));
    if (G.S().modal) {
      const btns = G.escolhas();
      if (!btns.length) {
        A.close();
        return;
      }
      let pk = btns[rnd(btns.length)];
      if (best && btns[0].a === 'ajuste') {
        let bd = 1e9;
        for (const x of btns) {
          const d = +x.v;
          R.use.delta += d;
          const e = G.evalBoth();
          R.use.delta -= d;
          if (e.me.dist < bd) {
            bd = e.me.dist;
            pk = x;
          }
        }
      }
      if (best && btns[0].a === 'grito') {
        let bd = 1e9;
        for (const x of btns) {
          const d = +x.v;
          R.use.grito += d;
          const e = G.evalBoth();
          R.use.grito -= d;
          const sc = e.me.dist - e.rv.dist;
          if (sc < bd) {
            bd = sc;
            pk = x;
          }
        }
      }
      G.clicar(pk);
      if (G.S().modal) A.close();
    }
  };

  A.king(String(K));
  A.newGame();
  for (let i = 0; i < 4; i++) {
    A.openStarter();
    A.nextStarter();
  }
  for (let run = 0; run < o.N; run++) {
    A.newGame();
    for (let i = 0; i < 4; i++) {
      A.openStarter();
      A.nextStarter();
    }
    const M0 = G.M();
    M0.gal = {};
    M0.equip = {};
    setCfg();
    A.prep();
    A.close();
    A.start();
    const seen = new Set<number>();
    let seenRef: unknown = null,
      guard = 0;
    while (G.R() && guard++ < 80000) {
      if (o.parar && o.parar()) return { runs, trace };
      const S = G.S(),
        R = G.R()!;
      if (R.n > (o.MAXN || 60) && S.scr === 'aposta') {
        runs.push(R.wins);
        trace.push(`teto ${R.n} ${R.wins}`);
        A.quitYes();
        if (G.S().scr === 'fim') {
          if (R.pendingNew) R.pendingNew = [];
          A.home();
        }
        break;
      }
      if (S.modal) {
        const p = S.pending;
        if (p && p.kind === 'g') {
          const c = R.deck.find((x) => !x.out && !x.tmp && x.r === 0);
          if (c) A.swapOut(c.uid);
          else A.swapNo();
        } else if (p && p.kind === 'm') {
          const c = R.deck.find((x) => !x.out && x.r > 0);
          if (c) {
            A.equipRun(c.uid);
            if (G.S().modal && G.S().pending) A.replaceRun(c.uid + ':0');
          } else A.equipKeep();
        } else A.close();
        continue;
      }
      if (S.scr === 'aposta') {
        for (let i = R.items.length - 1; i >= 0; i--) if (G.itemW(R.items[i]) === 'P') usarItem(i);
        if (R.coins > R.maxBet * 2) A.betAmt(String(Math.ceil(R.maxBet / 2)));
        A.fight();
        continue;
      }
      if (S.scr === 'mesa') {
        if (R.ph === 'dormindo') {
          for (const sk of [
            'a_lupa',
            'ov_prev',
            'ov_clin',
            'do_subo',
            'mp_raiz',
            'mp_espo',
            'g_brot',
            'a_mapa',
            'qc_rugido',
            'ov_marca',
            'do_leilao',
          ]) {
            if (sk === 'do_leilao') {
              const lo = R.hand
                .slice()
                .sort((a, b) => Math.abs(a.v - 10) - Math.abs(b.v - 10))
                .pop();
              if (lo) S.sel = [lo.uid!];
            }
            if (
              (['a_lupa', 'ov_prev'].includes(sk) && R.rvUse.peek && !R.use.peek) ||
              Math.random() < 0.45
            ) {
              A.skill(sk);
              if (G.S().modal) {
                const bs = G.escolhas().filter((e) =>
                  ['skillPick', 'mapaTop', 'marca'].includes(e.a),
                );
                const b = bs.length ? bs[rnd(bs.length)] : null;
                if (b) G.clicar(b);
                if (G.S().modal) A.close();
              }
            }
          }
          const S2 = G.S();
          if (
            R.discUsed < R.disc &&
            Math.random() < 0.3 &&
            R.pile.length >= 2 &&
            R.hand.length > 3
          ) {
            S2.sel = R.hand
              .slice()
              .sort((a, b) => Math.abs(a.v - 10) - Math.abs(b.v - 10))
              .slice(0, 2)
              .map((g) => g.uid!);
            A.discard();
          }
          for (let i = R.items.length - 1; i >= 0; i--) {
            const b = G.ib(R.items[i]);
            if (
              (b === 'luneta' && (R.rvUse.peek || R.rv.boss) && !R.use.peek) ||
              ([
                'pancada',
                'mordaca',
                'saco',
                'tambor',
                'profecia',
                'maoleve',
                'ladrao',
                'bandeira',
                'selo',
              ].includes(b) &&
                Math.random() < 0.35)
            )
              usarItem(i);
          }
          // leitura do rival: monstros que faltam × mira provável do rival × cartas em jogo
          const h = R.hand,
            peek = R.use.peek;
          if (seenRef !== R.mons) {
            seenRef = R.mons;
            seen.clear();
          }
          const cand: number[] = [];
          for (let v = 10; v <= 40; v++) if (!seen.has(v)) cand.push(v);
          if (!cand.length) for (let v = 10; v <= 40; v++) cand.push(v);
          const ms = peek ? [R.mon.v] : cand;
          const off = R.chaos === 'gigante' ? 10 : R.chaos === 'anao' ? -6 : 0;
          const rv = R.rv,
            rvPeek = R.rvUse.peek;
          const lim0 = Math.min(
            R.use.pancada || R.chaos === 'solitario' || R.stun
              ? 1
              : (rv.pows || []).includes('hidra') && R.head === 'Gelo'
                ? 2
                : R.chaos === 'horda'
                  ? 4
                  : 3,
            rv.hand.length,
          );
          const lim = Math.max(1, lim0 - (rvPeek ? 1 : 0));
          const rvN = Math.min(2, lim),
            rvMin = rv.lo || 1,
            rvMax = (rv.hi || 20) * lim;
          let myN = 1;
          const myM = K === 2 ? 1 : 0,
            rvM = (rv.pows || []).includes('trolls') && !R.silenced ? 1 : 0,
            lead = R.cnt && R.cnt.me > R.cnt.rv;
          const Tof = (m: number) => Math.max(1, m + off + (R.chaos === 'faminto' ? myN + rvN : 0));
          const ev = (sum: number) => {
            let tot = 0,
              n = 0;
            for (const m of ms) {
              const t = Tof(m);
              const aims = rvPeek ? [t] : [18, 20, 22, 24, 26].map((a) => a + off);
              for (const a of aims) {
                const r = Math.min(rvMax, Math.max(rvMin, a));
                const dm = Math.abs(sum - t),
                  dr = Math.abs(r - t);
                const em = lead && R.chaos === 'caca' ? dm : Math.max(0, dm - myM),
                  er = Math.max(0, dr - rvM);
                const W = rvN + 1,
                  L = -(1 + 0.5 * myN);
                let v: number;
                if (dm === 0) v = W + 2;
                else if (dr === 0) v = L - 2;
                else if (em < er) v = W;
                else if (em > er) v = L;
                else v = lead && R.chaos === 'caca' ? L : 0;
                if (R.chaos === 'zona' && sum >= 20 && sum <= 30) v = L;
                tot += v;
                n++;
              }
            }
            return tot / n;
          };
          const mn = R.chaos === 'menor' ? Math.min(2, h.length) : 1,
            mxp = Math.min(G.maxPlay(), h.length);
          const val = (g: Card) =>
            (R.chaos === 'minmax' ? 21 - g.v : g.v) +
            (R.chaos === 'festa' && g.c === R.festa ? 3 : 0);
          let best: { sc: number; c: number[] } | null = null;
          const rec = (st: number, c: number[]) => {
            if (c.length >= mn) {
              const sum = c.reduce((a, i) => a + val(h[i]), 0);
              let sc: number;
              if (R.chaos === 'maior') sc = sum;
              else if (R.chaos === 'menor') sc = -sum;
              else if (R.chaos === 'inverso') sc = Math.abs(sum - (peek ? Tof(R.mon.v) : 25 + off));
              else {
                myN = c.length;
                sc = ev(sum);
              }
              sc -= Math.random() * 0.01;
              if (!best || sc > best.sc) best = { sc, c };
            }
            if (c.length === mxp) return;
            for (let i = st; i < h.length; i++) rec(i + 1, c.concat(i));
          };
          rec(0, []);
          G.S().sel = best!.c.map((i) => h[i].uid!);
          A.play();
          continue;
        }
        if (R.ph === 'acordado') {
          let e = G.evalBoth();
          for (let pass = 0; pass < 2 && e.me.dist >= e.rv.dist; pass++) {
            const i = R.items.findIndex(
              (k) =>
                [
                  'porrete',
                  'pe',
                  'ajuste',
                  'chapeu',
                  'nariz',
                  'machucado',
                  'pomada',
                  'monoculo',
                  'pocao',
                  'grito',
                  'escudo',
                  'amuleto',
                  'fuga',
                  'isca',
                ].includes(G.ib(k)) &&
                (() => {
                  const b = G.ib(k);
                  if (b === 'porrete' || b === 'pe') {
                    const d = (b === 'pe' ? -1 : 1) * (G.ilv(k) + 1);
                    R.use.delta += d;
                    const x = G.evalBoth().me.dist < e.me.dist;
                    R.use.delta -= d;
                    return x;
                  }
                  return true;
                })(),
            );
            if (i < 0) break;
            const before = R.items.length;
            usarItem(i, true);
            if (R.items.length === before) break;
            e = G.evalBoth();
          }
          if (K === 3) {
            for (
              let g = 0;
              g < 4 &&
              e.me.dist >= e.rv.dist &&
              (R.gorj || 0) < G.gorjMax() &&
              R.coins >= G.gorjCost();
              g++
            ) {
              let bs = 0,
                bd = e.me.dist;
              for (const sg of [1, -1]) {
                const d = sg * G.gorjVal();
                R.use.delta += d;
                const x = G.evalBoth().me.dist;
                R.use.delta -= d;
                if (x < bd) {
                  bd = x;
                  bs = sg;
                }
              }
              if (!bs) break;
              A.gorjeta(String(bs));
              e = G.evalBoth();
            }
          }
          seen.add(R.mon.v);
          A.resolve();
          trace.push(`p${R.n} r${R.round} ${R.out!.win}${R.out!.exact ? '!' : ''} ${R.out!.txt}`);
          continue;
        }
        if (R.ph === 'fim') {
          A.next();
          continue;
        }
      }
      if (S.scr === 'vitoria') {
        if (S.pack) {
          A.packPick(S.pack.opts[0].id);
          A.packTake();
          continue;
        }
        A.trail();
        continue;
      }
      if (S.scr === 'trilha') {
        const pref = ['loja', 'descanso', 'evento'];
        A.node(R.nodes!.find((n) => pref.includes(n) && Math.random() < 0.6) || R.nodes![0]);
        continue;
      }
      if (S.scr === 'lojaRun') {
        for (let t = 0; t < 3; t++) {
          const i = R.shop!.its.findIndex((x) => x.p <= R.coins);
          if (i < 0 || R.items.length >= G.bolsaCap()) break;
          A.buyIt(String(i));
        }
        A.toBet();
        continue;
      }
      if (S.scr === 'evento') {
        if (S.pack) {
          A.packPick(S.pack.opts[1].id);
          A.packTake();
          continue;
        }
        A.toBet();
        continue;
      }
      if (S.scr === 'descanso') {
        A.rest(rnd(2) ? 'item' : 'coins');
        continue;
      }
      if (S.scr === 'fim') {
        if (R.pendingNew && R.pendingNew.length) {
          const M = G.M();
          const m = M.cards.find((g) => !M.deck.includes(g.id));
          if (m && Math.random() < 0.5) A.newSac(m.id);
          else A.newDrop();
          continue;
        }
        runs.push(R.wins);
        trace.push(`fim n${R.n} v${R.wins} ouro${G.M().ouro}`);
        A.home();
        break;
      }
      throw new Error('o robô travou na tela ' + S.scr);
    }
    if (guard >= 80000) throw new Error('o robô ficou preso num laço');
  }
  return { runs, trace };
}

// sorteio fixo (mulberry32): mesma semente, mesma sequência
export const seeded = (s: number) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
