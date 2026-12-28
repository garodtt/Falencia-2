// Estado do jogo, mutável, compartilhado pelo motor e pela tela.
// M: meta (Mochila, ouro, árvores...), fica no localStorage entre as runs.
// R: a run em andamento. É null fora de uma run (no balcão); quem roda nessa hora checa `R &&`.
// S: o fluxo de telas (tela atual, janela aberta, seleção da mão). Não vai para o localStorage.
import { KSK, UPS, XP_REI } from './data/arvores.ts';
import { PRECO_V15 } from './data/arvores-v15.ts';
import { desempacotar, empacotar } from './salvar.ts';
import { CHAOS } from './data/caos.ts';
import type { Flow, Meta, Run } from './types.ts';

export const STORAGE_KEY = 'falencia-roguelike-v2';
// a run em andamento, guardada a cada jogada para continuar depois de atualizar a página.
// Mudou o formato da run (campos novos em Run ou Flow)? Suba RUN_V: a run salva antes é descartada.
export const RUN_KEY = 'falencia-run';
export const RUN_V = 2;
// versão das árvores de rei e território: quando muda, o que foi comprado volta em ouro
export const ARVORES = 16;

export function fresh(): Meta {
  return {
    ouro: 0,
    reis: [],
    rei: null,
    cards: [],
    deck: [],
    gal: {},
    unl: {},
    equip: {},
    presets: [],
    up: Object.fromEntries(Object.keys(UPS).map((k) => [k, 0])),

    best: 0,
    runs: 0,
    clean: 0,
    started: false,
    ks: {},
    ars: null,
    kit: [],
    mis: {},
    st: {},
    cmb: {},
    cmbEq: [],
  };
}

export const freshFlow = (): Flow => ({
  scr: 'inicio',
  modal: null,
  modalAfter: null,
  sel: [],
  kingPick: 0,
  colTab: 'baralho',
  fsel: [],
  msel: [],
  multi: false,
  pack: null,
  pending: null,
  starter: null,
  treeSel: null,
  shopTab: 'reis',
  toast: null,
});

export let M: Meta = fresh();
export let R: Run = null!;
export let S: Flow = freshFlow();

export const setM = (v: Meta) => {
    M = v;
  },
  setR = (v: Run | null) => {
    R = v!;
  },
  setS = (v: Flow) => {
    S = v;
  };

// a tela se pendura aqui; sem tela (testes, simulador) nada acontece
// versão do jogo que vai junto no registro das runs (para comparar antes e depois de mudanças)
export const VERSAO = '16.2';

// Resumo de uma run que acabou, para o registro anônimo das runs (a tela manda para a nuvem)
export interface ResumoRun {
  versao: string;
  rei: number;
  venceuJornada: boolean;
  partidasVencidas: number;
  ultimaPartida: number;
  chefes: number;
  ouroGanho: number;
  perdeuPara: string | null;
  baralho: number;
  pontosRei: number;
  pontosTerritorio: number;
  pontosReino: number;
  combos: string[];
  runsAntes: number;
}

export const hooks: {
  render: () => void;
  sfx: (kind: string) => void;
  salvou: () => void; // o save local mudou (a tela agenda o envio para a nuvem)
  fimRun: (r: ResumoRun) => void; // uma run acabou (a tela registra, se o jogador deixou)
} = {
  render: () => {},
  sfx: () => {},
  salvou: () => {},
  fimRun: () => {},
};
export const render = () => {
  hooks.render();
  saveRun();
};

let toastId = 0;
// recado rápido no rodapé; a tela some com ele sozinha depois de alguns segundos
export function toast(msg: string) {
  toastQuiet(msg);
  render();
}
// o mesmo recado, sem redesenhar agora (quem chamou redesenha no fim)
export function toastQuiet(msg: string) {
  S.toast = { id: ++toastId, msg };
}

// ---------- guardar e carregar ----------

// localStorage pode não existir (node) ou estar bloqueado: aí o jogo só não salva
const store = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

// o sandbox monta estados de mentira: com persist.on = false nada é gravado (sem apagar o save)
export const persist = { on: true };

export function save() {
  if (!persist.on) return;
  try {
    store()?.setItem(STORAGE_KEY, JSON.stringify(M));
    hooks.salvou();
  } catch {}
}

// grava a run atual (ou apaga, se não houver). Com uma janela esperando resposta de um item
// (modalAfter é uma função) não grava: fica valendo a última jogada completa.
export function saveRun() {
  const st = persist.on ? store() : null;
  if (!st) return;
  try {
    if (!R) {
      if (st.getItem(RUN_KEY) == null) return;
      st.removeItem(RUN_KEY);
    } else if (!S.modalAfter) st.setItem(RUN_KEY, JSON.stringify(pacoteRun()));
    else return;
    hooks.salvou();
  } catch {}
}
const pacoteRun = () => ({
  v: RUN_V,
  R: empacotar({ ...R, log: R.log.slice(0, 40) }),
  S: empacotar({ ...S, modalAfter: null, toast: null }),
});
// a run salva, se houver e for do formato atual
export function loadRun(): { R: Run; S: Flow } | null {
  try {
    return abrirRun(JSON.parse(store()?.getItem(RUN_KEY) || 'null'));
  } catch {
    return null;
  }
}
function abrirRun(p: unknown): { R: Run; S: Flow } | null {
  const o = p as { v?: number; R?: unknown; S?: unknown } | null;
  if (!o || o.v !== RUN_V || !o.R) return null;
  const r = desempacotar(o.R) as Run;
  // v24: Caos que saíram do jogo (trocados por outros) viram "sem Caos" numa run salva
  for (const k of ['chaos', 'chaos2', 'next', 'next2', 'forceNext'] as const)
    if (r[k] && !CHAOS[r[k] as string]) (r as unknown as Record<string, unknown>)[k] = null;
  return {
    R: r,
    S: { ...freshFlow(), ...(desempacotar(o.S) as Flow), modalAfter: null },
  };
}

// o progresso inteiro num texto (é o que vai para a nuvem) e de volta
export function exportar(): string {
  return JSON.stringify({ jogo: 'falencia-roguelike', v: 1, M, run: R ? pacoteRun() : null });
}
export function importar(txt: string): boolean {
  try {
    const o = JSON.parse(txt) as { jogo?: string; M?: Meta; run?: unknown };
    if (o.jogo !== 'falencia-roguelike' || !o.M) return false;
    setM(load(JSON.stringify(o.M)));
    const run = abrirRun(o.run);
    setR(run ? run.R : null);
    setS(run ? run.S : freshFlow());
    save();
    saveRun();
    return true;
  } catch {
    return false;
  }
}

// lê o que estiver salvo e completa o que faltar (saves de versões antigas)
export function load(raw: string | null = store()?.getItem(STORAGE_KEY) ?? null): Meta {
  let m: Meta;
  try {
    m = JSON.parse(raw || 'null') || fresh();
  } catch {
    m = fresh();
  }
  const f = fresh() as unknown as Record<string, unknown>;
  const mm = m as unknown as Record<string, unknown>;
  for (const k in f) if (mm[k] == null) mm[k] = f[k];
  for (const k in fresh().up) if (m.up[k] == null) m.up[k] = 0;
  if (m.started && !m.ars) m.ars = [];
  if (!m.ars) m.ars = [];
  // v17: o Arsenal vira a coleção de desbloqueados (um de cada, o nível vai para a forja); cópias
  // repetidas viram 10 de ouro cada; a Bolsa não leva mais itens do Arsenal (só equipáveis)
  if ((m.arsV || 0) < 2) {
    const forja: Record<string, number> = { ...m.forja };
    const um = new Set<string>();
    for (const x of m.ars) {
      const [k, l] = String(x).split(':');
      if (um.has(k)) m.ouro += 10;
      um.add(k);
      if (+l > (forja[k] || 1)) forja[k] = +l;
    }
    m.ars = [...um];
    m.forja = forja;
    m.kit = [];
    m.arsV = 2;
  }
  // v22: maestria. Quem já jogava ganha a maestria dos andares que já tinha comprado, e mais 3
  // partidas por run jogada para cada rei liberado.
  if (!m.xpV) {
    m.xp = m.xp || {};
    for (const k of m.reis || []) {
      const top = Math.max(
        0,
        ...Object.keys(m.ks || {})
          .filter((id) => KSK[id] && KSK[id].k === k && (m.ks[id] || 0) > 0)
          .map((id) => KSK[id].tier || 1),
      );
      m.xp[k] = Math.max(
        m.xp[k] || 0,
        XP_REI[top] || 0,
        Math.floor((3 * (m.runs || 0)) / Math.max(1, m.reis.length)),
      );
    }
    m.xpV = 1;
  }
  // v16: árvores de rei e território novas; tudo o que foi comprado nelas volta em ouro
  if ((m.arv || 0) < ARVORES) {
    let back = 0;
    for (const id in m.ks) {
      const p = PRECO_V15[id];
      if (p) for (let l = 0; l < Math.min(m.ks[id] || 0, p.length); l++) back += p[l];
    }
    m.ouro += back;
    m.ks = {};
    m.arv = ARVORES;
    if (back) m.devolvido = back;
  }
  // v15.1: a Luneta virou item só de loja; quem tinha no Arsenal ganha uma Armadilha no lugar
  const semLuneta = (k: string) => (k.split(':')[0] === 'luneta' ? 'armadilha' : k);
  m.ars = m.ars.map(semLuneta);
  m.kit = (m.kit || []).map(semLuneta);
  // a Estante de cordéis saiu (v23.1): os folhetos guardados deixam de ocupar o save
  delete (m as typeof m & { cordeis?: unknown }).cordeis;
  return m;
}
