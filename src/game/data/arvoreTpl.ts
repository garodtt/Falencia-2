// v22: modelos de efeito das habilidades novas das árvores. Cada nó novo tem `ef`: uma lista de
// [modelo, ...números]; um número pode ser uma lista (um valor por nível). O texto de cada nível
// sai daqui; o que o efeito faz fica em game/arvoreFx.ts.
export type Ef = [string, ...(number | number[] | string)[]];

const COR_N = ['Vermelhos', 'Verdes', 'Azuis', 'Amarelos'];
export const COND: Record<string, string> = {
  '': '',
  perdeu: ' se você perdeu a rodada anterior',
  r1: ' na 1ª rodada da partida',
  caos: ' com Caos na mesa',
  chefe: ' contra chefes',
  atras: ' quando você tem menos cartas que o rival',
  frente: ' quando você tem mais cartas que o rival',
  sozinho: ' quando jogado sozinho',
  tres: ' quando você joga 3 goblins',
  dupla: ' contra duplas',
  corMon: ' se o monstro tem a cor dele',
  par: ' nas rodadas pares',
};
const EV: Record<string, string> = {
  rodada: 'a cada rodada vencida',
  crava: 'a cada cravada',
  partida: 'a cada partida vencida',
  chefe: 'a cada chefe derrotado',
  perde: 'a cada rodada perdida',
  caos: 'a cada rodada vencida com Caos na mesa',
};
const ATIVA: Record<string, string> = {
  espiar: 'você vê o monstro desta rodada',
  rvMax2: 'o rival joga no máximo 2 goblins nesta rodada',
  anulaCaos: 'o Caos desta rodada é cancelado',
  compra: 'você compra 2 cartas do monte',
  recupera: '1 carta do seu cemitério volta para a mão',
  silencio: 'o rival não usa itens nesta rodada',
  atordoa: 'o rival fica atordoado nesta rodada (joga no máximo 2 goblins, sem itens)',
  corRei: 'seus goblins da cor do rei valem ±2 nesta rodada',
  // v24: ativas que mexem na regra
  trocaMonstro: 'o monstro vai para o fundo do monte e vem o próximo, que você vê',
  quebraFeitico: 'as Magias dos goblins do rival não valem nesta rodada',
  passoMarcado: 'o rival tem que jogar o mesmo número de goblins que você nesta rodada',
};

// valor do nível l (0 = primeiro) de um número que pode ser lista
export const nv = (x: number | number[] | string, l: number) =>
  Array.isArray(x) ? x[Math.min(l, x.length - 1)] : (x as number);
// quantos níveis um efeito tem (a maior lista)
export const niveisEf = (ef: Ef[]) =>
  Math.max(1, ...ef.flatMap((e) => e.slice(1).map((x) => (Array.isArray(x) ? x.length : 1))));

const vezes = (n: number) => (n === 1 ? '1× por partida' : `${n}× por partida`);

export function textoEf(e: Ef, l: number): string {
  const [t, ...a] = e;
  const v = (i: number) => nv(a[i], l);
  const s = (i: number) => String(a[i] ?? '');
  switch (t) {
    case 'somaCor':
      return `Seus goblins ${COR_N[v(0)]} valem ±${v(1)}${COND[s(2)]}`;
    case 'somaTodos':
      return `Toda jogada sua ganha ±${v(0)}${COND[s(1)]}`;
    case 'margem':
      return `Margem ±${v(0)}${COND[s(1)]}`;
    case 'cobre':
      return `+${v(1)} cobre(s) ${EV[s(0)]}`;
    case 'ouroRun':
      return `+${v(0)} de ouro no fim da run por partida vencida`;
    case 'elim':
      return `Ao vencer por aproximação, elimina ${v(0)} carta(s) a mais${COND[s(1)]}`;
    case 'roubo':
      return `Ao cravar, rouba ${v(0)} carta(s) a mais${COND[s(1)]}`;
    case 'rvItens':
      return `O rival começa cada partida com ${v(0)} item(ns) a menos`;
    case 'compra':
      return `A cada ${v(0)} rodadas, você compra 1 carta do monte`;
    case 'recupera':
      return `${vezes(v(0))}: ao ${s(1) === 'perdeu' ? 'perder' : 'vencer'} a rodada, 1 carta do cemitério volta para a mão`;
    case 'caosCancela':
      return `${vezes(v(0))}: um Caos pesado é cancelado na hora em que sai`;
    case 'escolheCaos':
      return 'Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes';
    case 'barraca':
      return `Magias na Barraca da Bruxa custam ${v(0)} cobres a menos`;
    case 'loja':
      return `Itens na loja do caminho custam ${v(0)} cobre(s) a menos`;
    case 'equipNivel':
      return 'Seus equipáveis começam a run 1 nível acima';
    case 'bestMargem':
      return `Margem ±${v(0)} contra rivais que já estão no seu bestiário`;
    case 'bestChefe':
      return `±${v(0)} na soma contra chefes que você já derrotou`;
    case 'duplaMenos':
      return `Contra duplas, o parceiro começa com ${v(0)} cartas a menos`;
    case 'espiaChance':
      return `${v(0)}% de chance de ver o monstro no começo de cada rodada`;
    case 'rvMaxAtras':
      return 'Quando você tem menos cartas que o rival, ele joga no máximo 2 goblins';
    case 'itemVitoria':
      return `${v(0)}% de chance de ganhar 1 item ao vencer uma partida`;
    case 'magiaCresce':
      return `Magias que crescem crescem +${v(0)} a mais`;
    case 'fx':
      return FX_TXT[s(0)] ? FX_TXT[s(0)](v(1)) : '';
    case 'ativa':
      return `Ativa, ${vezes(v(1))}: ${ATIVA[s(0)]}`;
    // desvantagens (habilidades-chave)
    case 'semDescarte':
      return 'Custo: você não descarta';
    case 'maoMenos':
      return `Custo: começa cada partida com ${v(0)} carta(s) a menos`;
    case 'rvMais':
      return `Custo: o rival começa cada partida com ${v(0)} carta(s) a mais`;
    case 'semItensRev':
      return 'Custo: você não usa itens depois da revelação';
    case 'cobreMenos':
      return `Custo: −${v(0)} cobres a cada partida vencida`;
    case 'perdeMais':
      return `Custo: ao perder a rodada, perde ${v(0)} carta a mais`;
  }
  return '';
}
const FX_TXT: Record<string, (v: number) => string> = {
  mao: (v) => `+${v} carta(s) na mão no começo da partida`,
  desc: (v) => `+${v} descarte(s) por partida`,
  rvIni: (v) => `O rival começa a partida com ${v} carta(s) a menos`,
  perde: (v) => `${vezes(v)}: ao perder por aproximação, perde 1 carta a menos`,
  escudo: (v) => `${vezes(v)}: quando o rival crava, ele rouba 1 carta a menos`,
  cura: (v) => `${vezes(v)}: ao perder a rodada, 1 goblin que você jogou volta para a mão`,
  cobreV: (v) => `+${v} cobre(s) por rodada vencida`,
  cobreIni: (v) => `Começa a run com +${v} cobres`,
};
// o texto de cada nível de um nó com `ef`
export const textosNo = (ef: Ef[]) =>
  Array.from(
    { length: niveisEf(ef) },
    (_, l) =>
      ef
        .map((e) => textoEf(e, l))
        .filter(Boolean)
        .join('. ') + '.',
  );
