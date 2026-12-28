// Tipos do motor. Tudo aqui é dado puro (JSON): a Mochila e a run vão para o localStorage.
import type { ActName } from './actions.ts';

// ---------- cartas ----------

// Um goblin. `id` é o da coleção (fica para sempre); `uid` é o da cópia em jogo (run/partida).
export interface Card {
  id: string;
  v: number; // número impresso, 1 a 20
  c: number; // território (cor): 0 Vermelho, 1 Verde, 2 Azul, 3 Amarelo
  r: number; // raridade: 0 Básica ... 4 Lendária
  xt: number; // características extras (máscara de bits, ver data/base.ts)
  uid?: string;
  mg?: string[]; // Magias equipadas nesta cópia
  own?: number; // 1 = é sua (cartas do rival não têm)
  tmp?: number; // roubada do rival: fica só até o fim da run
  temp?: number; // criada só para esta partida (Recrutas, Selva...)
  out?: boolean; // fora do baralho da run até o fim dela
  fresh?: number; // ganha nesta run (vai para a Mochila no fim)
  mgLv?: Record<string, number>; // v20: nível de cada Magia (cópias iguais juntadas)
  cresce?: Record<string, number>; // v20: quanto cada Magia que cresce já cresceu
  usou?: Record<string, number>; // v20: Magias de uma vez por partida já usadas
  cb?: string; // v25: carimbo (data/baralho.ts CARIMBOS)
  mk?: number; // v25: marcas de veterano (cravadas com ele jogado)
}

export interface Monster {
  v: number; // 10 a 40
  ts: number[]; // cores do monstro (1 ou 2)
  curse: number; // característica que vale 0 (máscara) ou 0
}

// ---------- dados ----------

export interface King {
  nome: string;
  cor: number;
  tr: number;
  heirs: [number, number];
  hab: string;
  txt: string;
}
export interface Magia {
  n: string;
  r: number;
  t: string;
  d?: string; // desafio que libera
  // v20
  fx?: number; // efeito com gatilho (magiaFx.ts)
  slots?: number; // Magia grande: ocupa 2 slots
  maldita?: number; // amaldiçoada: forte, com custo
  unica?: number; // lendária única: só uma por run
  cresce?: number; // cresce durante a run (guarda o crescimento na carta)
  nivel?: number; // sobe de nível juntando cópias iguais no mesmo goblin (até III)
  tipo?: string; // família, para a tela: Gatilho, Crescimento, Transformação...
}
export interface Item {
  n: string;
  w: 'D' | 'A' | 'P' | 'R'; // quando: Dormindo, Acordado, antes da Partida, Reação
  t: string;
  p: number;
  lv?: string[];
  fam?: string;
  rare?: number;
  temp?: number;
  loja?: number; // só aparece na loja do caminho (não cai em vitória, baú, chefe nem Arsenal)
  tipo?: 'equip'; // equipável: fica a run toda numa vaga de equipável (sem tipo = vai para a Bolsa)
  cargas?: number[]; // usos por nível (sem = some no primeiro uso)
  maldito?: number; // amaldiçoado: forte, com o custo escrito no texto
  chefe?: number; // v18: item só de chefe (o jogador nunca tem; não entra no Arsenal)
  // rare: 0/ausente = comum, 1 = raro, 2 = lendário
}
// item já resolvido com o nível (IT('porrete:2'))
export interface ItemView extends Item {
  lvl: number;
}
export interface Chaos {
  n: string;
  f: string;
  tier: number;
  t: string;
  fx?: number; // v19: efeito com gatilho (caosFx.ts); pode ser o segundo Caos
  chefe?: string; // v19: Caos próprio deste chefe complexo
  p?: string; // v19: o efeito (PRIM) de um Caos de chefe
  a?: number[];
}
export interface DeckVar {
  d: string;
  lo: number;
  hi: number;
  cw?: number[];
}
export interface BossPhase {
  at: number;
  n: string;
  t: string;
  add?: string[];
  del?: string[];
  fx?: string;
}
export interface RivalDef {
  n: string;
  lo: number;
  hi: number;
  pow: string;
  pows: string[];
  tier?: number;
  size?: number;
  boss?: number; // 1 chefe, 2 chefe complexo
  final?: number;
  strat?: string;
  decks?: DeckVar[];
  phases?: BossPhase[];
  // v18: jeito de jogar (veja ESTILOS em data/rivais.ts) e itens próprios dos chefes
  estilo?: string;
  itens?: string[];
}
// v18: o parceiro numa dupla de rivais (os dois jogam; vale quem chegar mais perto)
export interface Parceiro {
  n: string;
  pow: string;
  pows: string[];
  tier?: number;
  lo: number;
  hi: number;
  estilo?: string;
  hand: Card[];
  grave: Card[];
  items: string[];
}
export interface Rival extends RivalDef {
  deckName?: string;
  cw?: number[];
  hand: Card[];
  grave: Card[];
  items: string[];
  start: number;
  guard: boolean;
  phase: number;
  fx: Record<string, number>;
  pile?: Card[]; // v18: monte dos chefes (compram durante a partida)
  par?: Parceiro | null; // v18: dupla de rivais
}
// nó de árvore (melhoria do Reino, habilidade de rei ou de território)
export interface SkillNode {
  n: string;
  t?: string;
  tp?: string;
  lv?: string[];
  p?: number | number[];
  max?: number;
  tier?: number;
  col?: number;
  req?: string[]; // pede todos estes
  reqAny?: string[]; // pede pelo menos um destes
  ex?: string;
  act?: number;
  k?: number; // rei (habilidades de rei)
  c?: number; // cor (habilidades de território)
  fx?: NodeFx; // efeitos simples (data/arvores.ts explica cada um)
  ef?: [string, ...(number | number[] | string)[]][]; // v22: modelos de efeito (data/arvoreTpl.ts)
  chave?: number; // v22: habilidade-chave (forte, com desvantagem)
}

export type FxKey =
  | 'mao'
  | 'desc'
  | 'rvIni'
  | 'perde'
  | 'escudo'
  | 'cura'
  | 'cobreV'
  | 'cobreIni'
  | 'marg1'
  | 'monte';
export type NodeFx = Partial<Record<FxKey, number[]>>;

// ---------- meta (fica entre as runs) ----------

export interface Preset {
  name: string;
  equip: Record<string, string[]>;
}
export interface Meta {
  ouro: number;
  reis: number[];
  rei: number | null;
  cards: Card[];
  deck: string[];
  gal: Record<string, number>;
  unl: Record<string, boolean>;
  equip: Record<string, string[]>;
  presets: (Preset | undefined)[];
  up: Record<string, number>;
  arv?: number; // versão das árvores (state.ts ARVORES)
  devolvido?: number; // ouro devolvido na última troca de árvores (aviso no balcão)
  best: number;
  runs: number;
  clean: number;
  started: boolean;
  ks: Record<string, number>;
  ars: string[] | null; // itens desbloqueados (além dos básicos), um de cada
  forja?: Record<string, number>; // nível forjado de cada item desbloqueado
  arsV?: number; // versão do Arsenal (2 = coleção de desbloqueados)
  kit: string[];
  mis: Record<string, number>;
  st: Record<string, number>;
  cmb: Record<string, number>;
  cmbEq: string[];
  conq?: number;
  // v21: Galeria de Conquistas
  cq?: Record<string, number>; // conquistas feitas
  cqPend?: string[]; // v23.1: conquistas feitas com a recompensa ainda por resgatar
  bst?: Record<string, Bestia>; // bestiário
  cv?: Record<string, number>; // Caos já vistos
  mv?: Record<string, number>; // Magias já equipadas
  vistos?: Record<string, number>; // cartões "Novo!" já vistos
  verso?: string; // verso de carta escolhido
  xp?: Record<number, number>; // v22: maestria (partidas jogadas com cada rei)
  xpV?: number;
  som?: boolean;
  capa?: string; // v25: capa do baralho escolhida para a próxima run
}

// v21: o que o bestiário sabe de um rival
export interface Bestia {
  vezes: number; // partidas contra ele
  vit: number; // vitórias sobre ele
  itens: string[]; // itens que você viu ele usar
  caos: string[]; // Caos próprios que você enfrentou
  fases: string[]; // fases que você viu
}

// ---------- run e partida ----------

export interface Use {
  peek: boolean;
  tambor: number | false;
  band: number | null;
  delta: number;
  escudo: boolean;
  amuleto: boolean;
  grito: number;
  pancada: boolean;
  disf?: number;
  fuga?: number;
  rugido?: boolean;
  marca?: number;
}
export interface RvUse {
  delta: number;
  escudo: boolean;
  peek: boolean;
  grito?: number; // v18: o rival mudou o monstro com um item
}
export interface Outcome {
  win: 'me' | 'rv' | 'tie' | 'none';
  exact: boolean;
  txt: string;
}
export interface ShopSlot {
  k: string;
  p: number;
  free?: number;
}
export interface PackOpt {
  kind: 'g' | 'm';
  id: string;
  g?: Card;
  k?: string;
}
export interface Pack {
  type: string;
  opts: PackOpt[];
  chosen: string | null;
  idx: number;
  opened?: boolean;
}
export interface GoldParts {
  v: number;
  c: number;
  d: number;
  w: number;
  b: number;
  m: number;
  h?: number; // v22: habilidades das árvores (ouro por partida vencida)
}

export interface Run {
  n: number; // número da partida (1 a 50)
  wins: number;
  bosses: number;
  coins: number;
  items: string[];
  deck: Card[];
  log: string[];
  mons: Monster[];
  won: Card[];
  unlocked: string[];
  mono: boolean;
  nextHand: number; // v24: cartas a mais na mão na próxima partida (Reforços, Farnel)
  xpIni?: number; // maestria do rei no começo da run (o fim da run mostra quanto ganhou)
  fxPartida?: string[]; // v23: itens de antes da partida que valem a partida toda (Mealheiro)
  fxProx?: string[]; // v23: os que vão valer na próxima partida
  discTot: number;
  trail?: string[];
  nodes?: string[];
  shop?: { its: ShopSlot[]; rem: number };
  ev?: string;
  endMsg?: string[];
  stolenWait?: Card[];
  cqRun?: string[]; // v23.1: conquistas feitas nesta run (o fim da run lista)
  pendingNew?: Card[];
  victory?: boolean;
  goldParts?: GoldParts;
  gain?: number;
  verso?: { t: string; v: string[] };
  tempItems?: string[];
  misDone?: string[];
  folegoUsed?: number;
  caosPrun?: number;
  // partida atual
  rv: Rival;
  reward: number;
  maxBet: number;
  bet: { v: number; c: Record<string, boolean> };
  cmbAct: Record<string, number>;
  hand: Card[];
  pile: Card[];
  grave: Card[];
  play: Card[];
  rvPlay: Card[];
  lunetas: number; // Lunetas compradas nesta run (máximo LUNETAS)
  equip: string[]; // equipáveis ativos na run ('chave:nível')
  equipNovo?: string | null; // equipável achado com as vagas cheias, esperando a troca
  fxRodada: string[]; // itens usados nesta rodada que ainda vão agir (efeitos com gatilho)
  divida?: number; // Nota Promissória: cobres a pagar na próxima loja
  presos?: { g: Card; ate: number }[]; // goblins do rival presos (Gaiola) até a rodada `ate`
  mandinga?: boolean; // o próximo item de soma do rival vale ao contrário
  cofre?: boolean; // Cofre Furado: a aposta desta partida vale o dobro
  ferra?: Monster[] | null; // Ferradura: os dois monstros para escolher
  bussola?: string | null; // Bússola Torta: a faixa do monstro nesta rodada
  teto?: number | null; // teto de cartas tiradas do rival na rodada que está se resolvendo
  tirados?: number; // quantas já saíram nessa rodada
  tetoBateu?: boolean; // algum bônus foi cortado pelo teto
  perto?: boolean; // o rival venceu a rodada por aproximação (vale para as defesas)
  uses: Record<string, number>;
  cocoon: Card[];
  cocoonEnd?: number;
  ritualBroken: number;
  head: string | null;
  lastMySum: number;
  barraca?: { of: string[]; feitas: number }; // v20: Barraca da Bruxa
  // v21: contas das façanhas (Galeria de Conquistas)
  seqCrav?: number;
  minMao?: number;
  rodPerdidas?: number;
  duplaInicio?: boolean;
  minhasSomas?: number[]; // v18: suas últimas somas na partida (o rival leitor usa)
  parPlay?: Card[]; // v18: o que o parceiro da dupla jogou
  rvVi?: boolean; // v18: a Lanterna mostrou os itens do rival nesta partida
  rvEscN?: number; // v18: eliminações que a Caipora já ignorou nesta partida
  ordemChefes?: { b: number[]; c: number[] }; // v18: a ordem dos chefes desta run
  elimRv: number;
  lostPrev: boolean;
  study: { min: number; max: number } | null;
  studied: string[];
  disc: number;
  rvEsc: boolean;
  forceNext: string | null;
  discUsed: number;
  discCards?: number;
  round: number;
  exacts: number;
  streak: number;
  lost: number;
  lostRival: number;
  chaos: string | null;
  chaos2?: string | null; // v19: segundo Caos ao mesmo tempo (rivais com Dois Caos, regiões finais)
  next2?: string | null;
  caosCor?: number; // v19: a cor sorteada por alguns Caos
  mon2?: number; // v19: o segundo monstro do Caos Dois Monstros
  next: string | null;
  guard: boolean;
  rvGuard: boolean;
  silenced: boolean;
  // rodada atual
  mon: Monster;
  ph: 'dormindo' | 'acordado' | 'fim';
  use: Use;
  rvUse: RvUse;
  out: Outcome | null;
  stun: boolean;
  rvPre: boolean;
  clin: string | null;
  clinS: string[];
  gorj: number;
  gorjP?: number; // v24: Gorjetas pagas na partida
  festa: number | null;
  gorjFree: boolean;
  cnt: { me: number; rv: number };
  intim: boolean;
  leit: { n: number; lo: number; hi: number } | null;
  mutAdj?: number;
  caosV?: Record<string, number>; // v23: números sorteados pelos Caos da rodada
  caosTxt?: Record<string, string>; // v24: o que o Caos mostrou na rodada (Cartas na Mesa...)
  caosLivre?: 'me' | 'rv' | null; // v24: Dono do Caos: quem escolhe o próximo Caos
  algema?: Card[]; // v24: carta do rival presa pela Algema nesta rodada
  capa?: string | null; // v25: capa do baralho que vale nesta run
  cacaRodada?: boolean; // v24: Caça-Chefe calou o chefe só nesta rodada
  bruxa?: number;
  aries?: boolean;
}

// ---------- tela (o que o motor pede para a tela mostrar) ----------

export type Screen =
  | 'inicio'
  | 'pacotesIniciais'
  | 'loja'
  | 'colecao'
  | 'arsenal'
  | 'galeria'
  | 'preparar'
  | 'aposta'
  | 'mesa'
  | 'vitoria'
  | 'trilha'
  | 'lojaRun'
  | 'evento'
  | 'descanso'
  | 'bruxa'
  | 'conquistas'
  | 'fim';

// Uma escolha de janela: botão (label) ou carta clicável (card / mag). Ao clicar, a tela chama
// A[a](v). `tone` muda só o visual do botão.
export interface Choice {
  a: ActName;
  v: string;
  label?: string;
  sub?: string;
  card?: Card;
  mag?: string;
  color?: number; // botão pintado com a cor do território
  tone?: 'primary' | 'ghost' | 'magic';
  off?: boolean; // desabilitado
}
// Janela aberta. As janelas comuns são só título + texto + escolhas; as especiais têm `kind` e
// a tela monta um componente próprio (regras, detalhe de carta...).
export type ModalKind = 'escolha' | 'regras' | 'carta' | 'equipar';
export interface Modal {
  kind: ModalKind;
  t: string;
  text?: string[];
  choices: Choice[];
  cardId?: string; // kind 'carta' / 'equipar'
  note?: string;
}

export interface Flow {
  scr: Screen;
  modal: Modal | null;
  modalAfter: (() => void) | null; // roda depois que a janela de um item fecha com escolha
  sel: string[]; // uids selecionados na mão
  kingPick: number;
  colTab: 'baralho' | 'fusao';
  fsel: string[]; // ids marcados para fundir/sacrificar
  msel: string[];
  multi: boolean;
  pack: Pack | null;
  pending: { kind: 'g'; g: Card } | { kind: 'm'; k: string } | null;
  novo?: string | null; // v21: cartão "Novo!" aberto (id em data/novos.ts)
  starter: { packs: Card[][]; i: number; open: boolean } | null;
  treeSel: string | null;
  shopTab: 'reis' | 'rei' | 'terr' | 'reino' | 'combos' | 'feira';
  feira?: { k: string; cards: Card[]; keep: string[] } | null; // v25: pacote da Feira aberto
  espolio?: { opts: Card[]; boss: number } | null; // v25: Espólio do rival depois da vitória
  toast: { id: number; msg: string } | null;
}
