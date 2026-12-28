// Galeria de Conquistas (v21): contadores, bestiário, cartões "Novo!" e recompensas.
// Os contadores ficam em M.st; as conquistas (data/conquistas.ts) leem os contadores. O bestiário
// (M.bst) vai se completando jogando: cada partida contra um rival anota o que ele mostrou.
import { CHAOS } from './data/caos.ts';
import { CONQ, TEMAS_NOVOS, VERSOS } from './data/conquistas.ts';
import type { Conquista } from './data/conquistas.ts';
import { NOVOS } from './data/novos.ts';
import { ITEMS } from './data/itens.ts';
import { CAPAS } from './data/baralho.ts';
import { MAG } from './data/magias.ts';
import type { Efeito } from './efeitos.ts';
import { registrarFonte } from './efeitos.ts';
import { aoContar } from './meta.ts';
import { desbloquear } from './missoes.ts';
import { target } from './rules.ts';
import { M, R, S, toastQuiet } from './state.ts';
import type { Bestia } from './types.ts';

export const valor = (c: Conquista) => Math.min(c.alvo, c.val ? c.val(M) : M.st[c.stat!] || 0);
export const feita = (id: string) => !!(M.cq && M.cq[id]);
// v23.1: a recompensa fica esperando o resgate na Galeria
export const pendentes = () => (M && M.cqPend) || [];
export const aResgatar = (id: string) => pendentes().includes(id);
export const recebida = (id: string) => feita(id) && !aResgatar(id);

// o nome da recompensa, para a tela ("20 de ouro", "Magia Mira", "item Peneira"...)
export function nomeRec(c: Conquista): string {
  const r = c.rec;
  if (r.tema) return `tema ${TEMAS_NOVOS[r.tema]}`;
  if (r.verso) return `verso ${VERSOS[r.verso]}`;
  if (r.magia) return `Magia ${MAG[r.magia].n}`;
  if (r.item) return `item ${ITEMS[r.item].n}`;
  if (r.capa) return `${CAPAS[r.capa].n}${r.ouro ? ` e ${r.ouro} de ouro` : ''}`;
  return `${r.ouro || 0} de ouro`;
}

// confere todas as conquistas; as novas ficam feitas, com a recompensa por resgatar. Na run não
// tem recado: o fim da run lista o que foi feito
export function verificar() {
  if (!M) return;
  M.cq = M.cq || {};
  for (const c of CONQ) {
    if (M.cq[c.id] || valor(c) < c.alvo) continue;
    M.cq[c.id] = 1;
    M.cqPend = pendentes().concat(c.id);
    if (R) {
      R.cqRun = (R.cqRun || []).concat(c.id);
      if (R.log) R.log.unshift(`Conquista feita: ${c.n}.`);
    } else toastQuiet(`Conquista feita: ${c.n}. Resgate a recompensa na Galeria de Conquistas.`);
  }
}

// resgata a recompensa de uma conquista feita; devolve o recado (ou null se não havia o que resgatar)
export function resgatar(id: string): string | null {
  if (!aResgatar(id)) return null;
  const c = CONQ.find((x) => x.id === id)!;
  M.cqPend = pendentes().filter((x) => x !== id);
  const r = c.rec;
  if (r.ouro) M.ouro += r.ouro;
  if (r.magia) M.gal[r.magia] = (M.gal[r.magia] || 0) + 1;
  if (r.item) {
    const como = desbloquear(r.item);
    if (como === 'forja') return `${c.n}: ${ITEMS[r.item].n} subiu de nível na Forja.`;
    if (como === 'ouro') return `${c.n}: você já tinha ${ITEMS[r.item].n} no máximo; +20 de ouro.`;
  }
  return `${c.n}: ${nomeRec(c)}${r.tema || r.verso || r.capa ? ' liberado' : ''}.`;
}

// soma num contador e confere
export function conta(k: string, n = 1) {
  if (!M || !n) return;
  M.st[k] = (M.st[k] || 0) + n;
  verificar();
}
// guarda o maior valor
export function recorde(k: string, v: number) {
  if (!M) return;
  if ((M.st[k] || 0) < v) M.st[k] = v;
  verificar();
}
const feito = (id: string) => {
  if (!M.st[`f_${id}`]) conta(`f_${id}`);
};

// recompensas visuais liberadas (os 4 temas antigos e o verso F são livres)
export const temaLiberado = (t: string) =>
  !TEMAS_NOVOS[t] || CONQ.some((c) => c.rec.tema === t && recebida(c.id));
export const versoLiberado = (v: string) =>
  v === 'f' || CONQ.some((c) => c.rec.verso === v && recebida(c.id));
export const comoLiberar = (rec: 'tema' | 'verso', v: string) => {
  const c = CONQ.find((x) => x.rec[rec] === v);
  return c ? `${c.n}: ${c.t}` : '';
};

// ---------- bestiário ----------

function bestia(n: string): Bestia {
  M.bst = M.bst || {};
  return (M.bst[n] = M.bst[n] || { vezes: 0, vit: 0, itens: [], caos: [], fases: [] });
}
const junta = (l: string[], x: string) => {
  if (!l.includes(x)) l.push(x);
};
export function encontro() {
  if (!M || !R || !R.rv) return;
  bestia(R.rv.n).vezes++;
  if (R.rv.par) bestia(R.rv.par.n).vezes++;
  if (R.rv.boss === 2) novo('complexo');
  else if (R.rv.boss) novo('chefe');
  if (R.rv.par) novo('dupla');
  verificar();
}
export const itemDoRival = (nome: string, k: string) => junta(bestia(nome).itens, k.split(':')[0]);
export const faseDoRival = (nome: string, f: string) => junta(bestia(nome).fases, f);
function caosDaRodada() {
  M.cv = M.cv || {};
  for (const k of [R.chaos, R.chaos2]) {
    if (!k || !CHAOS[k]) continue;
    M.cv[k] = 1;
    if (CHAOS[k].chefe) {
      junta(bestia(CHAOS[k].chefe!).caos, k);
      conta('caosCh');
    }
  }
  if (R.chaos) novo('caos');
  if (R.chaos2) novo('doiscaos');
}
export function vitoriaSobre() {
  if (!R || !R.rv) return;
  bestia(R.rv.n).vit++;
}

// Magias equipadas (coleção) e Magias de nível
export function magiaEquipada(k: string, nivel = 1) {
  if (!M) return;
  M.mv = M.mv || {};
  M.mv[k] = 1;
  if (MAG[k] && MAG[k].unica) conta('lend');
  if (nivel >= 2) conta('nivel');
  if (nivel >= 3) feito('nivel3');
  novo('magia');
  verificar();
}

// ---------- cartões "Novo!" ----------

// mostra o cartão da primeira vez de cada coisa (fica guardado no manual do Escrivão)
export function novo(id: string) {
  if (!M || !NOVOS[id]) return;
  M.vistos = M.vistos || {};
  if (M.vistos[id]) return;
  M.vistos[id] = 1;
  if (S) S.novo = id;
}

// ---------- o que acontece na mesa ----------

const CONQUISTAS: Efeito = {
  id: 'conquistas',
  nome: 'Conquistas',
  dono: 'mesa',
  quando: {
    inicioPartida: () => {
      R.seqCrav = 0;
      R.minMao = R.hand.length;
      R.duplaInicio = !!R.rv.par;
      R.rodPerdidas = 0;
      if (R.cmbAct && R.cmbAct.length) {
        conta('cmb');
        novo('combo');
      }
    },
    inicioRodada: () => caosDaRodada(),
    venceu: (c) => {
      if (c.lado !== 'me') return;
      conta('rod');
      if (R.chaos2) conta('doisc');
      if (R.play.length === 1 && R.rvPlay.length >= 3) feito('solo');
      if (!c.exato) R.seqCrav = 0;
    },
    cravou: (c) => {
      if (c.lado !== 'me') return;
      R.seqCrav = (R.seqCrav || 0) + 1;
      if (R.seqCrav >= 3) feito('trinca');
      if (target() >= 40) feito('quarenta');
    },
    perdeu: (c) => {
      if (c.lado !== 'me') return;
      R.seqCrav = 0;
      R.rodPerdidas = (R.rodPerdidas || 0) + 1;
    },
    fimRodada: () => {
      R.minMao = Math.min(R.minMao ?? 99, R.hand.length);
      if (R.coins >= 100) feito('banco');
    },
    fimPartida: (c) => {
      // v22: maestria: cada partida jogada com o rei conta para abrir os andares da árvore dele
      if (M.rei != null) {
        M.xp = M.xp || {};
        M.xp[M.rei] = (M.xp[M.rei] || 0) + 1;
      }
      if (!c.venceu) return;
      conta('part');
      if (M.rei != null) conta(`part_${M.rei}`);
      vitoriaSobre();
      if (R.rv.boss === 2) conta('cplx');
      else if (R.rv.boss) conta('chefe');
      if (R.rv.final) {
        conta('final');
        if (M.rei != null) conta(`final_${M.rei}`);
      }
      if (R.duplaInicio) conta('dupla');
      if (R.lost === 0) feito('limpa');
      if (R.exacts >= 3) feito('quente');
      if ((R.minMao ?? 99) <= 2) feito('virada');
      if (R.coins >= 30) feito('bolso');
      if (R.exacts === 0 && R.n >= 10) feito('paz');
      if (R.duplaInicio && !R.rodPerdidas) feito('dupla0');
    },
  },
};
registrarFonte(() => (R && M ? [CONQUISTAS] : []));
aoContar.f = verificar;

// itens: amaldiçoados e lendários
export function itemUsado(k: string) {
  const it = ITEMS[k.split(':')[0]];
  if (it && it.maldito) conta('maldito');
  if (it && it.rare === 2 && !M.st.lendI) conta('lendI');
}
// marca a façanha (usado por quem não passa pelos efeitos)
export const facanha = feito;
