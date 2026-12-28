// Manual completo do jogo, gerado dos dados do código (o mesmo que o jogo usa). Sai em HTML, que o
// Google Drive converte num Google Doc com títulos e tabelas.
//   node ferramentas/manual.ts [saida.html]
import { writeFileSync } from 'node:fs';
import {
  CAPAS,
  CARIMBOS,
  ENXUTO,
  FEIRA,
  FEIRA_CARTAS,
  FEIRA_FICA,
  FERREIRO,
  TALHA_COLAR,
  TALHA_PARTIR,
  TINTA,
  VIDRO_QUEBRA,
  marcasPara,
} from '../src/game/data/baralho.ts';
import {
  BOLSA,
  CONDS,
  COR,
  CURSE,
  FORJA,
  GENTLE,
  LUNETAS,
  MAO_FOLGA,
  OURO_COBRE_MAX,
  OURO_COBRE_VITORIA,
  PHASE,
  RAR,
  REGIOES,
  SACR,
  SLOTS,
  TETO_CRAVA,
  TETO_PERTO,
  TR,
  TRAITS,
  TRN,
  XTR,
  GORJ_PARTIDA,
} from '../src/game/data/base.ts';
import { CHAOS, CK, caosDoChefe } from '../src/game/data/caos.ts';
import { CONQ, CONQ_CATS, TEMAS_NOVOS, VERSOS } from '../src/game/data/conquistas.ts';
import { GLOSS } from '../src/game/data/glossario.ts';
import { ITEMS, ITENS_BASE, LEND_P } from '../src/game/data/itens.ts';
import { MAG, MK } from '../src/game/data/magias.ts';
import { KINGS } from '../src/game/data/reis.ts';
import { BOSSB, BOSSC, ESTILOS, EXTRA, FINAL, RIV } from '../src/game/data/rivais.ts';
import { KSK, PTS_REINO, PTS_TERR, RAMOS, TSK, UPS, XP_REI } from '../src/game/data/arvores.ts';
import { COMBOS, CMK } from '../src/game/combos.ts';
import { nomeRec } from '../src/game/conquistas.ts';
import { rp } from '../src/game/meta.ts';
import { MAO_RIVAL, PRESSAO, VETERANO, maoRival } from '../src/game/rival.ts';
import type { RivalDef, SkillNode } from '../src/game/types.ts';

const out = process.argv[2] || 'docs/manual.html';
const esc = (s: unknown) =>
  `${(s as string | number | undefined) ?? ''}`
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
const H: string[] = [];
const h1 = (t: string) => H.push(`<h1>${esc(t)}</h1>`);
const h2 = (t: string) => H.push(`<h2>${esc(t)}</h2>`);
const h3 = (t: string) => H.push(`<h3>${esc(t)}</h3>`);
// texto com **negrito** simples
const inl = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const p = (t: string) => H.push(`<p>${inl(t)}</p>`);
const ul = (xs: string[]) => H.push(`<ul>${xs.map((x) => `<li>${inl(x)}</li>`).join('')}</ul>`);
const ol = (xs: string[]) => H.push(`<ol>${xs.map((x) => `<li>${inl(x)}</li>`).join('')}</ol>`);
const table = (head: string[], rows: unknown[][]) =>
  H.push(
    `<table border="1" cellpadding="4" cellspacing="0" style="border-collapse:collapse"><tr>${head
      .map((x) => `<th bgcolor="#e8e2d4" align="left"><b>${esc(x)}</b></th>`)
      .join('')}</tr>${rows
      .map(
        (r) =>
          `<tr>${r.map((c) => `<td valign="top">${inl(`${(c as string | number | undefined) ?? ''}`)}</td>`).join('')}</tr>`,
      )
      .join('')}</table><p></p>`,
  );
const niveis = (lv?: string[]) =>
  !lv || !lv.length
    ? ''
    : lv.length === 1
      ? lv[0]
      : lv.map((t, i) => `Nv ${i + 1}: ${t}`).join(' | ');
const MOMENTO: Record<string, string> = {
  D: '☾ Monstro dormindo',
  A: '☀ Monstro acordado',
  P: 'Antes da partida',
  R: 'Reação (automático)',
};
const RAR_IT = ['Comum', 'Raro', 'Lendário'];
const PESO = ['', 'Leve', 'Médio', 'Pesado'];
const trTxt = (v: number) =>
  TRAITS.filter((t) => TR(v) & t)
    .map((t) => TRN[t])
    .join(' e ');

// ===================== capa =====================
h1('Falência: Goblins, manual completo');
p(
  'Versão 25, dezembro de 2026. Jogue no navegador em https://garodtt.github.io/Falencia-2/ (computador ou celular). Este manual descreve todas as regras e traz a lista completa do conteúdo do jogo: reis, goblins, Magias, itens, Caos, rivais, chefes, árvores de habilidade e conquistas. As tabelas são geradas direto dos dados do jogo, então os números e textos são os que valem na versão 25.',
);
p('Conteúdo do manual:');
ol([
  'Visão geral',
  'Regras da partida',
  'A run e a jornada',
  'Reis',
  'Baralho, goblins e coleção',
  'Magias (lista completa)',
  'Itens (lista completa)',
  'Caos (lista completa)',
  'Rivais e chefes (lista completa)',
  'Árvores de habilidade (lista completa)',
  'Conquistas e recompensas (lista completa)',
  'Glossário',
  'Balanço e robôs de teste',
  'Histórico das versões',
]);

// ===================== 1 =====================
h1('1. Visão geral');
p(
  'Falência: Goblins é um roguelike de cartas para um jogador, feito a partir do Falência, o jogo de mesa. A identidade é a da literatura de cordel: cartas de papel, retratos em xilogravura, carimbos e folhetos sobre uma mesa escura.',
);
ul([
  '**Run:** uma tentativa de atravessar a jornada de 50 partidas até o trono do Rei Falido. Perder uma partida encerra a run.',
  '**Partida:** um duelo contra um rival. Quem fica sem cartas na mão vai à falência e perde.',
  '**Rodada:** cada lance da partida. Um monstro com número escondido aparece, os dois jogam goblins, e quem somar mais perto do número vence.',
  '**Progressão:** o que você conquista fica de uma run para a outra: reis, habilidades das árvores, goblins da coleção, Magias da Galeria, itens liberados no Arsenal, conquistas, temas e versos de carta.',
  '**Duas moedas:** cobres, ganhos e gastos durante a run (zeram no fim), e ouro, ganho no fim da run e gasto na loja do início.',
]);
table(
  ['Conteúdo', 'Quantidade'],
  [
    ['Partidas na jornada', 50],
    ['Reis', KINGS.length],
    ['Rivais comuns', RIV.length],
    ['Chefes', BOSSB.length],
    ['Chefes complexos', BOSSC.length],
    ['Chefe final', 1],
    ['Magias', MK.length],
    ['Itens do jogador', Object.values(ITEMS).filter((i) => !i.chefe).length],
    ['Itens só de chefe', Object.values(ITEMS).filter((i) => i.chefe).length],
    ['Caos comuns', CK.length],
    ['Caos de chefe complexo', Object.values(CHAOS).filter((c) => c.chefe).length],
    ['Habilidades nas árvores dos reis', Object.keys(KSK).length],
    ['Habilidades nas árvores dos territórios', Object.keys(TSK).length],
    ['Melhorias da Árvore do Reino', Object.keys(UPS).length],
    ['Estandartes (combos)', CMK.length],
    ['Conquistas', CONQ.length],
    ['Pacotes da Feira', Object.keys(FEIRA).length],
    ['Carimbos', Object.keys(CARIMBOS).length],
    ['Capas do baralho', Object.keys(CAPAS).length],
  ],
);

// ===================== 2 =====================
h1('2. Regras da partida');
h2('O goblin');
p(
  'Cada carta é um goblin com um número de 1 a 20, uma cor (o território: Vermelho, Verde, Azul ou Amarelo), uma raridade e características. As características vêm do número: o goblin n e o goblin 21 − n têm as mesmas. Raridades mais altas ganham características extras sorteadas e slots de Magia.',
);
table(
  ['Número', 'Características impressas'],
  Array.from({ length: 10 }, (_, i) => [`${i + 1} e ${20 - i}`, trTxt(i + 1)]),
);
p(
  `As seis características: ${TRAITS.map((t) => TRN[t]).join(', ')}. Algumas Magias, itens, Caos e passivas de monstro olham para elas.`,
);
h2('Começo da partida');
ul([
  'O baralho da run é embaralhado. A mão começa com as cartas do rival mais uma folga, que diminui ao longo da jornada (tabela abaixo), mais os bônus de mão (melhoria Mão maior, Capa Enxuta, itens Reforços e Farnel). O resto vai para o monte.',
  '**Descartes:** 2 por partida, mais os bônus (melhoria Descarte extra, 14 ou mais goblins da mesma cor, baralho enxuto de 12 ou menos, itens). Cada descarte troca 1 ou 2 cartas da mão por cartas do monte; as descartadas vão para o cemitério.',
  'A primeira rodada não tem Caos.',
]);
table(
  ['Partidas', 'Folga da sua mão sobre a do rival'],
  MAO_FOLGA.map(([ate, f], i) => [
    `${i ? MAO_FOLGA[i - 1][0] + 1 : 1} a ${ate}`,
    (f > 0 ? '+' : '') + f,
  ]),
);
h2('A rodada, passo a passo');
ol([
  '**Início:** o Caos sorteado no fim da rodada anterior passa a valer. Um monstro é puxado virado para baixo. Habilidades de começo de rodada acontecem (Brotar, Atordoar, poderes do rival).',
  '**☾ Monstro dormindo:** você escolhe cartas e pode descartar, usar itens ☾ e habilidades ativas, e então joga de 1 a 3 goblins (até 4 com Tambor de Guerra; o estandarte Baixinhos deixa jogar 5).',
  '**O rival escolhe** a jogada em segredo. Só espia o monstro quem tem esse poder.',
  '**☀ Monstro acordado:** o número aparece. Efeitos de revelação acontecem, o rival pode usar 1 item, e você usa itens ☀ vendo a conta ao vivo (e a Gorjeta, com a Dente-de-Ouro).',
  '**Resolver:** quem ficou mais perto vence; o resultado é aplicado.',
  '**Fim:** o próximo Caos é sorteado. Mão vazia encerra a partida.',
]);
h2('Como a conta é feita');
ul([
  '**Valor do goblin:** o número, mudado pelas Magias (Força +2, Leveza −2, Coringa escolhe o melhor, Vidro dobra...) e pelos Caos.',
  '**Bônus ±N:** quando uma Magia, item ou habilidade dá ±N, o jogo usa +N ou −N, o que deixar a soma mais perto do monstro.',
  '**Soma:** valores dos goblins jogados mais os itens de soma da rodada.',
  '**Alvo:** o número do monstro, mudado por Caos (Gigante, Anão, Mutante...) e poderes de rival.',
  '**Margem:** com margem ±1, ficar a 1 do alvo conta como acertar. Goblin da cor do monstro dá ±1; a Lente de Vidro, Magias (Faro, Mira, Mira Perfeita), estandartes de cor e itens dão mais. Vale a maior margem.',
  '**Distância:** |soma − alvo| − margem (no mínimo 0). Distância 0 é cravar.',
  '**Vencedor:** menor distância. Distâncias iguais: ninguém vence, salvo Caos e Magias que mudam o empate.',
]);
h2('Resultado da rodada');
table(
  ['Situação', 'O que acontece'],
  [
    ['Você crava', 'Rouba 2 cartas aleatórias do rival (bônus somam, até o teto)'],
    ['Você chega mais perto', 'Elimina 1 carta aleatória do rival (até o teto)'],
    ['Rival crava', 'Rouba 2 cartas suas (Assassinos: 3)'],
    ['Rival chega mais perto', 'Elimina 1 carta sua (Bando: 2)'],
    ['Empate', 'Ninguém perde cartas'],
    [
      'Vencedor da rodada',
      'As cartas jogadas voltam para a mão e ganha 1 item, se couber na Bolsa',
    ],
    ['Perdedor da rodada', 'As cartas jogadas vão para o cemitério (salvo proteções)'],
  ],
);
ul([
  `**Teto da rodada:** você tira no máximo ${TETO_CRAVA} cartas do rival cravando e ${TETO_PERTO} chegando mais perto (roubo e eliminação somados, além das cartas que ele jogou e perdeu). Da partida 21 em diante, o teto cai 1. O rival não tem teto.`,
  '**Goblins roubados:** entram no seu baralho até o fim da run (com a marca de roubado). Se o baralho estiver cheio, você pode trocar por uma carta sua só naquela run.',
  '**Fim da partida:** quem fica com a mão vazia perde. Vencendo, todas as suas cartas perdidas voltam para o baralho.',
]);
h2('Passivas do monstro');
p(
  'Alguns números de monstro trazem uma passiva: os goblins com a característica dela valem 0 naquela rodada.',
);
table(
  ['Monstro', 'Goblins que valem 0'],
  Object.entries(CURSE).map(([v, t]) => [v, TRN[t]]),
);

// ===================== 3 =====================
h1('3. A run e a jornada');
h2('Regiões');
table(
  ['Partidas', 'Região', 'O que muda'],
  REGIOES.map(([, n, d]) => [
    d,
    n,
    n === 'Reino'
      ? 'Começo da jornada; Caos leves nas primeiras partidas'
      : n === 'Fronteira'
        ? 'O teto da rodada cai 1'
        : n === 'Trono do Rei Falido'
          ? 'A batalha final; vencer conclui a run com +150 de ouro'
          : 'Rivais mais duros pela pressão da jornada',
  ]),
);
h2('Quem você enfrenta');
table(
  ['Tipo', 'Quando aparece', 'Mão'],
  [
    [
      'Rival comum',
      'Partidas que não são de chefe',
      `${MAO_RIVAL.comum.join(', ')} cartas (níveis 0 a 3)`,
    ],
    [
      'Dupla de rivais',
      '1 em cada 5 partidas comuns, da 6 em diante',
      'A mão é dividida entre os dois; vale quem chegar mais perto',
    ],
    ['Chefe', 'Partidas 5, 15, 25, 35 e 45', `${MAO_RIVAL.chefe} cartas (2 no monte)`],
    ['Chefe complexo', 'Partidas 10, 20, 30 e 40', `${MAO_RIVAL.complexo} cartas (2 no monte)`],
    ['O Rei Falido', 'Partida 50', `${maoRival(FINAL)} cartas, 3 fases`],
  ],
);
p(
  'A ordem dos chefes é sorteada a cada run; o da partida 5 é sempre um dos mais leves. O nível dos rivais comuns sobe com a partida.',
);
h2('Pressão da jornada');
p(
  'A dificuldade da jornada vem das mecânicas, não do tamanho da mão. A cada 5 partidas, todos os rivais (comuns e chefes) ganham um poder:',
);
table(
  ['Desde a partida', 'Poder', 'Efeito'],
  PRESSAO.map(([n, k, t]) => [n, k[0].toUpperCase() + k.slice(1), t]),
);
p(
  `**Veterano:** os rivais comuns ganham um poder extra sorteado nas partidas ${VETERANO.join(', ')} (até ${VETERANO.length}). Os poderes de veterano estão na seção de rivais.`,
);
h2('A trilha entre as partidas');
table(
  ['Parada', 'O que tem'],
  [
    [
      'Loja do caminho',
      'Itens à venda com cobres; tirar 1 goblin do baralho da run (4 cobres, +2 a cada vez; o baralho fica com pelo menos 10). A Luneta só se compra aqui.',
    ],
    [
      'Evento',
      'Cobres, pacote esquecido, ladrões que levam 1 goblin até o fim da run, baú com 1 item, dados',
    ],
    ['Acampamento', '1 item ou 3 cobres'],
    [
      'Barraca da Bruxa',
      '3 Magias: compra por 6 + 4 por raridade, ou troca uma Magia sua; até 2 negócios por visita',
    ],
    ['Caminho do chefe', 'Antes das partidas 5, 10, 15...: é o único caminho'],
  ],
);
h2('Apostas');
ul([
  'Antes de cada partida você pode apostar cobres. Recompensa da partida: 4 + número da partida (+6 contra chefe, +12 contra chefe complexo). Aposta máxima: 2 + metade da partida (+3 contra chefes).',
  'Dá para somar condições à aposta. Vencendo e cumprindo, você recebe a recompensa, a aposta de volta, mais 2 vezes a aposta e +1 por condição. Vencendo sem cumprir, a aposta se perde e a recompensa cai 1 por condição.',
]);
table(
  ['Condição', 'Texto'],
  Object.values(CONDS).map((t, i) => [i + 1, t]),
);
h2('Pacotes da run');
ul([
  'Todo pacote traz 3 opções e você escolhe 1 (ou recusa). Pode ser de goblins, de Magias ou misto.',
  'Chefes sempre deixam pacote. Rivais comuns só com a melhoria Pacote em rival comum (5%, 10%, 15%). O evento Pacote esquecido também dá um.',
  'Goblin escolhido entra no baralho da run e é seu depois dela; Magia escolhida entra na Galeria na hora.',
]);
table(
  ['Partidas', ...RAR],
  PHASE.map((r, i) => [
    ['1 a 9', '10 a 19', '20 a 29', '30 em diante'][i],
    ...r.map((x) => `${x}%`),
  ]),
);
h2('Fim da run');
table(
  ['Parte', 'Ouro'],
  [
    [
      'Cobres que sobram',
      `1 a cada 4, até ${OURO_COBRE_MAX}, e no máximo ${OURO_COBRE_VITORIA} por partida vencida`,
    ],
    ['Vitórias', '6 por partida vencida'],
    ['Chefes', '20 por chefe derrotado'],
    ['Conquistar o Trono', '+150'],
    ['Rainha Dente-de-Ouro', 'Os cobres que sobram rendem de novo, até 30'],
    ['Melhorias Tesouro e Cofre Real', 'Bônus em porcentagem sobre o total'],
  ],
);
ul([
  'As Magias voltam para a Galeria. Goblins novos (pacotes de chefe, Espólio de chefe) vão para a Mochila; com a Mochila cheia, você sacrifica um ou descarta o novo.',
  'Goblins roubados e cartas de Espólio de rival comum somem.',
  'As conquistas feitas na run ficam esperando o resgate na Galeria de Conquistas.',
]);

// ===================== 4 =====================
h1('4. Reis');
p(
  'Você escolhe um rei antes da run; o primeiro é de graça, os outros custam 60 de ouro na loja do início. Cada rei tem a cor do seu território, uma habilidade própria, uma árvore de habilidades e a árvore do território.',
);
table(
  ['Rei', 'Território', 'Habilidade', 'Descrição completa'],
  KINGS.map((k) => [k.nome, COR[k.cor], k.hab, k.txt]),
);
p(
  `**Gorjeta (Dente-de-Ouro):** paga 1 cobre para mudar a soma em ±1 depois da revelação, 1 vez por rodada e até ${GORJ_PARTIDA} por partida.`,
);

// ===================== 5 =====================
h1('5. Baralho, goblins e coleção');
h2('Novo jogo e coleção');
ul([
  'No primeiro jogo você abre 4 pacotes de 5 goblins: 20 goblins Básicos, de 1 a 20, com cores sorteadas.',
  '**Baralho:** até 20 goblins (mais com a melhoria Baralho maior), com pelo menos 10. É o que vai para a run.',
  '**Mochila:** os goblins que não estão no baralho. Começa com 20 vagas e cresce 10 por nível da melhoria.',
  '**Preparar run:** monte o baralho, equipe Magias nos goblins com slots, escolha os equipáveis e a capa do baralho. Dá para salvar predefinições de Magias.',
]);
h2('Raridades');
table(
  [
    'Raridade',
    'Slots de Magia',
    'Características extras',
    'Ouro no sacrifício',
    'Marcas para subir (veterano)',
  ],
  RAR.map((r, i) => [r, SLOTS[i], XTR[i], SACR[i], i < 4 ? marcasPara(i) : '—']),
);
h2('Feira (loja do início)');
p(
  `Cada pacote traz ${FEIRA_CARTAS} goblins e você fica com até ${FEIRA_FICA}, que vão para a Mochila (precisa de ${FEIRA_FICA} vagas livres).`,
);
table(
  ['Pacote', 'Preço (ouro)', 'O que traz', ...RAR],
  Object.values(FEIRA).map((f) => [f.n, f.p, f.t, ...f.rar.map((x) => `${x}%`)]),
);
h2('Espólio do rival');
ul([
  'Depois de cada partida vencida (menos a final), você pode levar 1 de 3 cartas do baralho do rival (mão, cemitério e monte, sem repetir). As cartas vêm sem as Magias do rival.',
  'Carta de rival comum: fica no seu baralho só até o fim da run. Com o baralho cheio, espera a troca na tela de vitória, como um goblin roubado.',
  'Carta de chefe: entra no baralho da run e, no fim, vai para a Mochila para sempre. Com o baralho cheio, abre a troca.',
]);
h2('Forja de goblins (Baú)');
table(
  ['Ferramenta', 'O que faz', 'Preço (ouro)'],
  [
    [
      'Fundir',
      '2 ou mais goblins da mesma raridade viram um, com a média dos números arredondada para cima; você escolhe a cor',
      '—',
    ],
    ['Sacrificar', 'O goblin vira ouro (tabela de raridades)', '—'],
    ['Molde', 'Copia um goblin como Básico', '12'],
    [
      'Ferreiro',
      '+1 ou −1 no número (de 1 a 20); as características passam a ser as do número novo',
      FERREIRO.map((x, i) => `${RAR[i]} ${x}`).join(', '),
    ],
    ['Tinturaria', 'Troca a cor', TINTA.map((x, i) => `${RAR[i]} ${x}`).join(', ')],
    [
      'Talhador: partir',
      'Parte um goblin em dois (o 12 vira 5 e 7); cada metade sai uma raridade abaixo, sem Magias nem carimbo; precisa de 1 vaga na Mochila',
      TALHA_PARTIR,
    ],
    [
      'Talhador: colar',
      'Cola dois goblins num só (soma até 20), com a cor e o carimbo do primeiro marcado e a maior raridade',
      TALHA_COLAR,
    ],
    ['Carimbo', 'Marca o goblin para sempre (tabela abaixo)', 'por carimbo'],
  ],
);
h2('Carimbos');
p(
  `Um por goblin. O selo aparece ao lado do número. O Vidro quebra em ${Math.round(VIDRO_QUEBRA * 100)}% das rodadas em que o goblin foi jogado.`,
);
table(
  ['Carimbo', 'Efeito', 'Preço (ouro)'],
  Object.values(CARIMBOS).map((c) => [c.n, c.t, c.p]),
);
h2('Capas do baralho');
p(
  'Uma regra para a run inteira, escolhida na tela de preparar a run. Só vale se o baralho cumprir a condição quando a run começa. Cada capa é liberada por uma façanha da Galeria de Conquistas.',
);
table(
  ['Capa', 'Condição', 'Efeito', 'Liberada por'],
  Object.values(CAPAS).map((c) => [
    c.n,
    c.c || 'nenhuma',
    c.t,
    CONQ.find((q) => q.id === c.cq)?.n || c.cq,
  ]),
);
h2('Estandartes (combos)');
p(
  'Comprados na loja do início e colocados na mesa de combos (1 vaga, mais com a melhoria). Valem a run inteira se o baralho cumprir a condição.',
);
table(
  ['Estandarte', 'Preço (ouro)', 'Condição do baralho', 'Efeito'],
  CMK.map((k) => [COMBOS[k].n, COMBOS[k].p, COMBOS[k].c, COMBOS[k].t]),
);
h2('Outras regras do baralho');
ul([
  `**Baralho enxuto:** com ${ENXUTO} goblins ou menos no baralho da run, +1 descarte por partida.`,
  '**Goblin veterano:** cada cravada com o goblin jogado dá uma marca. Com marcas suficientes (tabela de raridades) ele sobe de raridade na coleção, para sempre, e ganha as características extras da raridade nova. Cartas roubadas e temporárias não marcam.',
  '**Clã:** 14 ou mais goblins da mesma cor dão +1 descarte por partida.',
]);

// ===================== 6 =====================
h1('6. Magias');
ul([
  '**O que é:** um efeito preso a um goblin, que vale sempre que ele é jogado (ou enquanto está na mão, quando o texto diz). Fica no goblin a run inteira e volta para a Galeria no fim.',
  '**Slots:** cada raridade tem um número de slots. Magias grandes ocupam 2.',
  '**Galeria:** a coleção de todas as Magias que você ganhou; cada cópia só pode estar num goblin por vez.',
  '**Níveis:** algumas Magias sobem para II e III juntando cópias iguais no mesmo goblin, sem ocupar slot.',
  '**Crescimento:** algumas guardam o que cresceram na carta até o fim da run.',
  '**Amaldiçoadas:** fortes, com um custo escrito.',
  '**Únicas:** só uma por run.',
  '**Desafio:** algumas só são liberadas cumprindo um desafio; depois aparecem em pacotes.',
  '**De onde vêm:** pacotes da run, Barraca da Bruxa, conquistas.',
]);
for (let r = 0; r <= 4; r++) {
  const ks = MK.filter((k) => MAG[k].r === r);
  h2(`Magias ${RAR[r].toLowerCase()}s (${ks.length})`);
  table(
    ['Magia', 'Tipo', 'Efeito', 'Observações'],
    ks.map((k) => {
      const m = MAG[k];
      const obs = [
        m.slots === 2 ? 'ocupa 2 slots' : '',
        m.maldita ? 'amaldiçoada' : '',
        m.unica ? 'única' : '',
        m.cresce ? 'cresce na run' : '',
        m.nivel ? 'sobe de nível com cópias' : '',
        m.d ? `liberada pelo desafio: ${m.d}` : '',
      ]
        .filter(Boolean)
        .join('; ');
      return [m.n, m.tipo || '—', m.t, obs];
    }),
  );
}

// ===================== 7 =====================
h1('7. Itens');
ul([
  '**Bolsa:** guarda os itens da run. Vagas por nível da melhoria: ' + BOLSA.join(', ') + '.',
  '**Momento de uso:** ☾ com o monstro dormindo (antes de jogar), ☀ com o monstro acordado (vendo a conta), antes da partida, ou reação (automático).',
  '**Tipos:** consumível (some ao usar), com cargas (2 ou 3 usos), equipável (fica a run toda numa vaga própria, 1 vaga e até 4 com melhoria) e amaldiçoado (forte, com custo).',
  `**Raridade:** comum, raro e lendário (lendários saem em ${Math.round(LEND_P * 100)}% dos sorteios quando liberados).`,
  `**Arsenal:** a coleção de itens liberados. Só o que está liberado aparece em lojas, baús e recompensas. A forja do Arsenal sobe o nível de um item (${FORJA.slice(1).join(' e ')} de ouro para os níveis II e III).`,
  `**Itens básicos (liberados desde o começo):** ${ITENS_BASE.map((k) => ITEMS[k].n).join(', ')}.`,
  `**Luneta:** o item de espiar o monstro; só se compra na loja do caminho, até ${LUNETAS} por run.`,
  'O rival usa itens do mesmo catálogo, escondidos (você só vê quantos tem).',
]);
const linhaItem = (k: string) => {
  const it = ITEMS[k];
  const tipo = [
    it.tipo === 'equip'
      ? 'Equipável'
      : it.cargas
        ? `Cargas (${it.cargas.join('/')})`
        : 'Consumível',
    it.maldito ? 'amaldiçoado' : '',
    it.loja ? 'só na loja' : '',
    it.temp ? 'temporário' : '',
  ]
    .filter(Boolean)
    .join(', ');
  return [
    it.n,
    MOMENTO[it.w] || it.w,
    tipo,
    it.fam || '—',
    RAR_IT[it.rare || 0],
    it.p,
    it.lv && it.lv.length > 1 ? niveis(it.lv) : it.t,
  ];
};
const IKS = Object.keys(ITEMS).filter((k) => !ITEMS[k].chefe);
for (const [nome, f] of [
  ['Itens de usar', (k: string) => ITEMS[k].tipo !== 'equip'],
  ['Equipáveis', (k: string) => ITEMS[k].tipo === 'equip'],
] as const) {
  const ks = IKS.filter(f).sort(
    (a, b) => (ITEMS[a].rare || 0) - (ITEMS[b].rare || 0) || ITEMS[a].n.localeCompare(ITEMS[b].n),
  );
  h2(`${nome} (${ks.length})`);
  table(
    ['Item', 'Quando', 'Tipo', 'Família', 'Raridade', 'Preço (cobres)', 'Efeito'],
    ks.map(linhaItem),
  );
}
const CKS = Object.keys(ITEMS).filter((k) => ITEMS[k].chefe);
h2(`Itens só de chefe (${CKS.length})`);
const donoItem = (k: string) =>
  [...BOSSB, ...BOSSC, FINAL]
    .filter((b) => (b.itens || []).includes(k))
    .map((b) => b.n)
    .join(', ');
table(
  ['Item', 'Quando', 'Chefe', 'Efeito'],
  CKS.map((k) => [ITEMS[k].n, MOMENTO[ITEMS[k].w] || ITEMS[k].w, donoItem(k) || '—', ITEMS[k].t]),
);

// ===================== 8 =====================
h1('8. Caos');
ul([
  '**O que é:** uma regra que muda uma rodada. É sorteado no fim de cada rodada e vale na seguinte; a primeira rodada da partida não tem Caos.',
  `**Peso:** Leve, Médio ou Pesado. Nas partidas 1 a 3 só saem Caos leves e gentis (${GENTLE.map((k) => CHAOS[k].n).join(', ')}); até a 5, só Leves; até a 14, Leves e Médios; depois, todos.`,
  '**Escolher entre 2:** da partida 4 em diante, em 1 de cada 4 rodadas saem 2 Caos. Você escolhe; se o rival tiver mais cartas na mão, ele escolhe (e fica com o mais pesado).',
  '**Dois Caos:** alguns rivais (e todos da partida 46 em diante) trazem um segundo Caos ao mesmo tempo.',
  '**Caos de chefe complexo:** metade dos Caos das partidas contra um chefe complexo sai da lista própria dele (10 por chefe).',
  '**Famílias:** Dinâmica (muda o jeito de jogar), Monstro (mexe no alvo), Disputa (muda quem vence) e Espólio (muda o que se ganha e perde).',
]);
for (const fam of ['Dinâmica', 'Monstro', 'Disputa', 'Espólio']) {
  const ks = CK.filter((k) => CHAOS[k].f === fam).sort(
    (a, b) => CHAOS[a].tier - CHAOS[b].tier || CHAOS[a].n.localeCompare(CHAOS[b].n),
  );
  h2(`Caos de ${fam} (${ks.length})`);
  table(
    ['Caos', 'Peso', 'Efeito'],
    ks.map((k) => [CHAOS[k].n, PESO[CHAOS[k].tier], CHAOS[k].t]),
  );
}
h2('Caos dos chefes complexos');
for (const b of BOSSC) {
  const cs = caosDoChefe(b.n);
  if (!cs.length) continue;
  h3(b.n);
  table(
    ['Caos', 'Efeito'],
    cs.map((k) => [CHAOS[k].n, CHAOS[k].t]),
  );
}

// ===================== 9 =====================
h1('9. Rivais e chefes');
h2('Jeitos de jogar');
table(
  ['Jeito', 'Como joga'],
  Object.values(ESTILOS).map((e) => [e.n, e.t]),
);
h2('Mão do rival');
ul([
  `Rival comum: ${MAO_RIVAL.comum.map((x, i) => `nível ${i}, ${x} cartas`).join('; ')}.`,
  `Chefe: ${MAO_RIVAL.chefe} cartas; chefe complexo e Rei Falido: ${MAO_RIVAL.complexo}. Os chefes guardam 2 no monte e compram quando a mão esvazia.`,
  'O ajuste próprio de alguns rivais (como as Lesmas, que começam com 2 a menos) conta por cima, até 12.',
]);
const est = (r: RivalDef) => (r.estilo ? ESTILOS[r.estilo]?.n || r.estilo : '—');
h2(`Rivais comuns (${RIV.length})`);
table(
  ['Rival', 'Nível', 'Mão', 'Números do baralho', 'Jeito', 'Poder'],
  RIV.slice()
    .sort((a, b) => (a.tier || 0) - (b.tier || 0))
    .map((r) => [r.n, r.tier || 0, maoRival(r), `${r.lo} a ${r.hi}`, est(r), r.pow]),
);
const fases = (r: RivalDef) =>
  (r.phases || [])
    .map((f) => `${f.n} (com ${Math.round(f.at * 100)}% das cartas perdidas): ${f.t}`)
    .join(' | ');
const baralhos = (r: RivalDef) =>
  (r.decks || []).map((d) => `${d.d} (${d.lo} a ${d.hi})`).join(', ');
const itensDe = (r: RivalDef) => (r.itens || []).map((k) => ITEMS[k]?.n || k).join(', ');
h2(`Chefes (${BOSSB.length})`);
table(
  ['Chefe', 'Jeito', 'Poder', 'Baralhos', 'Fases', 'Itens próprios'],
  BOSSB.map((r) => [r.n, est(r), r.pow, baralhos(r), fases(r), itensDe(r)]),
);
h2(`Chefes complexos (${BOSSC.length})`);
table(
  ['Chefe', 'Jeito', 'Poder', 'Baralhos', 'Fases', 'Itens próprios'],
  BOSSC.map((r) => [r.n, est(r), r.pow, baralhos(r), fases(r), itensDe(r)]),
);
h2('O Rei Falido (partida 50)');
table(
  ['Chefe', 'Jeito', 'Poder', 'Baralhos', 'Fases', 'Itens próprios'],
  [[FINAL.n, est(FINAL), FINAL.pow, baralhos(FINAL), fases(FINAL), itensDe(FINAL)]],
);
h2('Poderes de veterano');
table(
  ['Poder', 'Efeito'],
  Object.entries(EXTRA).map(([k, t]) => [k[0].toUpperCase() + k.slice(1), t]),
);

// ===================== 10 =====================
h1('10. Árvores de habilidade');
ul([
  '**Três árvores para cada rei:** a árvore do rei (só dele), a do território da cor dele e a Árvore do Reino, que vale para todos os reis.',
  '**Andares e ramos:** cada árvore tem 4 ramos com nome e até 8 andares. Uma habilidade pede as anteriores do ramo (coluna Requisitos).',
  `**Maestria (árvore do rei):** os andares abrem com as partidas jogadas com aquele rei: ${XP_REI.slice(
    2,
  )
    .map((x, i) => `andar ${i + 2}, ${x}`)
    .join('; ')}.`,
  `**Território e Reino:** os andares abrem com os pontos já gastos na mesma árvore. Território: ${PTS_TERR.slice(
    2,
  )
    .map((x, i) => `andar ${i + 2}, ${x}`)
    .join('; ')}. Reino: ${PTS_REINO.slice(2)
    .map((x, i) => `andar ${i + 2}, ${x}`)
    .join('; ')}.`,
  '**Preço:** em ouro, por nível. Fora da run, dá para devolver qualquer nível com o ouro todo de volta (do último para o primeiro, se nada depender dele).',
  '**Escolha exclusiva:** algumas habilidades excluem outra (coluna Observações). **Habilidade-chave:** forte, com uma desvantagem escrita. **Ativa:** você usa na mesa, com usos por partida.',
]);
const nomeNo = (id: string) => (KSK[id] || TSK[id] || UPS[id])?.n || id;
const linhaNo = (id: string, n: SkillNode, ramos: string[]) => {
  const ps = Array.isArray(n.p) ? n.p : n.p != null ? [n.p] : [];
  const req = [
    ...(n.req || []).map(nomeNo),
    ...(n.reqAny && n.reqAny.length ? [`um destes: ${n.reqAny.map(nomeNo).join(' ou ')}`] : []),
  ].join(', ');
  const obs = [n.chave ? 'habilidade-chave' : '', n.ex ? `exclui ${nomeNo(n.ex)}` : '']
    .filter(Boolean)
    .join('; ');
  return [
    n.tier || 1,
    ramos[n.col || 0] || '—',
    n.n,
    n.tp || '—',
    niveis(n.lv) || n.t || '',
    ps.map(rp).join(' / '),
    req || '—',
    obs,
  ];
};
const arvore = (titulo: string, ids: string[], nos: Record<string, SkillNode>, ramos: string[]) => {
  h3(`${titulo} (${ids.length} habilidades)`);
  table(
    [
      'Andar',
      'Ramo',
      'Habilidade',
      'Tipo',
      'Efeito por nível',
      'Preço por nível',
      'Requisitos',
      'Observações',
    ],
    ids
      .sort(
        (a, b) => (nos[a].tier || 1) - (nos[b].tier || 1) || (nos[a].col || 0) - (nos[b].col || 0),
      )
      .map((id) => linhaNo(id, nos[id], ramos)),
  );
};
h2('Árvores dos reis');
KINGS.forEach((k, i) =>
  arvore(
    k.nome,
    Object.keys(KSK).filter((id) => KSK[id].k === i),
    KSK,
    RAMOS[`k${i}`],
  ),
);
h2('Árvores dos territórios');
COR.forEach((c, i) =>
  arvore(
    `Território ${c}`,
    Object.keys(TSK).filter((id) => TSK[id].c === i),
    TSK,
    RAMOS[`c${i}`],
  ),
);
h2('Árvore do Reino (melhorias gerais)');
arvore('Reino', Object.keys(UPS), UPS, RAMOS.r);

// ===================== 11 =====================
h1('11. Conquistas e recompensas');
ul([
  `São ${CONQ.length} conquistas em ${CONQ_CATS.length} categorias (${CONQ_CATS.join(', ')}).`,
  'Conquista feita não paga sozinha: no fim da run aparece o aviso, e a recompensa espera você resgatar na Galeria de Conquistas.',
  'Recompensas: ouro, Magias (uma cópia na Galeria), itens (liberados no Arsenal), capas do baralho, temas de fundo e versos de carta.',
  'A Galeria também tem o bestiário (ficha de cada rival enfrentado) e o manual do Escrivão (as dicas e os cartões Novo! já vistos).',
]);
for (const cat of CONQ_CATS) {
  const cs = CONQ.filter((c) => c.cat === cat);
  h2(`${cat} (${cs.length})`);
  table(
    ['Conquista', 'Como fazer', 'Recompensa'],
    cs.map((c) => [c.n, c.t, nomeRec(c)]),
  );
}
h2('Temas de fundo e versos de carta');
table(
  ['Tipo', 'Nome', 'Como liberar'],
  [
    ...['Ardósia', 'Feltro', 'Noite', 'Kraft'].map((n) => ['Tema', n, 'livre']),
    ...Object.entries(TEMAS_NOVOS).map(([k, n]) => [
      'Tema',
      n,
      CONQ.find((c) => c.rec.tema === k)?.n || '—',
    ]),
    ...Object.entries(VERSOS).map(([k, n]) => [
      'Verso',
      n,
      CONQ.find((c) => c.rec.verso === k)?.n || 'livre',
    ]),
  ],
);

// ===================== 12 =====================
h1('12. Glossário');
table(
  ['Termo', 'O que é'],
  GLOSS.map(([a, b]) => [a, b]),
);

// ===================== 13 =====================
h1('13. Balanço e robôs de teste');
p('Três robôs jogam o jogo inteiro para medir o balanço, com o mesmo motor da tela:');
table(
  ['Robô', 'Como joga'],
  [
    ['Iniciante', 'Erra a conta, não lê o rival e esquece de usar itens'],
    ['Médio', 'Faz a conta certa e usa os itens com regras simples (é o do gabarito de testes)'],
    ['Experiente', 'Testa as melhores jogadas numa cópia da mesa antes de jogar'],
  ],
);
p(
  'A régua de balanço joga campanhas de várias runs seguidas, guardando o ouro e comprando nas árvores como uma pessoa, e confere estas metas:',
);
table(
  ['Meta', 'Como é medida', 'Resultado na versão 25'],
  [
    [
      'Iniciante não empaca',
      'Média de pelo menos 2,5 vitórias nas runs 1 a 5, com cada rei',
      'Passa com Quebra-Crânio, Olho-de-Vidro e Dente-de-Ouro; a Musgo-Podre fica na beira (2,0 a 2,5)',
    ],
    [
      'Reis equilibrados',
      'No médio, o melhor rei faz no máximo 1,6 vez o pior (runs 1 a 10)',
      '1,15 vez',
    ],
    ['Jogar melhor rende mais', 'Experiente > médio > iniciante', '10,3 > 5,8 > 3,5'],
    [
      'Progressão longa',
      'Médio entre 12 e 25 vitórias nas runs 26 a 30',
      'Entre 21 e 30 vitórias conforme o rei (medido na v24)',
    ],
    [
      'Chegar à 50 é difícil',
      'O experiente não vence a jornada antes da run 30',
      'Medido só no balanço completo',
    ],
  ],
);

// ===================== 14 =====================
h1('14. Histórico das versões');
table(
  ['Versão', 'O que entrou'],
  [
    [
      '6',
      'Ouro no fim da run com moedas, vitórias e chefes; árvore do território refeita; a run começa com 2 itens',
    ],
    [
      '7',
      'Caos refeito para o tema: 25 Caos em 4 famílias com peso; itens Sino de Alarme e Selo Real',
    ],
    ['8', 'Ajustes de Mira Fina, Moeda da Sorte e Brotar'],
    ['9', 'Começo da run mais acolhedor; território Amarelo útil sozinho; Musgo-Podre mais rápido'],
    [
      '10',
      'Cobres, Arsenal e missões, combos comprados, 41 Magias, árvores com níveis, chefes com fases e Terras distantes',
    ],
    ['10.1', 'Baralho até 30, regiões das Terras distantes e o Rei Falido na partida 50'],
    ['11', 'Visual novo'],
    ['12', 'Game feel e telas'],
    ['13', 'Identidade de cordel: cartas, retratos em xilogravura, mesa de madeira, carimbos'],
    ['14', 'Projeto estruturado (TypeScript, React, testes, sandbox)'],
    ['14.1', 'Fundo escuro com cordel'],
    ['15', 'Espiar com limite, chefes que cravam, árvores e Bolsa'],
    ['15.1', 'Espiar só com a Luneta'],
    ['16', 'Árvores maiores, teto da rodada, rivais mais duros'],
    ['16.1', 'Robôs de teste (iniciante, médio, experiente), campanha e save na nuvem'],
    ['17', 'Itens: Arsenal como coleção, equipáveis, cargas, amaldiçoados e lendários'],
    ['18', 'Rivais e chefes: jeito de jogar, itens escondidos, monte dos chefes e duplas'],
    ['19', 'Caos: Dinâmica, escolha entre 2, Dois Caos e Caos de chefe complexo'],
    ['20', 'Magias: 100, grandes, níveis, crescimento e Barraca da Bruxa'],
    ['21', 'Aprendizado: Galeria de Conquistas, bestiário, cartões Novo!, manual, temas e versos'],
    ['22', 'Árvores com 40 a 50 habilidades, ramos, maestria e habilidades-chave'],
    ['23', 'Segunda leva: 100 itens e 100 Caos comuns'],
    [
      '23.1',
      'Bolsa na mesa, barra de maestria no fim da run, menos ouro fácil, conquistas resgatadas na Galeria',
    ],
    ['23.2', 'Bônus ±N, dicas nas habilidades, correções do Sino e da Brasa Viva'],
    ['23.3', 'Auditoria geral de itens, Caos e Magias; nomes únicos'],
    [
      '24',
      'Mão do rival pela complexidade, dificuldade pelas mecânicas (pressão da jornada), conteúdo mais caótico',
    ],
    [
      '25',
      'O baralho como ponto forte: Feira, Espólio, Forja (Ferreiro, Tinturaria, Talhador), carimbos, capas, estandartes por número, goblin veterano e 4 Magias novas',
    ],
  ],
);

writeFileSync(out, `<html><head><meta charset="utf-8"></head><body>${H.join('\n')}</body></html>`);
console.log(out, H.length, 'blocos');
