// Arsenal (itens permanentes), missões que dão itens e desafios que liberam Magias.
import { IK, IT, ITEMS, ehEquip, ib } from './data/itens.ts';
import { desbloqueado } from './cards.ts';
import { MAG } from './data/magias.ts';
import { pick } from './rng.ts';
import { equipSlots } from './meta.ts';
import { M, R, save, toastQuiet } from './state.ts';

// o que aconteceu agora (fim de rodada/partida), para conferir as missões
export interface MisEvent {
  win?: boolean;
  fedor?: boolean;
  big?: boolean;
  traits3?: boolean;
}
export interface Mission {
  id: string;
  n: string;
  d: string;
  it: string; // item que a missão dá
  ok: (e: MisEvent) => boolean;
}

export const MIS: Mission[] = [
  {
    id: 'm_vit1',
    n: 'Primeira vitória',
    d: 'Vencer uma partida.',
    it: 'ajuste',
    ok: (e) => !!e.win,
  },
  {
    id: 'm_crav3',
    n: 'Mão quente',
    d: 'Cravar 3 vezes na mesma partida.',
    it: 'chapeu',
    ok: (e) => !!e.win && R.exacts >= 3,
  },
  {
    id: 'm_limpa',
    n: 'Sem arranhão',
    d: 'Vencer uma partida sem perder nenhuma carta.',
    it: 'amuleto',
    ok: (e) => !!e.win && R.lost === 0,
  },
  {
    id: 'm_rico',
    n: 'Bolso cheio',
    d: 'Terminar uma partida com 30 ou mais cobres.',
    it: 'sacomoedas',
    ok: (e) => !!e.win && R.coins >= 30,
  },
  {
    id: 'm_chefe',
    n: 'Caçador de chefes',
    d: 'Derrotar um chefe.',
    it: 'escudo',
    ok: (e) => !!e.win && !!R.rv.boss,
  },
  {
    id: 'm_crav10',
    n: 'Olho treinado',
    d: 'Cravar 10 rodadas (somando todas as runs).',
    it: 'monoculo',
    ok: () => (M.st.crav || 0) >= 10,
  },
  {
    id: 'm_fedor',
    n: 'Nuvem verde',
    d: 'Vencer uma rodada jogando 3 goblins Fedorentos.',
    it: 'nariz',
    ok: (e) => !!e.fedor,
  },
  { id: 'm_runs', n: 'Veterano da estrada', d: 'Jogar 5 runs.', it: 'pa', ok: () => M.runs >= 5 },
  {
    id: 'm_espia',
    n: 'Curioso',
    d: 'Espiar o monstro com a Luneta 5 vezes.',
    it: 'sino',
    ok: () => (M.st.esp || 0) >= 5,
  },
  {
    id: 'm_itens',
    n: 'Mãos ocupadas',
    d: 'Usar 25 itens (somando todas as runs).',
    it: 'maoleve',
    ok: () => (M.st.itens || 0) >= 25,
  },
  {
    id: 'm_ladrao',
    n: 'Ladrão de goblins',
    d: 'Roubar 20 cartas do rival (somando todas as runs).',
    it: 'ladrao',
    ok: () => (M.st.roubo || 0) >= 20,
  },
  {
    id: 'm_caos',
    n: 'Domador do Caos',
    d: 'Vencer 10 rodadas com Caos Pesado (somando todas as runs).',
    it: 'selo',
    ok: () => (M.st.caosP || 0) >= 10,
  },
  {
    id: 'm_mono',
    n: 'Uma cor só',
    d: 'Vencer 3 partidas numa run com baralho de uma cor só.',
    it: 'bandeira',
    ok: (e) => !!e.win && R.mono && R.wins >= 3,
  },
  {
    id: 'm_desc',
    n: 'Embaralhador',
    d: 'Usar 12 descartes numa mesma run.',
    it: 'fuga',
    ok: () => ((R && R.discTot) || 0) >= 12,
  },
  {
    id: 'm_isca',
    n: 'Isca viva',
    d: 'Vencer uma rodada com o monstro valendo 40 ou mais.',
    it: 'isca',
    ok: (e) => !!e.big,
  },
  {
    id: 'm_disf',
    n: 'Mestre dos disfarces',
    d: 'Vencer uma rodada com goblins de 3 características diferentes.',
    it: 'disfarce',
    ok: (e) => !!e.traits3,
  },
  {
    id: 'm_semdesc',
    n: 'Sem trocar nada',
    d: 'Vencer uma partida sem usar descarte.',
    it: 'saco',
    ok: (e) => !!e.win && R.discUsed === 0,
  },
  {
    id: 'm_rapida',
    n: 'Relâmpago',
    d: 'Vencer uma partida em até 4 rodadas.',
    it: 'tambor',
    ok: (e) => !!e.win && R.round <= 4,
  },
  {
    id: 'm_p10',
    n: 'Longe de casa',
    d: 'Chegar à partida 10.',
    it: 'profecia',
    ok: () => R && R.n >= 10,
  },
  {
    id: 'm_aposta',
    n: 'Apostador',
    d: 'Ganhar 3 apostas com pelo menos 1 condição (somando todas as runs).',
    it: 'nao',
    ok: () => (M.st.apost || 0) >= 3,
  },
  {
    id: 'm_complexo',
    n: 'Quebra-regras',
    d: 'Derrotar um chefe complexo.',
    it: 'mordaca',
    ok: (e) => !!e.win && R.rv.boss === 2,
  },
  {
    id: 'm_crav30',
    n: 'Mira de elite',
    d: 'Cravar 30 rodadas (somando todas as runs).',
    it: 'armadilha',
    ok: () => (M.st.crav || 0) >= 30,
  },
  {
    id: 'm_3chefes',
    n: 'Rei da estrada',
    d: 'Derrotar 3 chefes na mesma run.',
    it: 'pancada',
    ok: (e) => !!e.win && R.bosses >= 3,
  },
  {
    id: 'm_p20',
    n: 'Terras distantes',
    d: 'Chegar à partida 20.',
    it: 'reforco',
    ok: () => R && R.n >= 20,
  },
];

export function misCheck(e: MisEvent = {}) {
  const got: Mission[] = [];
  for (const m of MIS) {
    if (M.mis[m.id]) continue;
    let ok = false;
    try {
      ok = !!m.ok(e);
    } catch {}
    if (ok) {
      M.mis[m.id] = 1;
      desbloquear(m.it);
      got.push(m);
    }
  }
  if (got.length) {
    save();
    toastQuiet(
      `Missão cumprida: ${got.map((m) => m.n).join(', ')}! ${got.map((m) => IT(m.it).n).join(', ')} ${got.length > 1 ? 'entraram' : 'entrou'} no jogo: agora aparece${got.length > 1 ? 'm' : ''} nas lojas e baús.`,
    );
    if (R) R.misDone = (R.misDone || []).concat(got.map((m) => m.id));
  }
  return got;
}

// desafio cumprido: a Magia passa a cair nos pacotes e uma cópia vai para a Galeria
export function unlock(k: string) {
  if (M.unl[k]) return;
  M.unl[k] = true;
  M.gal[k] = (M.gal[k] || 0) + 1;
  if (R) R.unlocked.push(k);
  save();
  toastQuiet(`Desafio cumprido! Magia ${MAG[k].n} liberada e adicionada à Galeria.`);
}

// desbloqueia um item no Arsenal: ele passa a aparecer nas lojas, baús e recompensas. Se já estava
// desbloqueado, vira progresso de forja (um nível a mais) ou, no máximo, 20 de ouro.
export function desbloquear(k: string) {
  if (!desbloqueado(k)) {
    M.ars!.push(k);
    return 'novo';
  }
  const max = ITEMS[k].lv?.length || 1;
  const f = (M.forja ||= {});
  if ((f[k] || 1) < max) {
    f[k] = (f[k] || 1) + 1;
    return 'forja';
  }
  M.ouro += 20;
  return 'ouro';
}

// as vagas de equipável da próxima run só levam equipáveis desbloqueados, um de cada
export function cleanKit() {
  M.ars = [...new Set(M.ars!.map(ib))].filter((k) => ITEMS[k] && !ITEMS[k].loja);
  M.kit = [...new Set(M.kit.map(ib))]
    .filter((k) => ehEquip(k) && desbloqueado(k))
    .slice(0, equipSlots());
}

// espólio do chefe: 35% de chance (garantido no chefe complexo) de desbloquear um item novo; se
// não houver mais nenhum bloqueado, um nível de forja num item já desbloqueado
export function bossLoot() {
  if (!R.rv.boss) return null;
  const p = R.rv.boss === 2 ? 1 : 0.35;
  if (Math.random() >= p) return null;
  const bloq = IK.filter((k) => !desbloqueado(k) && (R.rv.boss === 2 || ITEMS[k].rare !== 2));
  const k = bloq.length ? pick(bloq) : pick(IK.filter(desbloqueado));
  desbloquear(k);
  return k;
}
