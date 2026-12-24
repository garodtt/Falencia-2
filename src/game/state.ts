// Estado do jogo, mutável, compartilhado pelo motor e pela tela.
// M: meta (Mochila, ouro, árvores...), fica no localStorage entre as runs.
// R: a run em andamento. É null fora de uma run (no balcão); quem roda nessa hora checa `R &&`.
// S: o fluxo de telas (tela atual, janela aberta, seleção da mão). Não vai para o localStorage.
import { UPS } from './data/arvores.ts';
import { PRECO_V15 } from './data/arvores-v15.ts';
import type { Flow, Meta, Run } from './types.ts';

export const STORAGE_KEY = 'falencia-roguelike-v2';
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
export const hooks: { render: () => void; sfx: (kind: string) => void } = {
  render: () => {},
  sfx: () => {},
};
export const render = () => hooks.render();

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

export function save() {
  try {
    store()?.setItem(STORAGE_KEY, JSON.stringify(M));
  } catch {}
}

// cores de papel do v13 (os folhetos antigos guardavam a cor em hex)
const OLD_PAPER = ['#e8957f', '#a9c97f', '#8fb3d6', '#ecc75a'];

// lê o que estiver salvo e completa o que faltar (saves de versões antigas)
export function load(): Meta {
  let m: Meta;
  try {
    m = JSON.parse(store()?.getItem(STORAGE_KEY) || 'null') || fresh();
  } catch {
    m = fresh();
  }
  const f = fresh() as unknown as Record<string, unknown>;
  const mm = m as unknown as Record<string, unknown>;
  for (const k in f) if (mm[k] == null) mm[k] = f[k];
  for (const k in fresh().up) if (m.up[k] == null) m.up[k] = 0;
  if (m.started && !m.ars) {
    m.ars = ['porrete', 'pe'];
    m.kit = ['porrete', 'pe'];
  }
  if (!m.ars) m.ars = [];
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
  if (m.cordeis)
    m.cordeis = m.cordeis.map((c) => {
      const old = c as typeof c & { p?: string };
      return old.c == null ? { t: c.t, v: c.v, c: Math.max(0, OLD_PAPER.indexOf(old.p || '')) } : c;
    });
  return m;
}
