// Galeria de Conquistas (v21): o que se desbloqueia jogando. Cada conquista olha um contador em
// M.st (ou uma conta própria em `val`) e fica feita quando chega no alvo. A recompensa pode ser
// ouro, uma Magia, um item, um tema de fundo ou um verso de carta; desde a v23.1 ela não cai
// sozinha: fica esperando o jogador resgatar na Galeria.
import { BOSSB, BOSSC, RIV } from './rivais.ts';
import { KINGS } from './reis.ts';
import type { Meta } from '../types.ts';

export interface Recompensa {
  tema?: string;
  verso?: string;
  ouro?: number;
  magia?: string; // uma cópia dessa Magia no Livro
  item?: string; // esse item liberado no Arsenal
  capa?: string; // v25: capa do baralho liberada (data/baralho.ts)
}
export interface Conquista {
  id: string;
  n: string; // nome
  t: string; // como fazer
  cat: string; // categoria (filtro da tela)
  alvo: number;
  stat?: string; // contador em M.st
  val?: (m: Meta) => number; // conta própria (coleções, bestiário)
  rec: Recompensa;
}

const L: Conquista[] = [];
const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
// uma conquista em vários degraus do mesmo contador
function degraus(
  id: string,
  nome: string,
  cat: string,
  texto: (a: number) => string,
  alvos: number[],
  stat: string | ((m: Meta) => number),
  rec: (i: number) => Recompensa = (i) => ({ ouro: 20 * (i + 1) }),
) {
  alvos.forEach((a, i) =>
    L.push({
      id: `${id}_${i + 1}`,
      n: alvos.length > 1 ? `${nome} ${ROMANO[i]}` : nome,
      t: texto(a),
      cat,
      alvo: a,
      ...(typeof stat === 'string' ? { stat } : { val: stat }),
      rec: rec(i),
    }),
  );
}
// número com a palavra no singular ou no plural
const pl = (a: number, um: string, varios: string) => `${a} ${a === 1 ? um : varios}`;
const vit = (m: Meta, nomes: string[]) =>
  nomes.filter((n) => m.bst && m.bst[n] && m.bst[n].vit > 0).length;
const conta = (r?: Record<string, number>) => Object.keys(r || {}).length;

// ----- partidas e rodadas -----
degraus(
  'part',
  'Vitorioso',
  'Partidas',
  (a) => `Vencer ${pl(a, 'partida', 'partidas')}.`,
  [1, 10, 50, 150, 400],
  'part',
  (i) => (i === 2 ? { tema: 'couro' } : { ouro: [10, 30, 0, 120, 250][i] }),
);
degraus('rod', 'Rodadas', 'Partidas', (a) => `Vencer ${a} rodadas.`, [25, 100, 500, 1500], 'rod');
degraus(
  'crav',
  'Certeiro',
  'Partidas',
  (a) => `Cravar ${pl(a, 'vez', 'vezes')}.`,
  [1, 10, 50, 200, 500],
  'crav',
  (i) => (i === 3 ? { verso: 'alvo' } : { ouro: [10, 30, 80, 0, 250][i] }),
);
degraus(
  'runs',
  'Andarilho',
  'Runs',
  (a) => `Jogar ${pl(a, 'run', 'runs')}.`,
  [1, 5, 20, 50, 100],
  (m) => m.runs,
  (i) => (i === 1 ? { verso: 'estrelas' } : { ouro: [10, 0, 80, 150, 250][i] }),
);
degraus(
  'longe',
  'Estrada',
  'Runs',
  (a) => `Chegar à partida ${a} numa run.`,
  [5, 10, 15, 20, 25, 30, 35, 40, 45, 50],
  (m) => m.best + 1,
  (i) => (i === 3 ? { tema: 'mata' } : i === 7 ? { verso: 'sol' } : { ouro: 15 * (i + 1) }),
);
degraus(
  'final',
  'Fim da Falência',
  'Runs',
  (a) => `Derrotar o Rei Falido ${pl(a, 'vez', 'vezes')}.`,
  [1, 3],
  'final',
  (i) => (i === 0 ? { tema: 'sangue' } : { verso: 'coroa' }),
);

// ----- rivais e chefes -----
degraus(
  'chefe',
  'Caça-Chefes',
  'Rivais',
  (a) => `Derrotar ${pl(a, 'chefe', 'chefes')}.`,
  [1, 5, 20, 50],
  'chefe',
);
degraus(
  'chefes',
  'Lendas do Folclore',
  'Rivais',
  (a) => `Derrotar ${a} chefes diferentes.`,
  [5, 10, 15],
  (m) =>
    vit(
      m,
      BOSSB.map((b) => b.n),
    ),
  (i) => (i === 2 ? { verso: 'xilo' } : { ouro: 60 * (i + 1) }),
);
degraus(
  'cplx',
  'Contra o Impossível',
  'Rivais',
  (a) => `Derrotar ${pl(a, 'chefe complexo', 'chefes complexos')}.`,
  [1, 5, 15],
  'cplx',
);
degraus(
  'cplxs',
  'Bestas Antigas',
  'Rivais',
  (a) => `Derrotar ${a} chefes complexos diferentes.`,
  [5, 10],
  (m) =>
    vit(
      m,
      BOSSC.map((b) => b.n),
    ),
  (i) => (i === 1 ? { tema: 'rio' } : { ouro: 150 }),
);
degraus(
  'rivais',
  'Conhecido na Estrada',
  'Rivais',
  (a) => `Enfrentar ${a} rivais comuns diferentes.`,
  [10, 20, 30],
  (m) => RIV.filter((r) => m.bst && m.bst[r.n] && m.bst[r.n].vezes > 0).length,
);
degraus(
  'dupla',
  'Dois contra Um',
  'Rivais',
  (a) => `Vencer ${pl(a, 'partida', 'partidas')} contra uma dupla de rivais.`,
  [1, 10, 30],
  'dupla',
);
degraus(
  'elim',
  'Limpa-Mão',
  'Rivais',
  (a) => `Eliminar ${a} cartas do rival.`,
  [25, 100, 400],
  'elim',
);
degraus(
  'roubo',
  'Ladrão de Goblins',
  'Rivais',
  (a) => `Roubar ${a} cartas do rival.`,
  [10, 50, 200],
  'roubo',
);

// ----- itens -----
degraus('itens', 'Mão na Bolsa', 'Itens', (a) => `Usar ${a} itens.`, [10, 50, 200, 600], 'itens');
degraus(
  'ars',
  'Colecionador',
  'Itens',
  (a) => `Ter ${a} itens desbloqueados no Arsenal.`,
  [25, 50, 75, 100],
  (m) => 16 + (m.ars || []).length,
  (i) => (i === 3 ? { verso: 'losangos' } : { ouro: 40 * (i + 1) }),
);
degraus('forja', 'Ferreiro', 'Itens', (a) => `Subir a forja ${a} vezes.`, [5, 20], 'forja');
degraus('esp', 'Olho Vivo', 'Itens', (a) => `Espiar o monstro ${a} vezes.`, [5, 25], 'esp');
degraus(
  'maldito',
  'Sem Medo de Praga',
  'Itens',
  (a) => `Usar ${a} itens amaldiçoados.`,
  [5],
  'maldito',
);
degraus('lendI', 'Achado Lendário', 'Itens', () => 'Ter um item lendário numa run.', [1], 'lendI');

// ----- Caos -----
degraus(
  'caosv',
  'Caótico',
  'Caos',
  (a) => `Ver ${a} Caos diferentes.`,
  [20, 40, 52],
  (m) => conta(m.cv),
);
degraus(
  'doisc',
  'Dois Caos',
  'Caos',
  (a) => `Vencer ${a} rodadas com dois Caos na mesa.`,
  [5, 25],
  'doisc',
);
degraus(
  'caosEsc',
  'Dono do Destino',
  'Caos',
  (a) => `Escolher o próximo Caos ${a} vezes.`,
  [5, 25],
  'caosEsc',
);
degraus(
  'caosCh',
  'Ira dos Chefes',
  'Caos',
  (a) => `Enfrentar ${a} Caos próprios de chefe complexo.`,
  [10, 50],
  'caosCh',
);

// ----- Magias -----
degraus(
  'magv',
  'Grimório',
  'Magias',
  (a) => `Equipar ${a} Magias diferentes.`,
  [10, 30, 60, 100],
  (m) => conta(m.mv),
  (i) => (i === 3 ? { verso: 'ondas' } : { ouro: 40 * (i + 1) }),
);
degraus(
  'nivel',
  'Magia de Nível',
  'Magias',
  (a) => `Subir ${pl(a, 'Magia', 'Magias')} de nível.`,
  [1, 10],
  'nivel',
);
degraus(
  'cresc',
  'Crescimento',
  'Magias',
  (a) => `Fazer Magias crescerem ${a} vezes.`,
  [10, 50],
  'cresc',
);
degraus(
  'lend',
  'Relíquia',
  'Magias',
  (a) => `Equipar ${pl(a, 'Magia lendária única', 'Magias lendárias únicas')}.`,
  [1, 5],
  'lend',
);
degraus(
  'bruxa',
  'Freguês da Bruxa',
  'Magias',
  (a) => `Fazer ${pl(a, 'negócio', 'negócios')} na Barraca da Bruxa.`,
  [1, 10, 30],
  'bruxa',
);

// ----- progresso -----
degraus(
  'ouro',
  'Tesouro do Reino',
  'Progresso',
  (a) => `Ganhar ${a} de ouro no total.`,
  [500, 3000, 10000],
  'ouro',
  (i) => (i === 2 ? { tema: 'sertao' } : { ouro: [50, 150][i] }),
);
degraus(
  'arv',
  'Mestre das Árvores',
  'Progresso',
  (a) => `Ter ${a} pontos montados nas árvores ao mesmo tempo.`,
  [5, 25, 60],
  'arv',
);
degraus(
  'cmb',
  'Combinado',
  'Progresso',
  (a) => `Jogar ${a} partidas com combo ativo.`,
  [10, 50],
  'cmb',
);

// ----- reis -----
KINGS.forEach((k, i) => {
  degraus(
    `rei${i}v`,
    `Fiel a ${k.nome}`,
    'Reis',
    (a) => `Vencer ${a} partidas com ${k.nome}.`,
    [25],
    `part_${i}`,
  );
  degraus(
    `rei${i}l`,
    `Longe com ${k.nome}`,
    'Reis',
    (a) => `Chegar à partida ${a} com ${k.nome}.`,
    [20],
    (m) => (m.st[`best_${i}`] || 0) + 1,
  );
  degraus(
    `rei${i}f`,
    `Coroa de ${k.nome}`,
    'Reis',
    () => `Derrotar o Rei Falido com ${k.nome}.`,
    [1],
    `final_${i}`,
    () => ({ ouro: 300 }),
  );
});

// ----- façanhas (uma vez só) -----
const FEITOS: [string, string, string][] = [
  ['limpa', 'Sem Arranhão', 'Vencer uma partida sem perder nenhuma carta.'],
  ['quente', 'Mão Quente', 'Cravar 3 vezes na mesma partida.'],
  ['virada', 'Virada', 'Vencer uma partida depois de ficar com 2 cartas ou menos na mão.'],
  ['bolso', 'Bolso Cheio', 'Terminar uma partida com 30 cobres ou mais.'],
  ['banco', 'Banqueiro', 'Ter 100 cobres ao mesmo tempo numa run.'],
  ['trinca', 'Trinca de Cravadas', 'Cravar 3 rodadas seguidas.'],
  ['quarenta', 'Lá no Alto', 'Cravar um alvo de 40 ou mais.'],
  ['paz', 'Paciência', 'Vencer uma partida sem cravar nenhuma vez (da partida 10 em diante).'],
  ['solo', 'Um Só Basta', 'Vencer uma rodada jogando um goblin só contra 3 do rival.'],
  ['nivel3', 'Magia Máxima', 'Ter uma Magia no nível III.'],
  [
    'escudo',
    'Muralha Viva',
    'Ter uma eliminação ignorada por Guarda-costas, Muralha ou Pele Grossa.',
  ],
  ['dupla0', 'Briga de Bar', 'Vencer uma dupla de rivais sem perder nenhuma rodada.'],
];
for (const [id, n, t] of FEITOS)
  L.push({ id: `f_${id}`, n, t, cat: 'Façanhas', alvo: 1, stat: `f_${id}`, rec: { ouro: 40 } });

// v23.1: algumas dão Magia ou item no lugar do ouro, para mostrar que a recompensa não é só ouro
// (Certeiro I e Mão na Bolsa I costumam sair já na primeira run)
const OUTRAS: Record<string, Recompensa> = {
  crav_1: { magia: 'mira' },
  itens_1: { item: 'peneira' },
  roubo_1: { item: 'anzol' },
  elim_1: { magia: 'ceifador' },
  chefe_1: { item: 'bigorna' },
  esp_1: { item: 'cartomante' },
  magv_1: { magia: 'faro' },
  nivel_1: { magia: 'brasaviva' },
  // v25: as capas do baralho saem de façanhas (junto com o ouro de sempre)
  f_bolso: { capa: 'feirante', ouro: 40 },
  f_trinca: { capa: 'escadinha', ouro: 40 },
  f_solo: { capa: 'enxuta', ouro: 40 },
  f_limpa: { capa: 'tropa', ouro: 40 },
};
for (const c of L) if (OUTRAS[c.id]) c.rec = OUTRAS[c.id];

export const CONQ = L;
export const CONQ_CATS = [...new Set(L.map((c) => c.cat))];

// recompensas visuais: temas de fundo e versos de carta (os 4 temas antigos e o verso F são livres)
export const TEMAS_NOVOS: Record<string, string> = {
  couro: 'Couro',
  mata: 'Mata',
  sangue: 'Sangue',
  rio: 'Rio',
  sertao: 'Sertão',
};
export const VERSOS: Record<string, string> = {
  f: 'Falência (o F)',
  estrelas: 'Estrelas',
  alvo: 'Alvo',
  losangos: 'Losangos',
  sol: 'Sol do Sertão',
  ondas: 'Ondas',
  xilo: 'Xilogravura',
  coroa: 'Coroa',
};
