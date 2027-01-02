# Falência Roguelike — O que o jogo implementa

Este arquivo descreve tudo o que o jogo implementa: telas, regras, números, listas e o que foi improvisado. Desde a versão 14 o código mora em `src/game/` (motor) e `src/app/` (telas); até a versão 13 era um arquivo só (`index.html`, no histórico do git até o commit `c7286c8`). As seções antigas abaixo das mudanças podem citar valores de versões anteriores; quando o código mudar, este arquivo também deve mudar.

Jogar: https://garodtt.github.io/Falencia-2/ · Regras em rascunho: [REGRAS.md](REGRAS.md)

Sumário: [Técnico](#técnico) · [Telas](#telas) · [Novo jogo](#novo-jogo) · [Antes da run](#antes-da-run) · [Fluxo da run](#fluxo-da-run) · [Partida](#partida) · [Cálculo](#cálculo-do-resultado) · [Reis](#reis) · [Rivais](#rivais) · [Apostas](#apostas) · [Pacotes](#pacotes) · [Trilha](#trilha) · [Fim da run](#fim-da-run) · [Goblins e raridades](#goblins-e-raridades) · [Magias](#magias) · [Itens](#itens) · [Caos](#caos) · [Monstros](#monstros) · [Loja do início](#loja-do-início) · [Mochila, fusão e sacrifício](#mochila-fusão-e-sacrifício) · [Moedas](#moedas) · [Improvisos](#improvisos-e-diferenças-das-regras) · [Fora do protótipo](#o-que-ainda-não-está-no-protótipo)

---

## Técnico

- Projeto TypeScript + React (ver `CLAUDE.md` e a versão 14 abaixo). Até a versão 13 era um arquivo só (commit `c7286c8`).
- Visual copiado do jogo original (`garodtt/falencia`): tema escuro com as cores Radix (ardósia, âmbar de destaque, territórios vermelho/verde/índigo/âmbar), cartas de goblin na cor do território com ícones de característica em traço (sem a coroa de característica herdada, que não existe no roguelike), monstro roxo com a lua no verso, Caos em rosa, mão em leque e a mesa em três faixas (rival, centro, sua área). Magias usam violeta; a raridade aparece como contorno colorido da carta.
- O progresso (ouro, reis, goblins, baralho, Galeria, Magias equipadas, predefinições, melhorias, desafios, recorde) fica no `localStorage` do navegador, na chave `falencia-roguelike-v2`. A versão anterior usava outra chave, então o progresso antigo não aparece aqui.
- A run em andamento **não** é salva: recarregar a página no meio de uma run perde a run.
- Só tema escuro, como o original; a mesa empilha em telas até 960px.

## Telas

| Tela                                         | O que faz                                                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Início (novo jogo)                           | Escolher o primeiro rei                                                                                          |
| Pacotes iniciais                             | Abrir os 4 pacotes de 5 goblins                                                                                  |
| Início                                       | Rei, baralho, Mochila, Bolsa, recorde; botões Preparar run, Mochila e baralho, Galeria de Magias, Loja do início |
| Mochila e baralho                            | Aba Baralho e Mochila (mover cartas, detalhes); aba Fundir e sacrificar                                          |
| Galeria de Magias                            | Todas as 28 Magias por raridade: as que você tem (com cópias), as não descobertas e os desafios                  |
| Loja do início                               | Reis e melhorias gerais                                                                                          |
| Preparar run                                 | Equipar Magias nos goblins do baralho; salvar e carregar predefinições; Começar run                              |
| Aposta                                       | Rival da próxima partida, aposta, condições e itens de antes da partida                                          |
| Mesa                                         | A partida                                                                                                        |
| Vitória                                      | Recompensas e pacote, se cair                                                                                    |
| Trilha, Loja do caminho, Evento, Acampamento | Entre as partidas                                                                                                |
| Falência                                     | Ouro ganho, desafios cumpridos e cartas novas que não couberam na Mochila                                        |

## Novo jogo

1. Escolher o primeiro rei (os outros custam 60 ouro na loja).
2. Abrir 4 pacotes de 5 cartas: 20 goblins Básicos, com os números de 1 a 20 (um de cada) e cores sorteadas.
3. Os 20 vão para a Mochila e formam o primeiro baralho. A Galeria começa vazia.

## Antes da run

- **Baralho:** até 20 goblins, montado em Mochila e baralho. Precisa de pelo menos 10.
- **Magias:** em Preparar run, clique num goblin com slots para equipar Magias da Galeria. Cada cópia da Galeria só pode estar em um goblin por vez; cópias iguais podem ir em goblins diferentes.
- **Predefinições:** 1 vaga (+1 por nível de "Galeria ampliada"). Salvar guarda as Magias equipadas; carregar repõe o que ainda existir no baralho e na Galeria.

## Fluxo da run

1. Começa com 0 moedas e 1 Porrete na Bolsa.
2. Aposta antes de cada partida.
3. Partida contra o rival sorteado.
4. Vitória: recompensa, aposta, goblins roubados ficam no baralho da run, e talvez um pacote.
5. Trilha até a próxima partida (a cada 5 partidas, o único caminho é o do chefe).
6. Repete até perder (ou desistir).
7. Falência: a moeda da run vira ouro; as Magias voltam para a Galeria; goblins novos vão para a Mochila.

## Partida

### Começo

- O baralho da run é embaralhado: na mão vão **as cartas do rival mais a folga da jornada** (+4 nas partidas 1–4, +2 até a 10, +1 até a 20, 0 até a 30, −1 até a 40, −2 até a 50; `MAO_FOLGA` em `data/base.ts`), mais 1 por nível de "Mão maior" e os outros bônus de mão (Reforços: +5/+7/+10; Farnel: +2/+3/+4). O resto vai para o monte.
- **Descartes:** 2 por partida, +1 por "Descarte extra", +1 se o baralho tiver 14 ou mais goblins da mesma cor, +2 com o item Saco Furado.
- Cada descarte troca 1 ou 2 cartas selecionadas por cartas do monte. As descartadas vão para o cemitério (com a Magia Raiz, vão para o fundo do monte).
- A primeira rodada não tem Caos.

### Rodada

1. **Início:** o Caos sorteado na rodada anterior passa a valer; um monstro é puxado virado para baixo; habilidades de início acontecem (Brotar, Coveiro, Atordoar, espiada do Cobrador).
2. **☾ Monstro Dormindo:** você seleciona cartas e pode **Descartar** ou **Jogar** (1 a 3 goblins; até 4 com Tambor; pelo menos 2 na Corrida dos Pequenos). Itens ☾ podem ser usados aqui.
3. **O rival escolhe** em segredo.
4. **☀ Monstro Acordado:** revelação; Mutante e Feitiço da Bruxa ajustam o alvo; o rival pode usar 1 item; você usa itens ☀ vendo a conta ao vivo.
5. **Resolver** e aplicar o resultado.
6. **Fim:** o próximo Caos é sorteado. Mão vazia encerra a partida.

### Resultado da rodada

| Situação               | O que acontece                                          |
| ---------------------- | ------------------------------------------------------- |
| Você crava             | Rouba 2 cartas aleatórias do rival (+2 com Ceifador)    |
| Você chega mais perto  | Elimina 1 carta aleatória do rival                      |
| Rival crava            | Rouba 2 cartas suas (+2 se a carta dele tiver Ceifador) |
| Rival chega mais perto | Elimina 1 carta sua (2 contra os Bandoleiros)           |
| Empate / ninguém vence | Ninguém perde cartas                                    |

- **Vencedor:** as cartas jogadas voltam para a mão e você ganha 1 item (se couber na Bolsa).
- **Perdedor:** as cartas jogadas vão para o cemitério, exceto as Teimosas, ou todas se você usou Amuleto. Com Banquete, vão para a mão do vencedor.
- **Pressa não Compensa:** perdeu jogando 3 ou mais goblins, ganha 1 item.
- **Proteções:** Imortal não pode ser roubado nem eliminado; Bolso Fundo não pode ser roubado; Casca Grossa não pode ser eliminado; Guarda-costas na mão anula a 1ª eliminação da partida; Escudo de Panela protege a mão inteira na rodada.

## Cálculo do resultado

- **Valor do goblin:** o número (21 − número no Mínimo Máximo), +2 com Força, −2 com Leveza. Gêmeo, Espelho, Ajustável e Coringa escolhem sozinhos o valor que deixa você mais perto. Solitário dobra se jogado sozinho; Bando ganha +1 por outro goblin da mesma cor. Anular zera os dois goblins de mesmo número. Passiva do monstro: goblins com a característica valem 0.
- **Soma:** valores + itens de soma; Peso Morto do outro lado tira 2 por carta.
- **Alvo:** monstro, +10 Gigante, −6 Anão (mín. 1), ±5 Mutante, ±3 Bruxa, ±2 Grito.
- **Margem** (vale a maior): ±1 se algum goblin é da cor do monstro (Arco-íris conta todas); ±1 pela Bandeira; Lente de Vidro ±1 (±2 com monstro Azul); Faro ±1, Mira ±2, Mira Perfeita ±4; combo de 8 da cor do monstro ±1, de 20 ±2; Javali ±1.
- **Distância:** |soma − alvo| − margem (mín. 0); Ímã +5 se a soma for 20–30; Praga dobra a distância do outro lado.
- **Vencedor:** menor distância. Corridas: maior/menor soma. Mundo Invertido: maior distância sem margem. Zona Proibida: soma 20–30 perde. Somas iguais (com o Caos): ninguém vence. Caça ao Líder: quem começou com mais cartas só vence se ficar a até 2 do monstro.

## Reis

| Rei                  | Cor      | Habilidade                                                                                                                                                                                       |
| -------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rei Quebra-Crânio    | Vermelho | **Atordoar:** nas rodadas 3, 6, 9… o rival joga no máximo 2 goblins e não usa itens (v24; antes jogava só 1)                                                                                     |
| Rainha Musgo-Podre   | Verde    | **Brotar:** a cada 3 rodadas (2 com Raiz Mestra), se você tem menos cartas que o rival, 1 carta aleatória do seu cemitério volta                                                                 |
| Rei Olho-de-Vidro    | Azul     | **Lente de Vidro:** margem ±1 sempre; ±3 com monstro Azul (v24; era ±2)                                                                                                                          |
| Rainha Dente-de-Ouro | Amarelo  | **Mercadora:** +2 moedas por partida vencida, 20% de desconto na loja do caminho e Gorjeta: depois da revelação, paga 1 moeda da run para mudar a soma em ±1 (1× por rodada, até 3× por partida) |

## Mudanças da versão 26 (Espólio raro e só de chefe)

- **Espólio do chefe:** deixou de aparecer em toda vitória. Agora só vem depois de vencer um chefe, com 10% de chance no chefe comum e 25% no complexo (`ESPOLIO_CHANCE` em `data/baralho.ts`). Rival comum e o Rei Falido não dão Espólio. A carta levada sempre fica para sempre: entra no baralho da run e vai para a Mochila no fim; com o baralho cheio, abre a troca. A carta temporária de rival comum saiu.
- **Robô:** quando aparece o Espólio, leva a carta de maior raridade.
- Balanço rápido (6 sementes): todas as metas passam. Médio 10.3 / 8.5 / 8.0 / 8.5 nas runs 1–10 (1.29×); experiente 9.1 > médio 7.3 > iniciante 3.8; o iniciante com a Musgo-Podre subiu para 2.8 (antes 2.0), porque o robô deixa de encher o baralho com cartas temporárias de rival comum.

## Mudanças da versão 25 (o baralho como ponto forte)

O baralho passa a ser o que mais se customiza e o que mais muda o jogo. Tudo em `game/baralho.ts` (tabelas em `data/baralho.ts`); as regras na mesa entram como efeitos com gatilho.

- **Feira de pacotes** (aba da Barraca do Reino, ouro): 5 goblins, você fica com 2, que vão para a Mochila (precisa de 2 vagas).

| Pacote            | Preço | Básica | Escassa | Rara | Épica | Lendária | Escolha          |
| ----------------- | ----- | ------ | ------- | ---- | ----- | -------- | ---------------- |
| da Feira          | 20    | 60%    | 25%     | 10%  | 4%    | 1%       | —                |
| do Território     | 35    | 50%    | 28%     | 15%  | 6%    | 1%       | a cor            |
| de Característica | 35    | 50%    | 28%     | 15%  | 6%    | 1%       | a característica |
| Raro              | 60    | 25%    | 35%     | 27%  | 10%   | 3%       | —                |
| Épico             | 110   | 10%    | 25%     | 35%  | 22%   | 8%       | —                |

- **Espólio do rival:** toda partida vencida (menos a final) oferece 1 de 3 cartas do baralho do rival (mão, cemitério e monte, sem repetir), sem Magias. Comum: só na run (como um roubado; com o baralho cheio, espera a troca na tela de vitória). Chefe: entra no baralho da run e vai para a Mochila no fim; com o baralho cheio, abre a troca.
- **Forja de goblins** (a aba "Fundir e sacrificar" do Baú virou "Forja"): Ferreiro ±1 (6 / 10 / 16 / 24 / 36 ouro por raridade), Tinturaria (mesmos preços), Talhador partir (15: cada metade uma raridade abaixo, sem Magias nem carimbo; precisa de 1 vaga na Mochila) e colar (15: soma até 20, cor e carimbo do primeiro marcado, a maior raridade). O Copista ficou de fora: o Molde (cópia Básica por 12) já existe.
- **Carimbos** (um por goblin, no campo `cb` da carta; selo redondo ao lado do número): Couro 20 (não pode ser roubado), Ouro 20 (+1 cobre cravando com ele), Ferro 25 (perdendo, vai para o fundo do monte) e Vidro 35 (vale o dobro; depois de cada rodada em que foi jogado, 25% de quebrar: sai da run e perde o carimbo).
- **Capas do baralho** (tela de preparar run; valem se o baralho cumprir a condição no começo da run): Feirante, Escadinha, Enxuta e Tropa. Saem das façanhas Bolso Cheio, Trinca de Cravadas, Um Só Basta e Sem Arranhão, que continuam dando os 40 de ouro.
- **Baralho enxuto:** 12 goblins ou menos no baralho da run: +1 descarte por partida.
- **Estandartes por número** (combos): Baixinhos (130), Gigantes (130) e Só Pares (90).
- **Goblin veterano** (campo `mk`, tracinhos embaixo do número): cravada com ele jogado dá 1 marca; com 3 × (raridade + 1) marcas sobe de raridade na coleção (com as características extras da raridade nova). Cartas roubadas e temporárias não marcam.
- **Magias novas (104 no total):** Coringa Miúdo (Rara), Boneco de Palha (Escassa), Papagaio (Rara) e Corneta (Épica). Os nomes Coringa, Eco e Espantalho já existiam.
- **Correções:** o sandbox não abria (mostrava um Caos que saiu na v24); a tela do rival agora mostra que ele espiou mesmo quando a Mordaça o calou depois.
- **Robô:** leva do Espólio a carta de maior raridade (as Básicas de rival comum, não). Ele não compra na Feira nem usa a Forja, então o balanço mede o jogo sem esse ganho.
- Balanço rápido (6 sementes): médio 8.4 / 8.9 / 7.8 / 7.8 nas runs 1–10 (1.15×); experiente 10.3 > médio 5.8 > iniciante 3.5. O iniciante com a Musgo-Podre fica em 2.0 nessas sementes (2.5 em 16 sementes), na beira da meta.

## Mudanças da versão 24 (rivais pela complexidade e conteúdo mais caótico)

**A run longa pela quantidade de rivais, não pelo tamanho da mão.**

- **Mão do rival pela complexidade** (`maoRival` em `rival.ts`): comuns de nível 0 a 3 têm 5, 7, 8 e 9 cartas, chefes 10 e chefes complexos e o Rei Falido 12 (o ajuste próprio de cada rival conta por cima, até 12). Antes a mão crescia com a partida e passava de 30 cartas no fim. O monte do chefe é só as 2 últimas cartas.
- **A sua mão acompanha a do rival:** as cartas dele mais uma folga que diminui na jornada (+4, +2, +1, 0, −1, −2). Reforços e Farnel passam a dar cartas a mais em vez de um total.
- **Pressão da jornada** (`PRESSAO`): um poder novo para todos os rivais a cada 5 partidas, desde a 6ª: Escudeiros, Bando, Assassinos, Trolls, Saqueadores, Feiticeiras, Coveiro, Olheiro e Dois Caos. **Veterano** (`VETERANO`) nas partidas 12, 22, 32 e 42.
- **Teto menor da partida 21 em diante:** 2 cartas cravando e 1 por aproximação.
- **Reis:** Atordoar passa a deixar o rival com no máximo 2 goblins (com mãos de 5 cartas, jogar 1 era vitória certa); Brotar só com menos cartas que o rival (antes valia no empate, que agora é o normal); Lente de Vidro ±3 com monstro Azul; a Gorjeta vale até 3 vezes por partida (`GORJ_PARTIDA`).

**Menos ±N, mais regra quebrada** (meta: cerca de 15% de cada tipo de conteúdo mexendo só na soma; a margem continua, porque o jogo ainda é cravar):

- **Caos:** saíram 17 Caos de bônus de soma (Tropa Unida, Bandeira Única, Pés no Chão, Gigantes da Mesa, Dia dos Pares, Noite dos Ímpares, Primeira Fila, Goblin Chefe, Gigante Cansado, Vizinhos de Porta, Leque de Cores, Força do Bando, Dois é Bom, Final da Sorte, Contrapeso, Monstro Minguante, Monstro Murcho) e entraram 17 que mexem na regra: Jogada Antecipada, Mão Boba, Cartas na Mesa, Vez do Azarão, Noite Sem Feitiço, Ventania, Rodada Fantasma, Ordem do Rival, Três Monstros, Tributo, Monstro de Goblins, Agouro do Amanhã, Margem Torta, Cara ou Coroa, Dono do Caos, Tudo ou Nada e Revanche. Ficam 15 de soma em 100.
- **Itens** (as chaves continuam, para missões e saves): Monóculo Torto (vence quem ficar mais longe), Dedo-Duro (o rival troca o maior goblin por um sorteado da mão), Algema (o rival não joga o maior goblin da mão), Olho na Fresta (o rival escolhe agora e você vê os números) e Bigorna de Bolso (o maior goblin do rival vale 0). Ficam cerca de 13 de soma em 100.
- **Magias:** 26 Magias de ±N viraram regra, informação ou golpe no rival: Sombra (o rival não espia), Fome de Monstro (cravando, o rival perde item e carta), Almas Gêmeas (o par volta para a mão), Trinca (3 da mesma cor tiram 2 cartas do rival), Passo Marcado (o rival joga o mesmo tanto que você), Contraste (cores diferentes compram 2), Mascote (diz o primeiro monstro), Pedra no Sapato (o rival joga pelo menos 2), Tempestade (as duas mãos são embaralhadas de novo), Pé Firme (perdendo, os jogados vão para o fundo do monte), Sangue Frio (o rival não elimina), Quebra-Feitiço (as Magias do rival não valem), Olho de Coruja (o maior da mão do rival), Galo (longe do monstro, ele é trocado pelo próximo), Caçula (5 ou menos volta para a mão), Barrigudo (o menor do rival vale 0), Batedor de Bolsa (vencendo por perto, rouba 1 item), Nômade (o monstro fica da cor dele), Caça-Chefe (cala o chefe na rodada), Duelista (empate vira vitória), Contador (equilibra as mãos), Ganância (vencendo o rival perde 1 a mais; perdendo, você), Barulhento (o rival joga goblins sorteados), Frágil (perdendo, leva 1 carta do rival e sai da run), Peso Morto (o maior do rival volta para a mão dele) e Pacto de Sangue (cancela o Caos; o próximo é Pesado). Ficam 16 de soma em 100.
- **Árvores:** 12 passivas de ±N dos territórios viraram ativas novas (modelo `ativa`): Cambalhota, Vira-Bicho, Rabo de Arraia e Pulo do Gato (o monstro vai para o fundo do monte e vem o próximo, que você vê), Figa, Benzedura, Reza Brava e Arruda (as Magias do rival não valem na rodada), Fila Indiana, Passo de Quadrilha, Mão de Pilão e Roda de Coco (o rival joga o mesmo número de goblins que você). Ficam cerca de 9% de nós de soma.

**Ferramentas:**

- `npm run balanco` joga cada jogador com 6 sementes (2 no experiente) e usa a média: com partidas curtas, uma semente só sorteava demais. A campanha fixa o relógio (os ids das cartas, e o Dado Viciado, dependiam dele) e se repete igual.
- O robô não trava quando o mínimo de goblins passa do máximo (Menor Vence com o Apito do rival).
- Balanço rápido (6 sementes): iniciante 3.5 / 3.0 / 3.6 / 3.1 nas runs 1–5; médio 9.4 / 7.9 / 7.5 / 9.1 nas runs 1–10 (1.26×); experiente 8.2 > médio 6.1 > iniciante 3.5. Progressão (médio, runs 26–30, 2 sementes): Quebra-Crânio 24, Musgo-Podre 30, Olho-de-Vidro 21, Dente-de-Ouro 21 (a Musgo-Podre passa um pouco da meta de 25).

## Mudanças da versão 23.3 (auditoria geral)

- **Auditoria:** `ferramentas/auditoria.ts` roda o robô conferindo as regras a cada passo (carta em dois lugares, número quebrado, cobre negativo, robô travado), usa cada item de usar numa mesa de verdade, força cada equipável, reação, Caos e Magia numa run inteira e conta, por um espião em `efeitos.ts` (`espiao`), quantas vezes cada efeito agiu. Resultado: nenhum erro em 48 runs, 100 itens, 200 Caos e 100 Magias.
- **Testes um a um:** `test/magias.test.ts` (63 Magias) e `test/caos.test.ts` (63 Caos comuns) conferem a conta de cada um contra o texto.
- **Nomes repetidos:** 32 coisas tinham o nome de outra (Brasa Viva era Magia, item, Caos e nó de árvore). Fica o nome de quem veio primeiro (Magia, item, Caos, nó); os outros ganharam nome novo: Tição da Mula, Tição Vermelho, Borralho, Trato da Encruzilhada, Dado de Osso, Leque de Cores, Mãos Ligeiras, Breu, Caldeirão Apertado, Rio Estreito, Couro Duro, Pele de Sapo, Cabeçada, Calejado, Testa de Ferro, Safra, Atalaia, Vidência, Rendimento, Pregão, Pé-de-Meia, Paliçada, Brado, Fogaréu, Couraça, Chuva de Granizo, Maré Mansa, Atoleiro, Trepadeira, Porteira, Lacre e Dízimo.
- **Botas de Ferro, Lenço do Reino e Luva da Sorte** contam a jogada que está sendo avaliada (antes olhavam só a jogada da mesa, e a prévia da seleção e o robô não viam o bônus).

## Mudanças da versão 23.2 (bônus ±N e correções)

- **Bônus ±N:** os bônus fixos de soma que só subiam viraram ±N: o jogo usa +N ou −N, o que deixar a soma mais perto do monstro (cálculo novo `flex` em `efeitos.ts`, resolvido em `evalSide`). Com monstros baixos, +N empurrava para longe; agora o bônus ajuda dos dois lados. Entram: as habilidades de soma das árvores (modelos `somaCor`, `somaTodos`, `bestChefe`, a ativa "goblins da cor do rei" e Sangue Quente), o combo Gêmeos, os equipáveis Botas de Ferro, Lenço do Reino, Dente de Lobisomem e Cinto de Fivela (nível III), e 31 Magias de bônus fixo (Dragão, Faísca, Tocha, Pavio Curto, Bando, Par Perfeito, Maestro, Almas Gêmeas, Trinca, Escadinha, Contraste, Tempestade, Pé Firme, Sangue Frio, Cabeçudo, Noturno, Diurno, Caçula, Barrigudo, Tesoureiro, Nômade, Caça-Chefe, Duelista, Contador, Pacto de Sangue, Ganância, Frágil, Barulhento, Coroa do Rei, Saideira e Mascote). Força e Leveza continuam só para cima e só para baixo (são o par de escolha), e os Caos continuam como estão.
- **Sino de Alarme:** conferia a espiada do rival cedo demais na rodada (antes dos poderes, chefes e itens dele) e quase nunca tocava. Agora confere no fim do começo da rodada e avisa na tela.
- **Efeitos com gatilho no resultado:** o que Magias, itens, árvores e Caos fazem ao vencer, cravar, perder ou no fim da rodada (Brasa Viva +2 cobres, Mealheiro, Pilhagem...) entra no texto do resultado da rodada; antes só ia para o histórico e parecia que não tinha funcionado.
- **Assombração (Visagens):** o placar do jogador avisa "sua margem não vale (Assombração)", para não parecer que a Magia de margem falhou.
- **Habilidades na mesa:** as ativas e as passivas do quadro "Você" mostram num balão o que fazem (no nível que você tem); as passivas viram etiquetas em vez de uma linha de nomes.

## Mudanças da versão 23 (segunda leva: 100 itens e 100 Caos comuns)

- **24 itens novos** (o jogador chega a 100; os 15 itens só de chefe ficam de fora da conta): 12 de usar, 6 equipáveis, 3 amaldiçoados e 3 lendários. Entram no Arsenal como os outros (espólio de chefe; a conquista Colecionador agora pede 25, 50, 75 e 100).
- **49 Caos comuns novos** (100 sem contar os 100 dos chefes complexos): 20 de Dinâmica, 9 de Monstro, 10 de Disputa e 10 de Espólio, todos efeitos com gatilho (podem ser o segundo Caos). A lista completa está em [Caos](#caos), marcados com "v23".
- **Motor:** itens de antes da partida que valem a partida toda (Mealheiro) usam `R.fxProx` → `R.fxPartida`; a janela de escolha dos itens novos (Peneira) usa a ação `itemEsc`; Caos que sorteiam um número na rodada (Final da Sorte, Bandeira Hasteada) guardam em `R.caosV`.
- **Bolsa na mesa:** com até 4 itens a barra mostra todos, como antes; com mais, mostra só até 3 atalhos do que dá para usar agora e um "+N na Bolsa" (no celular, nenhum atalho). O botão da Bolsa (com o selo "N agora") abre a Bolsa inteira, com o texto de cada item à vista, separada pelo momento de usar. Os equipados saíram da barra e foram para o quadro "Você" na lateral; a Bússola aparece no recado da mesa.
- **Maestria no fim da run:** a barra da maestria do rei fica ao lado do folheto (no celular, em cima dele) e enche do que você tinha até o que ficou, com o ganho da run e quanto falta para o próximo andar; se a run abriu andar, ela carimba o andar novo e recomeça. A mesma barra (parada) aparece na árvore do rei, no balcão.
- **Ouro (v23.1):** os cobres que sobram viram ouro só até 3 por partida vencida (e até 100), para quem perde cedo não sair com muito ouro. Gorjeta do Covil e Paga por Cabeça viraram Caos médios: nas partidas 1 a 5, o único Caos que dá cobre é o Tesouro no Covil. No balanço rápido, o começo ficou mais lento (médio, runs 1–5 / 6–10: Quebra-Crânio 3,0 / 7,8; Musgo-Podre 3,2 / 4,6; Olho-de-Vidro 4,2 / 4,2; Dente-de-Ouro 3,2 / 5,6); reis equilibrados (1,38×) e experiente > médio > iniciante continuam valendo. Falta conferir a progressão longa no `--completo`.
- **Tela inicial (v23.1):** saíram a Estante de cordéis (os folhetos do fim da run não ficam mais guardados) e o botão do Glossário; os termos do glossário agora ficam no fim das Regras.
- **Conquistas com resgate (v23.1):** a recompensa não cai sozinha. Durante a run a conquista só vai para o histórico; o fim da run lista as feitas ("2 conquistas feitas nesta run"), o objeto Galeria de Conquistas do balcão ganha o selo "N para resgatar" e a Galeria mostra um quadro com o botão de resgatar de cada uma (e "Resgatar todas"). Temas e versos só liberam depois do resgate. Oito conquistas passaram a dar Magia ou item no lugar do ouro: Certeiro I (Magia Mira), Mão na Bolsa I (item Peneira), Ladrão de Goblins I (Anzol de Prata), Limpa-Mão I (Magia Ceifador), Caça-Chefes I (Bigorna de Bolso), Olho Vivo I (Baralho de Cartomante), Grimório I (Magia Faro) e Magia de Nível I (Magia Brasa Viva). Item que já estava liberado sobe de nível na Forja (ou dá 20 de ouro, se já estiver no máximo). O robô resgata tudo no fim de cada run.
- **Roubados (v23.1):** a carta roubada do rival tem um filete vermelho na borda esquerda (visível na mão em leque) e o carimbo "roubado"; o balão explica que ela fica só até o fim da run, e o botão da vitória virou "Trocar (só nesta run)".
- **Robô:** usa os itens novos (os de monstro acordado quando estão perdendo, testando Bigorna e Pedra-Ímã na soma; Balança só no empate) e leva os equipáveis novos (Viola e Estrela entre os primeiros; Sanfona e Cinto no fim da lista, porque um goblin a mais deixa a busca de jogadas bem mais lenta; os amaldiçoados, não).
- **Balanço** (`npm run balanco`, runs 1–5 / 6–10 no médio): Quebra-Crânio 3,4 / 5,8; Musgo-Podre 4,6 / 7,4; Olho-de-Vidro 6,0 / 7,4; Dente-de-Ouro 5,8 / 5,4. Reis equilibrados passou a valer (1,46×; era 1,77×); experiente > médio > iniciante ✓; o iniciante continua empacando com Musgo-Podre e Dente-de-Ouro (1,2 e 0,8).

### Itens novos da v23

☾ = monstro dormindo, ☀ = monstro acordado, P = antes da partida, — = equipável.

| Item                   | Família     | Quando | Nv1                                                                                              | Nv2                                            | Nv3                                            | Preço | Tipo                          |
| ---------------------- | ----------- | ------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------- | ----- | ----------------------------- |
| Bigorna de Bolso       | Rival       | ☀      | O maior goblin que o rival jogou vale 0 nesta rodada. (v24)                                      | —                                              | —                                              | 5     | Comum                         |
| Dado Viciado           | Soma        | ☀      | Sorteia 2 números de −3 a +3: você escolhe qual entra na sua soma.                               | Sorteia 3 números.                             | Sorteia 4 números.                             | 3     | Consumível, Comum             |
| Régua de Carpinteiro   | Soma        | ☀      | Nesta rodada, errar o alvo por até 2 ainda conta como cravada.                                   | —                                              | —                                              | 6     | Consumível, Comum             |
| Balança Torta          | Proteção    | ☀      | Se esta rodada empatar, você vence.                                                              | —                                              | —                                              | 3     | Consumível, Comum             |
| Pedra-Ímã              | Monstro     | ☀      | O monstro anda até 2 na direção da sua soma.                                                     | Anda até 3.                                    | Anda até 4.                                    | 4     | Consumível, Comum             |
| Vassoura de Piaçava    | Cartas      | ☾      | Sua mão volta para o monte, que é embaralhado, e você compra o mesmo número de cartas.           | —                                              | —                                              | 3     | Consumível, Comum             |
| Peneira                | Cartas      | ☾      | Olha as 3 próximas cartas do monte e pega 1 para a mão.                                          | Olha as 4 próximas.                            | Olha as 5 próximas.                            | 4     | Consumível, Comum             |
| Anzol de Prata         | Rival       | ☾      | Pega 1 goblin aleatório da mão do rival e dá a ele 1 goblin aleatório seu.                       | —                                              | —                                              | 4     | Consumível, Comum             |
| Berrante               | Rival       | ☾      | Nesta rodada o rival joga exatamente 2 goblins (se tiver).                                       | —                                              | —                                              | 4     | Consumível, Comum             |
| Baralho de Cartomante  | Informação  | ☾      | Mostra quantos goblins o rival vai jogar nesta rodada. Serve 2 vezes.                            | —                                              | —                                              | 3     | 2 cargas, Comum               |
| Farnel                 | Run         | P      | Use antes da partida: ela começa com 2 cartas a mais na mão.                                     | 3 cartas a mais.                               | 4 cartas a mais.                               | 4     | Consumível, Comum             |
| Mealheiro              | Cobre       | P      | Use antes da partida: nela, cada rodada que você vence dá +2 cobres.                             | —                                              | —                                              | 3     | Consumível, Comum             |
| Gibão de Couro         | Equipável   | —      | Quando o rival crava, ele rouba 1 carta a menos (pelo menos 1).                                  | Rouba 1 a menos, e pode ficar sem roubar nada. | Rouba 2 a menos, e pode ficar sem roubar nada. | 7     | Equipável, Comum              |
| Alpercata              | Equipável   | —      | A 1ª vez que você descarta em cada partida, compra 1 carta a mais.                               | As 2 primeiras vezes.                          | As 3 primeiras vezes.                          | 6     | Equipável, Comum              |
| Canga de Boi           | Equipável   | —      | Quando você joga exatamente 2 goblins, +1 na sua soma.                                           | +1 ou −1, o que for melhor.                    | De −2 a +2, o que for melhor.                  | 6     | Equipável, Comum              |
| Candeeiro              | Equipável   | —      | No começo de cada partida, mostra 1 goblin aleatório da mão do rival.                            | Mostra 2 goblins.                              | Mostra 1 goblin no começo de cada rodada.      | 8     | Equipável, Raro               |
| Bisaco                 | Equipável   | —      | Quando você vence a partida, +1 cobre por carta que sobrou na mão (até 4).                       | Até 6.                                         | Até 8.                                         | 5     | Equipável, Comum              |
| Cinto de Fivela        | Equipável   | —      | Na rodada que começa com você tendo menos cartas na mão que o rival, pode jogar 1 goblin a mais. | Também com o mesmo tanto de cartas.            | Sempre, e +1 na soma quando estiver atrás.     | 9     | Equipável, Raro               |
| Chifre de Bode         | Amaldiçoado | —      | Pode jogar 1 goblin a mais em toda rodada. Custo: você não tem descartes.                        | —                                              | —                                              | 7     | Equipável, amaldiçoado, Comum |
| Olho de Vidro          | Amaldiçoado | —      | Você vê o monstro em toda rodada. Custo: o rival também vê.                                      | —                                              | —                                              | 8     | Equipável, amaldiçoado, Raro  |
| Sapo de Boca Costurada | Amaldiçoado | —      | O rival não usa itens. Custo: você também não usa os da Bolsa.                                   | —                                              | —                                              | 6     | Equipável, amaldiçoado, Comum |
| Viola de Repentista    | Lendário    | —      | Quando você vence por aproximação, 1 chance em 3 de virar cravada.                               | —                                              | —                                              | 18    | Equipável, Lendário           |
| Sanfona de Oito Baixos | Lendário    | —      | Pode jogar 1 goblin a mais em toda rodada e tem +1 descarte por partida.                         | —                                              | —                                              | 20    | Equipável, Lendário           |
| Estrela de Couro       | Lendário    | —      | No começo de cada partida, ganha 1 item comum na Bolsa (se tiver vaga).                          | —                                              | —                                              | 16    | Equipável, Lendário           |

## Mudanças da versão 22 (árvores: 40 a 50 habilidades, ramos, maestria e chaves)

Etapa 6 do [roteiro](ROTEIRO.md) (bloco 6). As tabelas completas estão em [Árvores de habilidade](#árvores-de-habilidade).

- **Árvores maiores:** cada árvore de rei tem 45 habilidades (eram 17), cada território 40 (eram 10) e o Reino 42 (eram 20), em **4 ramos com nome** (ex.: Quebra-Crânio: Brutamontes, Atordoador, Cabeçada e Couraça) e **8 andares**.
- **Maestria:** os andares da árvore do rei abrem com as partidas jogadas com aquele rei (10, 22, 40, 62, 90, 120 e 160 para os andares 2 a 8). Território e Reino continuam com pontos gastos na árvore (agora até o andar 8: 2, 5, 9, 14, 20, 27, 35). Quem já jogava ganhou a maestria dos andares que já tinha comprado e mais 3 partidas por run para cada rei liberado.
- **Escolhas exclusivas no meio** da árvore do rei (andar 5: escolha 1 de 2) e **habilidades-chave** no andar 7 de cada ramo: fortes, com um custo escrito (ex.: Berserk: +3 em toda jogada, mas você não descarta).
- **Mais ativas** (botões na mesa): ver o monstro, rival joga no máximo 2, cancelar o Caos, comprar 2, recuperar 1 do cemitério, silenciar os itens do rival, atordoar o rival, +2 nos goblins da cor do rei.
- **Ligação com os sistemas novos:** equipáveis (Ferreiro: começam 1 nível acima), Magias (Barraca mais barata, Magias que crescem mais), Caos (cancelar Caos pesado, sempre escolher entre 2), rivais (rival com menos itens, parceiro da dupla com menos cartas) e bestiário (margem contra rival já enfrentado, soma contra chefe já derrotado).
- **Tela nova das árvores:** aproximar e afastar, arrastar para andar, ramos com cor e nome, anel vermelho nas habilidades-chave e o resumo "Montado nesta árvore".
- **Ouro no fim da run:** habilidades de ouro por partida vencida entram como "Habilidades das árvores" na conta do folheto.
- **Motor:** os nós novos usam 30 modelos de efeito (`src/game/data/arvoreTpl.ts`, com o texto de cada nível) e viram efeitos com gatilho (`src/game/arvoreFx.ts`), juntados num efeito só por run (a soma é calculada milhares de vezes por rodada).
- **Robô:** usa as ativas novas metade das vezes; compra pelas mesmas regras de antes (rei, território, Reino), respeitando a maestria.
- **Balanço** (`npm run balanco -- --completo`, médias de vitórias por bloco de 5 runs, runs 1–5 / 26–30): médio Quebra-Crânio 6,8 / 21,4; Musgo-Podre 3,8 / 23,4; Olho-de-Vidro 3,8 / 11,4; Dente-de-Ouro 2,8 / 25,0. Experiente 6,6 a 6,8 / 27 a 43; iniciante 1,2 a 3,4 / 2,6 a 21,8. Experiente > médio > iniciante ✓. Falham: iniciante nas runs 1–5 (Musgo-Podre e Dente-de-Ouro 1,2), reis equilibrados (1,88×: o Quebra-Crânio ficou forte no começo, antes de as árvores pesarem), o Olho-de-Vidro um pouco abaixo de 12 no fim, e a Musgo-Podre do experiente venceu a jornada antes da run 30. Depois da medição: Zonzo e Tontura trocaram de andar, Apodrecer e Radícula compram menos e a maestria pede mais partidas (10 a 160).

## Mudanças da versão 21 (aprendizado e Galeria de Conquistas)

Etapa 5 do [roteiro](ROTEIRO.md) (bloco 5).

- **Galeria de Conquistas** (objeto novo no balcão): 123 conquistas em 10 categorias (Partidas, Runs, Rivais, Itens, Caos, Magias, Progresso, Reis e Façanhas), com progresso, filtro e o que cada uma dá (ouro, tema de fundo ou verso de carta; desde a v23.1 também Magia ou item, com resgate). As conquistas leem contadores em `M.st` (`src/game/conquistas.ts`, lista em `src/game/data/conquistas.ts`).
- **Bestiário:** cada rival enfrentado entra na ficha (jeito de jogar, poder, números, partidas e vitórias); a ficha anota os itens que você viu ele usar, as fases que viu e os Caos próprios que enfrentou. Quem você ainda não enfrentou aparece trancado, com quando aparece.
- **Cartões "Novo!":** na primeira vez de cada coisa (Caos, item, Magia, chefe, fim da primeira run, combo, equipável, Barraca da Bruxa, dupla, Dois Caos, escolha do Caos, complexo, Galeria) aparece um cartão no canto, que não trava o jogo. Os cartões e as dicas do Escrivão ficam no **Manual do Escrivão**, dentro da Galeria.
- **Recompensas visuais:** 5 temas de fundo novos (Couro, Mata, Sangue, Rio, Sertão) e 7 versos de carta (Estrelas, Alvo, Losangos, Sol do Sertão, Ondas, Xilogravura, Coroa). Os 4 temas antigos e o verso F continuam livres; os trancados aparecem com "como liberar" no menu Fundo e na Galeria.
- **Itens e Magias:** a aba Itens e Magias da Galeria junta as missões do Arsenal e os desafios das Magias.
- "Ter pontos montados nas árvores" conta o maior número de pontos que você já teve ao mesmo tempo (comprar e devolver não conta de novo).

## Mudanças da versão 20 (Magias: 100, grandes, níveis, crescimento e Barraca da Bruxa)

Etapa 4 do [roteiro](ROTEIRO.md) (bloco 3). A lista completa está em [Magias](#magias).

- **100 Magias** (59 novas), sem duas que façam quase o mesmo; Faísca e Sombra mudaram (Faísca: +3 na 1ª rodada da partida; Sombra: −3 com alvo acima de 30).
- **Tipos novos:** crescimento (Crescente, Fome de Monstro, Veterano, Semente, Gigante Adormecido), transformação (Espelho Quebrado, Do Avesso, Dado Viciado, Metamorfo, Colosso), pares e grupos, mão e monte, contra o rival, informação (Vidente, Sonar, Olho de Lince, Rastreador, Vigia), amaldiçoadas (Pacto de Sangue, Ganância, Frágil, Egoísta, Barulhento) e lendárias únicas (Coroa do Rei, Fênix, Toque de Midas, Gigante Adormecido, Colosso).
- **Grandes (2 slots)**, **nível por cópias** (até III) e **Barraca da Bruxa** na trilha.
- **Motor:** as Magias novas são efeitos com gatilho (`src/game/magiaFx.ts`); ganchos novos `jogou` (antes de o rival escolher) e `descartou`.
- **Robô:** na Barraca da Bruxa compra a primeira Magia que dá para pagar sobrando 10 cobres.

## Mudanças da versão 19 (Caos: Dinâmica, escolha entre 2, Dois Caos e Caos de chefe)

Etapa 3 do [roteiro](ROTEIRO.md) (bloco 4). A lista completa está em [Caos](#caos).

- **52 Caos comuns** (26 novos), na proporção 40/20/20/20: Dinâmica 20 (Troca-Troca, Dupla Obrigatória, Mão do Destino, Números Repetidos, Pedágio, Bandeira Única, Pressa, Silêncio no Covil, Cor Proibida, Roleta...), Monstro 11 (Dois Monstros, Monstro Âncora, Espelhado, Crescente, Redondo), Disputa 10 (Estouro, Ímpar Manda, Pouco é Muito) e Espólio 11 (Aposta Dobrada, Cemitério Agitado, Gorjeta do Covil).
- **100 Caos de chefe complexo** (10 por chefe), montados de 28 efeitos com nome e números próprios de cada chefe.
- **Escolha entre 2 Caos** e **Dois Caos ao mesmo tempo** (regras em [Caos](#caos)).
- **Motor:** os Caos novos são efeitos com gatilho (`src/game/caosFx.ts`); cálculos novos `alvo` (o monstro antes de itens e passivas) e `descRodada` (descartes da rodada); a margem recebe os goblins jogados.

## Mudanças da versão 18 (rivais e chefes: jeito de jogar, itens escondidos, monte e dupla)

Etapa 2 do [roteiro](ROTEIRO.md) (bloco 1). Os números e as listas completas estão em [Rivais](#rivais).

- **55 adversários:** 30 rivais comuns (8 novos), 15 chefes (10 novos) e 10 chefes complexos (6 novos), com folclore e místico: Sapos do Charco, Galos de Briga, Bufões da Feira, Mendigos da Romaria, Contrabandistas, Caçadores de Recompensa, Dragõezinhos, Visagens; Saci, Curupira, Mula sem Cabeça, Boto, Iara, Caipora, Pisadeira, Corpo-Seco, Mapinguari, Cabra-Cabriola; Boitatá, Cuca, Lobisomem, Matinta Perera, Cabeça de Cuia e Comadre Fulozinha. Os poderes novos são efeitos com gatilho (`src/game/rivalFx.ts`).
- **Ordem dos chefes sorteada a cada run** (antes era sempre a mesma: Javali na 5, Cobrador na 10...). O chefe da partida 5 sai sempre de um dos leves.
- **Jeito de jogar:** cada rival tem um (Novato, Cauteloso, Agressivo, Leitor, Imitador, Blefador, Caçador), mostrado na tela embaixo do nome. Rivais de nível 1 em diante escolhem a jogada pela chance de vencer você e de cravar; os de nível 2, os chefes e os complexos ainda contam os monstros que faltam no monte. Os Novatos jogam como antes.
- **Itens escondidos do catálogo:** o rival usa itens de verdade (Funda, Apito, Espantalho, Vela Preta, Rasteira, Caveira...), e você só vê quantos são; a Lanterna dos Mortos mostra quais. Ele usa itens com o monstro dormindo e, acordado, para virar a rodada. Chefes têm 15 itens próprios (Cachimbo do Saci, Cipó Trançado, Presa de Lobo...). Rivais que espiam a sua Bolsa: Contrabandistas (guardam uma Rasteira).
- **Monte dos chefes:** começam com 8 cartas na mão (10 os complexos) e compram durante a partida.
- **Dupla de rivais:** da partida 6, 1 em cada 5 partidas comuns. Os dois jogam e vale o mais perto.
- **Itens e regras do jogador que mudaram junto:** mínimo de goblins por jogada agora é um cálculo (`minJogar`: Iara, Comadre Fulozinha); itens podem ser bloqueados (`semItens`: Pisadeira, Cuca, Travesseiro de Pedra); a soma de um lado recebe os goblins jogados (`cartas`), para poderes como Pés Virados e Fedor.
- **Robô:** respeita o mínimo de goblins e conta os efeitos na própria soma (`ajusteSoma`).
- **Balanço** (`npm run balanco -- --completo`, 30 runs por jogador e rei; médias de vitórias por bloco de 5 runs):

| Jogador / rei              | 1–5 | 6–10 | 11–15 | 16–20 | 21–25 | 26–30 |
| -------------------------- | --- | ---- | ----- | ----- | ----- | ----- |
| médio, Quebra-Crânio (v17) | 2,6 | 4,8  | 9,1   | 11,8  | 15,0  | 23,3  |
| médio, Quebra-Crânio (v18) | 4,2 | 5,2  | 11,4  | 12,7  | 15,4  | 22,0  |
| médio, Musgo-Podre (v17)   | 5,4 | 5,3  | 11,0  | 14,5  | 18,3  | 33,2  |
| médio, Musgo-Podre (v18)   | 5,2 | 6,2  | 6,5   | 9,2   | 13,2  | 13,1  |
| médio, Olho-de-Vidro (v17) | 4,0 | 3,2  | 4,3   | 6,9   | 7,9   | 9,6   |
| médio, Olho-de-Vidro (v18) | 5,5 | 5,7  | 7,4   | 7,1   | 6,7   | 9,7   |
| médio, Dente-de-Ouro (v17) | 4,8 | 4,4  | 4,3   | 6,9   | 8,5   | 11,3  |
| médio, Dente-de-Ouro (v18) | 4,9 | 3,7  | 5,0   | 6,2   | 8,5   | 9,2   |

(2 sementes por linha.) A morte na partida 5 subiu de 17% para 25% (médio, Quebra-Crânio) e no primeiro chefe complexo de 24% para 33%: o começo continua igual e a dificuldade sobe a partir do primeiro chefe. A Musgo-Podre, que fechava a jornada com folga, ficou parecida com os outros reis. Ainda falham as metas do iniciante nas runs 1–5 (2,0 a 2,6; já falhava na v17 com amostra maior) e da progressão longa no Olho-de-Vidro e na Dente-de-Ouro (abaixo de 12 nas runs 26–30, como na v17): ficam para a etapa das árvores.

## Mudanças da versão 17 (itens: Arsenal como coleção, equipáveis, cargas, malditos e lendários)

Etapa 1 do [roteiro](ROTEIRO.md) (bloco 2, itens). A regra completa do Arsenal está em
[REGRAS.md](REGRAS.md#arsenal-a-coleção-de-itens).

- **Arsenal vira coleção de desbloqueados.** Só itens desbloqueados aparecem nas lojas, baús,
  recompensas e eventos. Começam desbloqueados 16 itens básicos (Porrete, Pé de Cabra, Ajuste
  Fino, Grito de Guerra, Escudo de Panela, Chapéu Pontudo, Monóculo Polido, Nariz de Ferro, Pomada
  de Pereba, Poção Maluca, Machucado, Saco de Moedas, Espelho de Bolso, Funda, Apito e Bornal).
  Missões e chefes desbloqueiam o resto: chefe libera um item bloqueado ao acaso (lendário só de
  chefe complexo); sem nada para liberar, sobe 1 nível de forja; com tudo forjado, +20 de ouro.
- **A Bolsa começa vazia.** Os consumíveis do Arsenal não vão mais de graça para a run (fica só o
  item sorteado de "Bolsa inicial", sem equipáveis).
- **Equipáveis** (tipo novo): ficam numa área própria da mesa ("Equipados"), valem a run toda e
  não gastam. 1 vaga; o nó novo **Cinto de Ferramentas** (árvore do Reino, andar 2, depois de
  Bolsa maior; 80/160/260 de ouro) dá até mais 3. Você escolhe na tela do Arsenal quais levar.
  Achou um equipável com as vagas cheias: escolhe qual sai (o que sai continua no Arsenal).
- **Itens com cargas:** servem 2 ou 3 vezes; o número aparece no item e na Bolsa.
- **Amaldiçoados** (custo escrito no item) e **lendários** (3% dos sorteios, borda dourada).
- **Forja:** agora guarda o nível do item (`M.forja`). Consumível forjado aparece nas runs já no
  nível forjado; equipável forjado começa a run no nível forjado.
- **Nota Promissória:** +10 cobres agora, 15 na próxima loja. Faltando cobre, o agiota leva o item
  mais caro da Bolsa ou, sem item, 1 goblin do baralho até o fim da run.
- **Save antigo:** cópias repetidas no Arsenal viram 10 de ouro cada; o maior nível vira forja; o
  kit de começo é zerado (equipáveis são escolhidos de novo). `RUN_V` = 2.
- **Motor:** os itens novos são efeitos com gatilho (`src/game/itensFx.ts`): `USAR` (uso na mão),
  efeitos da rodada (`R.fxRodada`), equipáveis por nível e reações. Novos cálculos em
  `efeitos.ts`: `rvMaxJogar`, `rvMinJogar`, `bolsa`, `perde` e o ajuste de `resultado`.
- **Robô:** leva os melhores equipáveis desbloqueados e usa os itens novos (contra chefe sempre,
  fora dele às vezes). Na configuração "tudo" ele tem todos os itens com forja no nível 2.
- **Balanço rápido** (`npm run balanco`, médias de vitórias nas runs 1–5 / 6–10): iniciante 3,2 /
  2,8 / 2,0 / 2,4 nos quatro reis (antes 1,2 no Olho-de-Vidro e na Dente-de-Ouro; a meta de 2,5
  ainda falha nesses dois, fica para a etapa dos rivais); reis equilibrados (1,49×); experiente >
  médio > iniciante.

### Itens novos (45; 76 no total)

**Consumível**

- **Lanterna dos Mortos**: Mostra os itens que o rival tem.
- **Búzios**: Mostra 3 números possíveis do monstro; um deles é o certo.
- **Espelho de Bolso** (básico): Mostra 1 goblin aleatório da mão do rival.
- **Almanaque do Tempo**: Mostra qual será o Caos da próxima rodada.
- **Apito** (básico): Nesta rodada o rival joga 1 goblin a menos.
- **Corda**: Nesta rodada o rival tem que jogar pelo menos 3 goblins (se tiver).
- **Espantalho**: Nesta rodada o rival não crava: se ele acertar o alvo, vale como aproximação.
- **Moeda de Duas Caras**: Joga a moeda. Cara: se você vencer esta rodada, conta como cravada. Coroa: você perde a rodada.
- **Rede de Pesca**: Se você vencer esta rodada, 1 goblin que o rival jogou vem para a sua mão.
- **Gaiola**: Prende 1 goblin aleatório da mão do rival por 2 rodadas.
- **Boneco de Barro**: Faz uma cópia de um goblin da sua mão, que some no fim da partida.
- **Garrafada**: 2 cartas aleatórias do seu cemitério voltam para a mão.
- **Sal Grosso**: Nesta rodada a maldição do monstro não vale.
- **Ferradura**: Mostra 2 monstros: você escolhe qual fica nesta rodada.
- **Patuá**: Reação: quando sair um Caos pesado, ele é cancelado e o Patuá some.
- **Fita da Sorte**: Sorteia 2 Caos para a próxima rodada e você escolhe qual vale.
- **Vela Preta**: O rival perde 1 item aleatório.
- **Mandinga**: Até o fim da partida, o próximo item de soma que o rival usar vale ao contrário.
- **Nota Promissória**: Ganha 10 cobres agora e paga 15 na próxima loja. Se faltar, o agiota leva o item mais caro da Bolsa ou, sem item, 1 goblin do seu baralho até o fim da run.
- **Cofre Furado**: A aposta desta partida vale o dobro, para ganhar e para perder.

**Com cargas**

- **Funda** (básico) (3 cargas): +1 na sua soma. Serve 3 vezes.
- **Sinete do Reino** (2 cargas): +1 ou −1 na sua soma, você escolhe. Serve 2 vezes.
- **Cantil** (3 cargas): Compra 1 carta do monte. Serve 3 vezes.
- **Lupa Rachada** (2 cargas): Mostra 1 goblin que o rival vai jogar nesta rodada. Serve 2 vezes.
- **Pólvora** (2 cargas): Se você vencer esta rodada por aproximação, elimina 1 carta a mais (dentro do teto). Serve 2 vezes.

**Equipável**

- **Bornal** (básico): +1 descarte por partida.
- **Botas de Ferro**: Quando você joga 3 goblins ou mais, +1 na sua soma.
- **Lenço do Reino**: Cada goblin da cor do seu rei que você joga vale +1.
- **Ferradura na Porta**: A 1ª rodada que você perde em cada partida não tira suas cartas jogadas.
- **Luva da Sorte**: Quando você joga 1 goblin só, sua margem é ±1.
- **Cofrinho de Barro**: +1 cobre a cada rodada vencida.
- **Bússola Torta**: No começo de cada rodada, diz se o monstro é 25 ou mais, ou menos de 25.
- **Corvo de Estimação**: Quando você crava, também rouba 1 item do rival.
- **Talismã de Osso**: 1× por partida, quando o rival vence por aproximação, você perde 1 carta a menos.
- **Sacola Remendada**: +1 vaga na Bolsa.
- **Anel do Monte**: Começa cada partida com 1 carta a mais na mão.

**Amaldiçoado**

- **Dente de Lobisomem**: +2 na sua soma em toda rodada. Custo: quando você perde a rodada, perde 1 carta a mais da mão.
- **Moeda Maldita**: +3 cobres a cada rodada vencida. Custo: começa cada partida com 1 carta a menos.
- **Olho Gordo**: Você vê o monstro na 1ª rodada de cada partida. Custo: quando o rival crava, rouba 1 carta a mais.
- **Caveira Risonha**: O rival perde 2 cartas aleatórias da mão (precisa de 2 na sua). Custo: você perde 1 também.
- **Pacto de Sangue**: Se você vencer esta rodada por aproximação, ela vira cravada. Custo: você perde 2 cartas aleatórias da mão agora.

**Lendário**

- **Trevo de Quatro Folhas**: Sua margem é sempre pelo menos ±1.
- **Caneco do Rei**: Toda rodada que você vence, compra 1 carta do monte.
- **Peixeira Encantada**: Cravar rouba 1 carta a mais e dá +3 cobres.
- **Livro de Capa Preta**: Sua soma desta rodada vira exatamente o alvo.

## Mudanças da versão 16.1 (jogadores simulados e campanha)

Pedido: simular como uma pessoa jogaria, com um bot inteligente.

- **Três perfis de jogador no robô** (`perfil` em `ferramentas/robo.ts`):
  - **iniciante:** não lê o rival (mira no meio), erra a conta de cabeça, esquece itens metade das vezes, quase não usa habilidades e não descarta;
  - **médio:** o robô de sempre (é o que o gabarito usa);
  - **experiente:** entre as 8 melhores jogadas, testa cada uma 16 vezes numa cópia da mesa, com o monstro e a mão do rival sorteados (ele não vê os de verdade), e fica com a de maior ganho médio. Todas as jogadas enfrentam os mesmos sorteios, para a comparação ser justa.
- **Campanha** (`npm run campanha -- [rei] [perfil] [runs]`): o robô joga runs seguidas como uma pessoa, com a Mochila e o ouro continuando de uma run para outra, e compra nas árvores antes de cada run (rei, depois território, depois Reino). Mostra run a run as vitórias, o ouro ganho, os pontos e o que comprou. `npm run sim` também aceita o perfil.
- **O que a campanha mostrou e foi corrigido:**
  - **O ouro explodia:** os cobres que sobravam viravam ouro 1 por 1, sem teto. Numa run longa sobravam milhares de cobres: o médio fechou as três árvores do Quebra-Crânio em 13 runs e o experiente em 10, com runs rendendo 2.000 a 4.000 de ouro. Agora cada 4 cobres viram 1 de ouro, até 100 (o resto da conta não mudou). O folheto do fim mostra a conta.
  - **A cor do monstro entregava o número:** a cor de quem dorme saía do valor (10, 14, 18… Vermelhos; 11, 15… Verdes) e, cruzando com os monstros já vistos, sobravam poucos números possíveis. O experiente que usava isso cravava 35% das rodadas (13% sem). Agora as cores são sorteadas.
- **Campanha depois das correções** (Quebra-Crânio, média de vitórias por bloco de 5 runs, pontos nas árvores ao fim da run 30):

| Jogador    | Runs 1–5 | 6–10 | 11–15 | 16–20 | 21–25 | 26–30 | Pontos |
| ---------- | -------- | ---- | ----- | ----- | ----- | ----- | ------ |
| iniciante  | 2,6      | 3,8  | 3,8   | 8,4   | 8,4   | 12,6  | 47     |
| médio      | 2,6      | 5,6  | 5,0   | 7,0   | 15,2  | 20,2  | 57     |
| experiente | 4,8      | 7,0  | 10,0  | 13,2  | 19,6  | 27,4  | 71     |

As três árvores do Quebra-Crânio somam 88 pontos. Com a Musgo-Podre o iniciante quase não sai do lugar (2 a 5 vitórias por run em 30 runs); com o Olho-de-Vidro o médio faz 5,8 nas primeiras 5 runs.

## Mudanças da versão 16 (árvores maiores, teto da rodada, rivais mais duros)

Pedido: a progressão estava rápida demais (na 2ª run dava para comprar quase uma trilha inteira e montar um combo que cravava fácil e tirava 4 ou mais cartas logo no começo) e rivais e chefes estavam fáceis.

- **Árvores de rei com 17 nós em 6 andares** (eram 9 em 3), **de território com 10 nós em 5 andares** (eram 6) e **do Reino com 19 nós**. Cada andar pede pontos gastos na mesma árvore (rei: 3, 7, 12, 18, 24; território e Reino: 2, 5, 9, 14) e os requisitos agora são "todos" (os finais pedem um dos nós de cima). Ataque à esquerda, defesa à direita. Nós novos de defesa (perder 1 a menos, rival que crava rouba 1 a menos, goblin volta ao perder a rodada), de mão e descarte, de cobre e de "rival começa com 1 a menos".
- **O que facilita cravar foi para o fundo:** roubar carta a mais ao cravar (Saque, Território Frio, Garra de Vidro, Lente, Visão Clara, Propina, Balança, Constelação), ver o monstro (Previsão, Clarão, Onisciência) e margem (Maré Fria, Mira Fina) ficam no andar 4 ou mais. Fúria Nv2 virou o nó Ira (andar 5) e Foco Nv2/Nv3 viraram Garra de Vidro (andar 5). Saque e Território Frio começam pelo cobre e só no último nível roubam carta.
- **Preços:** uma árvore de rei custa cerca de 2.800 a 3.200 de ouro (era ~900), de território ~1.700 a 1.950 (era ~800). Preço da tabela × 0,8 (era × 0,6).
- **Quem já tinha comprado** nas árvores de rei e território recebe o ouro todo de volta (aviso no balcão) e monta de novo. O Reino fica como estava.
- **Teto da rodada:** ao vencer uma rodada você tira no máximo **3 cartas do rival se cravou e 2 se venceu por aproximação** (roubo e eliminação somados; as cartas que ele jogou e perdeu não contam). Bônus a mais não passam do teto; o resultado avisa quando o teto cortou. Constelação sobe o teto de cravar para 4 e Carnificina o de aproximação para 3.
- **Combos:** começa com **1 combo ativo** (eram 2); Mesa de Combos agora tem 2 níveis (até 3). Bando da Cor pede 12 goblins da mesma cor (eram 8). Preços subiram: Bando 80, Exército 200, Quatro Reinos 90, Gêmeos 100, Pesos-pesados 110, Miudeza 130, Elite 120, Família Real 120, Fedor 70.
- **Rivais:** mais cartas desde a primeira partida (7 em vez de 5), chefes +4, palpite melhor nos níveis altos e regiões que apertam mais cedo (veja Rivais).
- **Monstro com alvo alterado** (Caos, itens): a carta mostra uma etiqueta impressa "25 + 5" e o número grande já é o alvo; embaixo da carta, "Alvo 30: monstro 25 + 5". Antes era um texto amarelo pequeno em cima do desenho.
- **Itens com balão:** passar o mouse num item da Bolsa (na mesa, na preparação e na aposta) mostra nome, quando usa, o efeito por extenso com o nível e, se não dá para usar agora, por quê. O balão também abre em item apagado (antes não abria).
- **Medição** (robô, 20 runs por rei, partidas vencidas por run, média dos 4 reis): sem nada 4,4 → 3,3; árvore do rei cheia 12,5 → 18,2 (mas ela custa 3× mais); território cheio 8,0 → 9,0; tudo comprado 38,8 → 35,7. Com 800 de ouro gasto do jeito mais barato, 6,7; com 1.500, 7,6. Antes, 800 de ouro já compravam quase uma árvore de rei inteira.

## Mudanças da versão 15.1 (espiar só com a Luneta)

- **Sem espiada paga na mesa.** O botão "Espiar o monstro por N cobres" e o "Espiar também" saíram. O jogador só espia com o item **Luneta**, que agora é **item de loja**: aparece uma em toda loja do caminho, até **3 compradas na run** (a loja mostra quantas faltam). Não cai em vitória de rodada, baú, acampamento, espólio de chefe nem entra no Arsenal; a Luneta II e III deixaram de existir (era o que permitia ela não sumir).
- **Rival espia só se tiver a habilidade.** Saiu a espiada aleatória de todo chefe (20%, 35% nos "certeiros"). Espiam só o Cobrador (1 de cada 4 rodadas), o Mago do Caos (cerca de 1 de cada 3), a Hidra na cabeça de Gelo e o poder extra Olheiro (Terras distantes). O painel do rival mostra a etiqueta **espia o monstro** em quem tem.
- A missão Mira de elite dava a Luneta; agora dá a Armadilha. Quem já tinha Luneta no Arsenal recebe uma Armadilha no lugar. A missão Curioso conta usos da Luneta.
- Robô (6 runs × 4 reis, árvores cheias): Golem, Javali, Rainha das Aranhas, Rei Lich, Rei Rato e Ogro não espiam mais; a Hidra continua espiando em 36% das rodadas, e 34% das rodadas que ela vence são cravadas. Média de partidas vencidas (árvore do rei, 30 runs): 10,3/12,6/14,4/14,1.

## Mudanças da versão 15 (espiar, chefes que cravam, árvores e Bolsa)

Primeira mudança de regra desde a versão 14: a partir daqui o `npm run paridade` (comparação com a versão 13) deixa de bater, como esperado, e o gabarito (`test/golden.json`) passa a valer.

- **Espiar o monstro tem limite:** no máximo **2 espiadas pagas por partida** (6 e depois 9 cobres; 2 quando o rival espiou, e essa também conta). Antes dava para espiar toda rodada pagando cada vez mais, ou seja, comprar cravadas com cobre. O botão mostra quantas restam.
- **Chefes que espiam cravavam demais.** Um rival que espia agora mira com erro de até 2 para cada lado (antes mirava no alvo exato) e joga 1 goblin a menos. A Hidra era exceção: espiava na cabeça de Gelo sem jogar menos, e espiava de novo pelo próprio poder, até sob a Névoa. Agora a cabeça de Gelo espia como os outros (Névoa bloqueia) e joga no máximo 2.
- **Medição** (robô, 6 runs × 4 reis, árvores cheias): das rodadas que a Hidra vencia, 54% eram cravadas; agora 33%. Rei Lich 57% → 42%, Cobrador 53% → 27%, Javali 71% → 45%. O chefe continua vencendo rodadas; só não vence quase sempre cravando. Média de partidas vencidas (rei com a árvore do rei, 30 runs): 13,6/15,5/14,6/13,2 → 11,0/14,3/15,9/12,0.
- **Árvores: devolver pontos.** Na loja do início, cada nó comprado tem **Devolver** (o último nível, com o ouro todo de volta) e cada árvore tem **Devolver todos os pontos**. Não deixa devolver o que outro nó comprado exige, nem encolher a Mochila ou o baralho abaixo do que você já tem; a Bolsa e os combos levados se ajustam ao novo limite.
- **Descartar item da Bolsa:** na loja do caminho (e no acampamento, com a Bolsa cheia) aparece a sua Bolsa com **Descartar** em cada item, para abrir vaga e trocar.
- **Reforços** explicado: "Use antes da partida: ela começa com 15 (17, 20) cartas na mão em vez de 10."

## Mudanças da versão 14.1 (fundo escuro com cordel)

- O fundo marrom (kraft e madeira) saiu: as cartas e caixas de cordel agora ficam sobre o fundo escuro do jogo original. O padrão é **Ardósia** (cinza do jogo de mesa); no botão **Fundo** da barra de cima o jogador troca para **Feltro** (mesa verde, como a versão 12), **Noite** (azul-anil) ou **Kraft** (o marrom da versão 13). Fica salvo no navegador.
- Só o fundo, a barra, a mesa e o verso das cartas mudam; cartas, papel, tinta e carimbo são os mesmos em todos.
- Interface escura: painéis, janelas, placares e botões ficaram escuros com texto claro, como no jogo de mesa. Só o que é impresso continua papel claro com tinta preta (cartas, folhetos, cenas, retratos, o pacote e as caixas coloridas de Caos, chefe e Magia), e o papel virou cinza em vez de bege. Assim as cartas de cordel se destacam sobre a interface, em vez de competir com quadros claros.

## Mudanças da versão 14 (projeto estruturado)

O jogo saiu do arquivo único e virou um projeto organizado, com a mesma estrutura do `garodtt/falencia`: TypeScript + React 19 + Zustand + Tailwind v4 (tokens das escalas do Radix Colors) + Radix Primitives, ferramentas do Vite+ (`vp`), testes e publicação automática.

- **Regras iguais, comprovado.** O motor (`src/game/`) foi portado linha a linha. Um robô joga runs inteiras com sorteio fixo no motor novo e na versão 13 (lida do histórico do git, num navegador de mentira) e as rodadas saem idênticas, texto por texto, em todos os reis e configurações de árvore, inclusive uma run até o Rei Falido (`npm run paridade`). Um gabarito (`test/golden.json`) trava o motor novo. O projeto não guarda mais HTML: o único é o `index.html` de uma linha que monta o React.
- **Cartas legíveis.** Toda carta de goblin mostra as características escritas no rodapé (ícone + abreviação: Chp, Cic, Mon, Fed, Mal, Per) e os slots de Magia em losangos embaixo do número (vazio = papel, cheio = roxo). Número, slots e as primeiras características ficam na metade esquerda da carta, a parte que aparece na mão em leque. O balão (passar o mouse) continua com tudo por extenso.
- **Mesa cabe na tela.** A mesa ocupa exatamente a altura da janela e a carta se ajusta à altura (a mão sempre visível). O placar e as cartas jogadas ficam ao lado do monstro (você à esquerda, o rival à direita), o que economiza duas faixas. No celular em pé, a mesa ocupa a tela e o painel do rival/Caos/você vai para baixo.
- **Textos que quebravam.** A escolha de rei virou um cartão só (setas e os 4 retratos embaixo), sem cartas laterais sobrepostas; o botão "Começar com..." quebra linha em vez de vazar.
- **Janelas** viraram dados tipados (o motor diz título, texto e escolhas; a tela desenha com Radix Dialog), não mais HTML em texto.
- **Sandbox** em `#/sandbox`: todas as cartas, peças, tokens e a mesa em 12 momentos reais (runs do robô paradas no momento), em desktop e celular.
- Fontes servidas pelo próprio site (Alegreya e Alegreya SC), sem depender do Google Fonts.
- O progresso salvo continua na mesma chave (`falencia-roguelike-v2`): quem já jogava não perde nada.

## Mudanças da versão 13 (identidade de cordel)

Pesquisa: sinais de interface feita por IA (caixas arredondadas iguais, brilhos, rótulos em cima de tudo, gradientes, animação em tudo), jogos de referência (Darkest Dungeon, Papers, Please, Inscryption, Buckshot Roulette, Card Shark, Pentiment, Balatro, Slay the Spire, Hades) e literatura de cordel com xilogravura.

- **Identidade de folheto de cordel**: papel kraft, folhetos coloridos por território, tinta preta, carimbo vermelho como único destaque; fontes Alegreya e Alegreya SC; cantos quase retos, sem brilhos nem gradientes.
- **Retratos em xilogravura gerados** para cada goblin a partir das características (chapéu, cicatriz, monóculo, fedor, olho maluco, pereba); reis com coroa; rivais com retrato e expressão (debocha quando vence, murcha quando perde); monstro em xilogravura invertida, dormindo de olhos fechados.
- **Cartas como folhetos**: número grande no canto (leitura em leque), raridade em losangos, slots de Magia como furos; carta jogada mostra o valor que realmente contou (ex.: 0 pela maldição).
- **Mesa de madeira**: rival sentado do outro lado; placar em papeletas com a soma montada (16 + 8 = 24); resultado como carimbo (CRAVOU!, RODADA SUA, RODADA DO RIVAL, EMPATE).
- **Início como capa de cordel** ("A peleja da Rainha Musgo-Podre contra o Rei Falido") e balcão com objetos talhados: Baú do baralho, Barraca do Reino, Arsenal, Livro de Magias.
- **Aposta como nota promissória** assinada, com o cartaz de "Procura-se" do rival; **fim de run como folheto em sextilha** com carimbo FALIDO/FALIDA, guardado na **Estante de cordéis** (a estante saiu na v23.1).
- **Chefe visível antes**: a aposta e a trilha dizem qual chefe espera na próxima partida múltipla de 5.
- **Escrivão**: dicas curtas na mesa nas 3 primeiras partidas das 3 primeiras runs.
- Evento e Acampamento redesenhados em xilogravura.

## Mudanças da versão 12 (game feel e telas)

Base: pesquisa sobre Balatro (camadas de resposta em cada jogada), Slay the Spire (tela limpa, dica nas palavras-chave), Inscryption (mesa física), Game UI Database e textos sobre carga cognitiva no HUD. Animações feitas com a Web Animations API do navegador, sem biblioteca externa.

- **Resposta a cada ação**: cartas voam da mão para a mesa e de volta; a mão nova é distribuída; placares contam até o valor na revelação; o resultado aparece com um pulo; a mesa treme e pisca (forte ao cravar, leve ao perder); moedas voam até o contador de cobres e de ouro.
- **Mão no padrão Balatro**: passar o mouse sobe 12px e aumenta 5%; selecionada sobe 24px e aumenta 8%. O monstro adormecido "respira".
- **Sons gerados no navegador** (clique, jogada, revelação, vitória, cravada, derrota, moeda, pacote), com botão de som no topo.
- **Evento e Acampamento** viraram cenas ilustradas (estrada com placa, fogueira animada) com escolhas em cartas grandes.
- **Fim de run** virou um recibo de falência: vitórias, chefes, partida alcançada e a conta do ouro linha a linha.
- **Galeria** virou álbum de cartas (vazias com o desafio embaixo); **missões do Arsenal** viraram lista compacta com prêmio.
- **Loja do caminho** com prateleira e preço em moeda; **Regras** em 4 passos ilustrados; avisos descem do topo.
- Respeita "reduzir movimento" do sistema: sem animações nem tremor.

## Mudanças da versão 11 (visual)

- **Direção de arte de taverna**: madeira escura, latão e pergaminho; mesa de feltro verde com moldura de madeira (referências: Balatro, Slay the Spire, Inscryption). Fontes Lilita One (títulos e números) e Nunito (texto).
- **Cartas de goblin** em pergaminho com o rosto na cor do território e número grande; verso vermelho com medalhão; monstro com moldura brilhante.
- **Mesa reorganizada**: coluna lateral com Rival, Caos e Você; no feltro, só o jogo (cartas do rival, monstro com placar dos dois lados, sua mão em leque, ações e Bolsa). Instruções numa linha; histórico e passivas recolhidos.
- **Barra do topo** enxuta: progresso até a partida 50, cobres e ouro como moedas, brasão do rei.
- **Tela inicial em estilo tela de título** (como Balatro): logo grande, carta do rei no centro com o baralho em leque atrás, botão Jogar e 4 botões coloridos (Baralho, Loja, Arsenal, Magias); o resto virou uma linha discreta. **Aposta** **Aposta** com cartaz de "procurado" do rival e condições em blocos clicáveis; **Vitória** com faixa comemorativa.
- Funciona no celular: a mesa vem primeiro e o Caos aparece dentro do feltro.

- **Trilha mais espaçada**: paradas (loja, evento, acampamento) só depois das partidas 2 e 4 de cada bloco de 5 (2, 4, 7, 9, 12…); nas outras você segue direto para a próxima partida. O Acampamento ficou melhor para compensar: 1 item e 2 cobres, ou 6 cobres. Simulação: mesma duração média de run (14,6 → 14,3 partidas, dentro do ruído).
- **Dica ao passar o mouse** nas cartas de goblin: número, cor, raridade, características com ícone, o que a maldição do monstro faz e cada slot de Magia (vazio ou com a Magia e o efeito).
- **Slots de Magia visíveis**: bolinhas no canto de cima da carta (vazias com aro dourado, cheias em roxo brilhante) e legenda na tela de Baralho.

## Mudanças da versão 10.1

- **Baralho até 30**: Baralho maior agora tem 5 níveis de +2 (70/110/155/215/290 ouro).
- **Regiões das Terras distantes**: Fronteira (21–30), Ermos (31–40), Abismo (41–49), com rivais cada vez mais duros (mão maior, veteranos, margem ±1, elimina 2, rouba 3, Caos Pesado, espionagem).
- **Fim da jornada**: partida 50 contra **O Rei Falido** (3 baralhos, 3 fases). Vencer conclui a run com +150 ouro e tela de vitória.
- Simulação com tudo comprado: 29% das runs conquistam o Trono.

## Mudanças da versão 10

Esta página compara a versão 9 com a 10: o que era, como ficou e por quê. Ela segue as 7 etapas do plano. Os valores das tabelas são os finais, depois da calibração da Etapa 7. As linhas da Etapa 7 explicam o que precisou ser corrigido depois que as simulações rodaram.

### Resultado em números

| Medida                                                | Versão 9                                  | Versão 10                                      |
| ----------------------------------------------------- | ----------------------------------------- | ---------------------------------------------- |
| Partidas vencidas por run, sem nada comprado          | 4,0 a 5,0                                 | 4,3 a 5,5                                      |
| Partidas vencidas por run, com tudo comprado          | 25,2 a 30,4                               | 39,7 a 47,7                                    |
| Progressão (média das primeiras 15–20 runs)           | 9,2 a 16,2 (Olho-de-Vidro muito à frente) | 10,0 a 13,6 (reis próximos)                    |
| Rodadas por partida da Musgo-Podre                    | 7                                         | 5,6                                            |
| Vitória contra o Javali Coroado (partida 5)           | 86,8%                                     | 96,6%                                          |
| Vitória contra o Rei Lich (partida 40)                | 80,5%                                     | 100% (17 partidas; com o Ritual interrompível) |
| Rodadas vencidas com Monstro Faminto                  | 69,0%                                     | 58,0%                                          |
| Rodadas vencidas no geral                             | 61,8%                                     | 61,6%                                          |
| Ouro para completar um rei (rei + território + Reino) | cerca de 2.250                            | cerca de 3.200 (+400 em combos)                |
| Magias / itens com coleção / combos                   | 28 / não / automáticos                    | 41 / Arsenal com 24 missões / 9 comprados      |

### Etapa 1 — Regras base, glossário e nomes

| Tema                            | Antes (v9)                                      | Agora (v10)                                                                                                                      | Motivo                                                        |
| ------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Moeda da run                    | "moedas da run"                                 | **Cobre** (cobres)                                                                                                               | Separar bem da moeda permanente (Ouro)                        |
| Melhoria de moedas iniciais     | Carteira                                        | **Cofrinho**                                                                                                                     | Não confundir com a Bolsa                                     |
| Juros (Dente)                   | Juros de Ouro                                   | Juros                                                                                                                            | Rende cobre, não ouro                                         |
| Trilha amarela                  | Moeda da Sorte                                  | Cobre da Sorte                                                                                                                   | Consistência                                                  |
| Baralho                         | Fixo em 20                                      | 20, ou 22 com **Baralho maior** (Árvore do Reino, 70 ouro)                                                                       | Pedido: baralho expansível (testamos +4 e ficou forte demais) |
| Roubados no fim da partida      | Entravam só se houvesse vaga; o resto se perdia | Com baralho cheio, aparece "Roubados sem espaço": trocar cada um por uma carta do baralho (que volta no fim da run) ou deixar    | Escolha do jogador, nada some sem aviso                       |
| Mão                             | Sem limite na partida (não documentado)         | Igual, agora explicado no glossário                                                                                              | Dúvida do jogador                                             |
| Cemitério                       | Zera a cada partida (não documentado)           | Igual, agora explicado                                                                                                           | Dúvida do jogador                                             |
| +1 descarte com 14 da mesma cor | Automático                                      | Só com a passiva **Afinidade de cor** (Reino Nv2, 50)                                                                            | Pedido: virar compra                                          |
| Bolsa                           | 5 → 6 → 8 → 10                                  | **2** → 4 → 6 → 8 → 10 (4 níveis: 15/30/50/70 ouro); Dente-de-Ouro +2 vagas                                                      | Pedido: começar com 2; Dente valoriza itens                   |
| Espiar o monstro                | Só quando o rival espiava, por 2                | Continua 2 quando o rival espia; em qualquer outra rodada, **6 cobres, +3 a cada vez na mesma partida** (v15: até 2 por partida) | Pedido: opção cara                                            |
| Aposta                          | Texto curto                                     | Explicação com exemplo numérico na tela de aposta                                                                                | Pedido: explicar melhor                                       |
| Ouro                            | Só o total no fim                               | Fim da run mostra a conta: sobra + Dente + vitórias×6 + chefes×20 + bônus                                                        | Pedido: detalhar ouro                                         |
| Glossário                       | Não havia                                       | Botão "Glossário" no início, 16 termos                                                                                           | Sugestão minha: normalizar termos                             |

### Etapa 2 — Itens viram coleção (Arsenal) e missões

| Tema                          | Antes (v9)                      | Agora (v10)                                                                                                                                                        | Motivo                                                 |
| ----------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Itens iniciais da run         | Porrete fixo + 1 comum sorteado | A Bolsa sai do **Arsenal**: você escolhe quais itens levar (até o tamanho da Bolsa)                                                                                | Montar estratégia antes da run, como o baralho         |
| Itens no começo do jogo       | Nenhum permanente               | 2 itens básicos junto com os goblins: 1 de soma (Porrete, Pé de Cabra ou Ajuste Fino) e 1 entre Grito de Guerra, Poção Maluca, Pomada de Pereba e Escudo de Panela | Pedido (o item de soma garantido segura o começo)      |
| Itens permanentes             | Não existiam                    | Itens do Arsenal são permanentes; gastos na run, voltam no fim dela                                                                                                | Coleção de itens                                       |
| Itens achados na run          | Somem no fim                    | Continuam descartáveis (lojas, vitórias, eventos)                                                                                                                  | Separar coleção de consumíveis                         |
| Como ganhar itens permanentes | —                               | **24 missões** (cada uma dá um item específico) + espólio de chefes (35% nos chefes, garantido nos complexos, 30% de raro)                                         | Pedido: forma diferente da dos goblins                 |
| Forja                         | —                               | Subir item do Arsenal para Nv2 (30 ouro) e Nv3 (70 ouro)                                                                                                           | Sugestão minha: dar uso ao ouro e progressão aos itens |
| Tela nova                     | —                               | **Arsenal**: Bolsa da próxima run, itens, forja e lista de missões com status                                                                                      | Interface da coleção                                   |
| Preparar run                  | Só Magias                       | Mostra a Bolsa da run e leva ao Arsenal                                                                                                                            | Lembrar o jogador do kit                               |

Missões: Primeira vitória (Ajuste Fino), Mão quente (Chapéu), Sem arranhão (Amuleto), Bolso cheio (Saco de Cobres), Caçador de chefes (Escudo), Olho treinado (Monóculo), Nuvem verde (Nariz de Ferro), Veterano da estrada (Pá de Coveiro), Curioso (Sino), Mãos ocupadas (Mão Leve), Ladrão de goblins (Ladrão de Túmulos), Domador do Caos (Selo Real), Uma cor só (Bandeira), Embaralhador (Fuga Fedorenta), Isca viva (Isca), Mestre dos disfarces (Disfarce), Sem trocar nada (Saco Furado*), Relâmpago (Tambor*), Longe de casa (Bola de Cristal*), Apostador (Rasteira*), Quebra-regras (Mordaça*), Mira de elite (Armadilha), Rei da estrada (Pancada*), Terras distantes (Reforços*). (* raro)

### Etapa 3 — Goblins, raridade, combos e Magias

| Tema                 | Antes (v9)                                         | Agora (v10)                                                                                                                 | Motivo                                         |
| -------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Repetidos            | Já possíveis, mas limitados pela Mochila (máx. 50) | Mochila até 100; **Molde**: cópia Básica de qualquer goblin por 12 ouro (baralho todo de 2 Azul é possível)                 | Pedido                                         |
| % de raridade        | Só no guia                                         | Mostrada em cada pacote, com o bônus de Sorte                                                                               | Pedido                                         |
| Melhoria de raridade | Sorte nos pacotes no Nível 3 do Reino (até +15%)   | Sorte nos pacotes no **Nível 1**, 4 níveis (até +20%)                                                                       | Pedido: algo para comprar e evoluir            |
| Combos               | Automáticos (8 da cor ±1; 14 +1 descarte; 20 ±2)   | **9 combos comprados** na loja, 2 vagas (3 com Mesa de Combos); só valem se o baralho cumprir a condição; alguns se excluem | Pedido: comprar e pensar se faz sentido juntar |
| Fusão                | Texto curto                                        | Regras completas na tela; **ápice** = Lendária com as 6 características (depois disso só muda número e cor)                 | Dúvida do jogador                              |
| Magias               | 28, textos curtos                                  | **41 Magias**, todas com "quando" e números claros; 13 novas                                                                | Pedido                                         |
| Desafios de Magia    | 5 lendárias                                        | **11**: Faísca e Sombra (básicas, desafios simples), Eco, Maestro, Dragão, Ampulheta + as 5 antigas                         | Pedido: mais desafios em mais categorias       |

### Etapa 4 — Reis e árvores

| Tema             | Antes (v9)                                                | Agora (v10)                                                                                                                                                                                                                                                                                                                        | Motivo                                                                          |
| ---------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Atordoar         | Rival joga até 2 goblins, sem itens                       | Rival joga **só 1 goblin**, sem itens                                                                                                                                                                                                                                                                                              | Pedido                                                                          |
| Brotar           | A cada 2 rodadas, só com menos cartas que o rival         | **A cada 3 rodadas**, também com o mesmo número de cartas; a Raiz Mestra volta para 2 rodadas e acrescenta efeitos                                                                                                                                                                                                                 | Pedido (Brotar forte); a condição ficou mais fácil para a Musgo não morrer cedo |
| Árvores dos reis | 3 ramos de 1 nível + upgrades + final                     | **4 ramos de 3 níveis** + 3 nós de 2 níveis que exigem **Nv2** do ramo de cima + final de 2 opções                                                                                                                                                                                                                                 | Pedido: níveis, preço crescente e requisito de nível mínimo                     |
| Novas mecânicas  | —                                                         | Rugido, Cabeça de Aríete (empate em rodada de atordoar vira vitória), Intimidar, Saque de Guerra (cobre por eliminação), Raiz Mestra, Espinheiro, Praga Verde, Adubo novo, Marcar (anula um número), Visão Clara, Leitura (vê quantos goblins o rival joga), Lente Polida nova, Leilão (troca carta com o rival), Agiota (apostas) | Pedido: variedade, não só melhorias                                             |
| Olho-de-Vidro    | Previsão até 2× (Clarividência) e Lente que roubava carta | Previsão com 3 níveis mas no máximo 2 usos (Nv3 revela o próximo Caos); Lente Polida rouba carta só contra monstro de duas cores                                                                                                                                                                                                   | Progredia rápido demais (16,2 contra 9–11); agora 12,0, no meio dos outros      |
| Musgo-Podre      | Partidas longas (7 rodadas)                               | Ramos que tiram cartas do rival (Raiz Mestra Nv2, Espinheiro, Praga Verde, Adubo)                                                                                                                                                                                                                                                  | Partidas mais curtas                                                            |
| Árvore do Reino  | 4 níveis com requisito simples                            | Requisitos por nível mínimo (ex.: Baralho maior pede Mochila Nv2), novas: Baralho maior, Afinidade de cor, Mesa de Combos                                                                                                                                                                                                          | Pedido                                                                          |

### Etapa 5 — Chefes e balanço

| Tema               | Antes (v9)                                      | Agora (v10)                                                                                                                                                                       | Motivo                              |
| ------------------ | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Baralho dos chefes | Fixo                                            | **2 ou 3 baralhos possíveis** por chefe, sorteados e revelados só na rodada 2                                                                                                     | Pedido: não saber tudo              |
| Estratégia         | Igual a todos                                   | **Alto, certeiro, imitador, blefe e cabeças** (cada chefe mira de um jeito)                                                                                                       | Pedido                              |
| Fases              | Não havia                                       | Todo chefe muda de fase quando perde parte das cartas: Fúria do Javali, Casulo, Desmoronar, Bagunça, Pisotear, Penhora → Execução, Duas Cabeças, Troca de Mãos → Inversão, Ritual | Pedido: quebrar a lógica do jogador |
| Javali Coroado     | Margem ±1 o tempo todo                          | Sem margem na 1ª fase; só ganha margem ±1 e joga 3 na Fúria                                                                                                                       | Mortes cedo na partida 5            |
| Rei Lich           | 3 cartas voltam a cada 3 rodadas desde o começo | Ritual só na 2ª fase, 2 cartas, e **cravar interrompe o ritual por 3 rodadas**                                                                                                    | Parede na partida 40 (80,5%)        |
| A Hidra            | Sempre no máximo 2 goblins                      | Cabeças: Fogo (3 goblins, mira alto), Gelo (espia, 2 goblins), Veneno (elimina 2)                                                                                                 | Estava fácil (95%) e sem graça      |
| Monstro Faminto    | Rival ignorava o aumento                        | Rival passa a contar os goblins na mesa                                                                                                                                           | Estava fácil (69%)                  |
| Espiada do rival   | O guia dizia "46,6% das rodadas"                | Corrigido: só chefes que espiam (Cobrador, Mago, Hidra/Gelo); 46,6% era a sua vitória quando ele espiava                                                                          | Erro no guia                        |

### Etapa 6 — Visual

| Tela                    | Antes (v9)                      | Agora (v10)                                                                                                                                                   | Motivo                                             |
| ----------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Escolha de rei          | Botões em grade                 | **Carrossel** com cartão grande do rei, vizinhos inclinados e apagados, setas, pontos e teclas ← →                                                            | Pedido: algo de videogame que cresça com mais reis |
| Pacotes                 | Cartas apareciam viradas        | **Pacote de figurinha**: embalagem metalizada balançando; ao clicar, a ponta rasga, o pacote cai e as cartas saem voando e girando, uma de cada vez           | Pedido                                             |
| Loja do início          | Uma página vertical com cartões | **Abas** (Reis, Árvore do rei, Território, Reino, Combos) e **árvore de habilidades** com nós ligados por linhas, pontos de nível e painel lateral de detalhe | Pedido: filtros claros e árvore de videogame       |
| Mochila/Baralho         | Uma carta por vez               | **Seleção múltipla**: marcar várias e mover para Mochila ou Baralho de uma vez (e "Marcar Mochila toda")                                                      | Pedido                                             |
| Slots de Magia na carta | Pontinhos minúsculos            | Quadrados no canto da carta: tracejado = vazio, roxo com inicial = Magia; no detalhe, lista de slots com nome e efeito                                        | Pedido                                             |
| Trilha                  | Dois botões                     | **Mapa** em pergaminho: caminho percorrido, "Você", a estrada que se divide em dois e se junta na próxima partida (chefe em vermelho)                         | Pedido: estilo Inscryption                         |

### Etapa 7 — Calibração com simulações

| Ajuste                          | Antes                                                                                                                | Depois                                                                                                                                             | Motivo                                                                        |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Terras distantes (novo)         | Rivais só cresciam até 14 cartas e 1 poder de veterano                                                               | Mão +1 a cada 5 partidas depois da 20; 2 veteranos na 35; margem ±1 na 26, elimina 2 na 36, rouba 3 na 46                                          | Com tudo comprado as runs passavam de 80 partidas                             |
| Musgo-Podre                     | Raízes Nv3 devolvia 2, Adubo +2 cartas, Raiz Mestra Nv2 comprava carta, Praga Verde 3/2 rodadas, Espinheiro 100%     | Raízes Nv3 +2 cobres, Adubo +1 carta, Raiz Mestra Nv2 escolhe a maior carta, Praga Verde 4/3, Espinheiro 50%                                       | Musgo era o mais forte com tudo                                               |
| Quebra-Crânio                   | Pancada Nv2 atordoava a cada 2 rodadas; Rugido tirava 1 goblin; Crânio Duro 3×; Carnificina também roubava ao cravar | Atordoar sempre a cada 3; Rugido limita a 2 goblins; Crânio Duro 2× (+1 cobre no Nv3); Carnificina só aproximação                                  | Atordoar com 1 goblin ficou muito forte em combinação                         |
| Olho-de-Vidro                   | Previsão até 3×; Lente dava margem ±2 em monstros de 2 cores                                                         | Previsão até 2× (Nv3 revela o próximo Caos); Lente rouba +1 carta                                                                                  | Excesso de espiadas e margem                                                  |
| Dente-de-Ouro                   | Só cobres por vitória; Gorjeta por 2 cobres                                                                          | +1 item descartável por partida vencida; Gorjeta por 1 cobre; Juros Nv3 dá +1 carta com 20+ cobres; Propina Nv2 dá +2 cobres ao cravar com Gorjeta | Ficava atrás com tudo e na progressão (6,9 → 10,0)                            |
| Árvore do Reino                 | Baralho maior +4; Mesa de Combos +2                                                                                  | Baralho maior +2; Mesa de Combos +1                                                                                                                | Amplificavam demais                                                           |
| Combos Elite e Pesos-pesados    | Sempre ativos                                                                                                        | Só quando a rodada usa as cartas da condição                                                                                                       | Fortes demais com 3 combos                                                    |
| Chefes                          | Fases enfraqueciam alguns (Aranha perdia a teia; Lich parava com 1 cravada)                                          | Aranha mantém a teia; cravar interrompe o Ritual por 3 rodadas; chefes espiam 20–35% das rodadas                                                   | Chefes estavam fáceis (73–93% de rodadas vencidas)                            |
| Começo de jogo                  | Rival com 6 cartas nas partidas 1–3; itens iniciais totalmente sorteados                                             | Rival com 5 cartas nas partidas 1–3 e 7 nas partidas 4–5; 1 dos 2 itens iniciais é sempre de soma                                                  | Com Bolsa de 2 vagas e sem combo grátis, as mortes antes da partida 5 subiram |
| Brotar (Musgo-Podre)            | Só com menos cartas que o rival                                                                                      | Também com o mesmo número de cartas; Raiz Mestra Nv3 devolve 2 cartas                                                                              | Musgo-Podre morria cedo demais sem compras                                    |
| Colheita (final da Musgo-Podre) | Cartas eliminadas sempre iam para a sua mão                                                                          | 50% de chance                                                                                                                                      | Com tudo comprado, a Musgo-Podre com Colheita passava de 70 partidas          |

Guia completo da versão 10 (tabelas de reis, árvores, itens, Caos, rivais, chefes, desbloqueios e relatório): ver o documento do guia.

## Mudanças da versão 9

- **Começo da run mais acolhedor:** nas partidas 1 a 3 só saem 6 Caos Leves que não punem (Lua Cheia, Tesouro no Covil, Mercado Ambulante, Festa do Território, Horda, Trégua). Até a partida 5, todos os Leves; Médios a partir da 6.
- **Território Amarelo:** Ouro de Tolo virou Balança Dourada (Gorjeta ±2 · rodada vencida com Gorjeta elimina +1 · cravar com Gorjeta rouba +1; nada disso soma com Propina ou Magnata), para a árvore valer mesmo sozinha.
- **Musgo-Podre mais rápido de jogar:** Raízes Profundas e Floração deixam de dar um 2º uso e passam a tirar 1 carta do rival a cada uso; Brotos Nv3 e Ciclo Eterno também tiram 1 carta do rival; Musgo Macio 15/25/35%.

## Mudanças da versão 8

- **Mira Fina:** margem ±2 com monstros Azuis e Verdes, ±1 nos outros (antes ±2 sempre).
- **Território Amarelo:** Moeda da Sorte deixa a 1ª Gorjeta grátis a cada 2 rodadas / toda rodada / toda rodada e com ±1 a mais.
- **Brotar (Musgo-Podre):** só a cada 2 rodadas, para as partidas ficarem mais curtas.
- **Colheita:** a carta colhida vai para a mão, não para o fundo do monte.
- **Lama Grudenta:** somas de 20 a 30 contam 3 mais longe (eram 5).
- **Rival que espia:** joga 1 goblin a menos naquela rodada.

## Mudanças da versão 7

- **Caos refeito para o tema:** 25 Caos em 4 famílias (Monstro, Disputa, Goblins, Espólio), com peso Leve, Médio ou Pesado conforme o avanço da run. 12 Caos são novos (Lua Cheia, Névoa do Pântano, Monstro Faminto, Festa do Território, Tropa Unida, Duelo Solitário, Horda, Tesouro no Covil, Cobrador de Impostos, Noite de Saque, Trégua, Peste Goblin) e os 13 antigos ganharam nomes da caçada.
- **Caça ao Líder:** quem começou com mais cartas não tem margem e perde os empates.
- **Itens novos:** Sino de Alarme (reação: se o rival espiar, você vê também) e Selo Real (cancela o Caos da rodada). NÃO! virou Rasteira e Profecia do Caos virou Bola de Cristal.
- **Rival que espia:** além do aviso, dá para pagar 2 moedas da run e espiar também.
- **Mago do Caos e Cobrador:** o Mago espia em 1 de cada 3 rodadas e o Cobrador em 1 de cada 4.
- **Javali Coroado:** na partida 5, sem a mão maior de chefe.
- **Musgo-Podre:** Fotossíntese a cada 4/3/2 rodadas e só com menos cartas que o rival; Musgo Macio 20/35/50%; Ciclo Eterno a cada 2 rodadas, com 5+ cartas no cemitério.
- **Quebra-Crânio:** Carnificina também faz a cravada roubar +1.
- **Dente-de-Ouro:** até 30 moedas que sobram valem o dobro em ouro; Moeda da Sorte agora deixa a 1ª Gorjeta da rodada grátis (a cada 3/2/1 rodadas); Baú do Reino dá itens de soma.

## Mudanças da versão 6

- Ouro no fim da run: moedas + 6 por vitória + 20 por chefe (era 3 e 10). Todos os nós das árvores custam 60% do preço antigo.
- Árvore do território refeita com efeitos que valem toda partida: Saque, Sangue Quente (agora para goblins Vermelhos), Pele Grossa, Recrutas 1/2/3; Fotossíntese, Musgo Macio; Clarão (ver o monstro 1–3× por partida), Território Frio (cravar); Baú do Reino, Moeda da Sorte.
- A run começa com 2 itens (Porrete + 1 comum). Nas partidas 1 a 3 o rival tem 6 cartas.
- Quando o rival espia o monstro, a mesa mostra um aviso vermelho.
- Caça ao Líder: o líder vence se ficar a até 2 do monstro (antes, só cravando).
- Juros de Ouro e Juros Compostos dão no máximo +5 moedas por partida.
- Dente-de-Ouro: Propina faz a cravada com Gorjeta roubar +1 carta; Magnata faz toda rodada vencida com Gorjeta eliminar +1.
- Mira Fina agora dá margem ±2 (antes ±1, igual à habilidade base do Olho-de-Vidro).
- A Hidra espia em 1 de cada 3 rodadas.

## Árvores de habilidade

Compradas com ouro na loja do início. Desde a versão 22 cada árvore tem 4 ramos com nome e 8 andares: os da árvore do rei abrem com a **maestria** (partidas jogadas com aquele rei); os do território e do Reino, com pontos gastos naquela árvore. Cada nó pede o de cima no mesmo ramo; no andar 5 da árvore do rei há uma escolha 1 de 2; no andar 7 de cada ramo, uma habilidade-chave (forte, com custo). Devolver pontos é de graça.

Efeitos simples que se repetem entre as árvores somam, mas cada um tem teto: cartas a mais na mão +2, descartes +2, rival começa com 1 a menos, perder 1 a menos por aproximação 2× por partida, rival rouba 1 a menos 2× por partida, 1 goblin volta ao perder 2× por partida, cobres por rodada vencida +3.

### Árvore do rei

Os andares abrem com a **maestria** (partidas jogadas com aquele rei): andar 2: 10, andar 3: 22, andar 4: 40, andar 5: 62, andar 6: 90, andar 7: 120, andar 8: 160. O ouro compra as habilidades.

**Rei Quebra-Crânio** (45 habilidades; ramos: Brutamontes, Atordoador, Cabeçada, Couraça)

| Andar            | Ramo        | Habilidade                   | Efeito                                                                                                                                                                                     | Ouro            |
| ---------------- | ----------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- |
| 1                | Brutamontes | Briguento                    | Nv1: +1 cobre a cada rodada vencida<br>Nv2: +2 cobres a cada rodada vencida                                                                                                                | 25 / 45         |
| 1                | Atordoador  | Couro de Javali              | +1 descarte por partida                                                                                                                                                                    | 35              |
| 1                | Cabeçada    | Crânio Duro                  | Nv1: 1× por partida: quando for perder cartas, perde 1 a menos<br>Nv2: 2× por partida<br>Nv3: E cada uso dá +1 cobre                                                                       | 25 / 45 / 70    |
| 1                | Couraça     | Casca Grossa                 | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                                                | 30 / 55         |
| 2 (maestria 10)  | Brutamontes | Fúria                        | Vencer por aproximação elimina 2 cartas em vez de 1                                                                                                                                        | 70              |
| 2 (maestria 10)  | Brutamontes | Punho Fechado                | Nv1: Seus goblins Vermelhos valem +1 quando jogado sozinho.<br>Nv2: Seus goblins Vermelhos valem +2 quando jogado sozinho.                                                                 | 70 / 110        |
| 2 (maestria 10)  | Atordoador  | Fome de Briga                | +1 carta na mão no começo de cada partida                                                                                                                                                  | 80              |
| 2 (maestria 10)  | Atordoador  | Zonzo                        | O rival começa cada partida com 1 item(ns) a menos.                                                                                                                                        | 70              |
| 2 (maestria 10)  | Cabeçada    | Testa Dura                   | Ao vencer por aproximação, elimina 1 carta(s) a mais contra chefes.                                                                                                                        | 70              |
| 2 (maestria 10)  | Couraça     | Lamber as Feridas            | Nv1: 1× por partida: ao perder a rodada, 1 dos goblins que você jogou volta para a mão<br>Nv2: 2× por partida                                                                              | 60 / 95         |
| 2 (maestria 10)  | Couraça     | Couro Curtido                | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                                                           | 70              |
| 3 (maestria 22)  | Brutamontes | Saque de Guerra              | Nv1: Cada carta que você elimina do rival dá +1 cobre<br>Nv2: E a cada 4 cartas eliminadas na partida, +1 descarte                                                                         | 90 / 130        |
| 3 (maestria 22)  | Brutamontes | Bolsa de Briga               | Nv1: +2 cobre(s) a cada cravada.<br>Nv2: +4 cobre(s) a cada cravada.                                                                                                                       | 120 / 185       |
| 3 (maestria 22)  | Atordoador  | Pancada                      | Nv1: Na rodada de atordoar, o rival perde 1 carta aleatória da mão<br>Nv2: Na rodada de atordoar, você compra 1 carta do monte<br>Nv3: Na rodada de atordoar, sua margem aumenta em 1      | 90 / 130 / 170  |
| 3 (maestria 22)  | Atordoador  | Eco do Rugido (ativa)        | Nv1: Ativa, 1× por partida: o rival joga no máximo 2 goblins nesta rodada.<br>Nv2: Ativa, 2× por partida: o rival joga no máximo 2 goblins nesta rodada.                                   | 120 / 185       |
| 3 (maestria 22)  | Cabeçada    | Cabeça de Aríete             | Nv1: Empates em rodadas de atordoar contam como vitória sua por aproximação<br>Nv2: Em qualquer empate, as cartas jogadas pelo rival vão para o cemitério (as suas voltam)                 | 90 / 130        |
| 3 (maestria 22)  | Cabeçada    | Investida                    | Ao cravar, rouba 1 carta(s) a mais na 1ª rodada da partida.                                                                                                                                | 120             |
| 3 (maestria 22)  | Couraça     | Lombo Duro                   | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                                                          | 120             |
| 4 (maestria 40)  | Brutamontes | Tropel                       | O rival começa cada partida com 1 carta a menos                                                                                                                                            | 200             |
| 4 (maestria 40)  | Brutamontes | Marreta                      | Nv1: Seus goblins Vermelhos valem +1 quando você joga 3 goblins.<br>Nv2: Seus goblins Vermelhos valem +2 quando você joga 3 goblins.                                                       | 170 / 265       |
| 4 (maestria 40)  | Atordoador  | Rugido (ativa)               | Nv1: 1× por partida: nesta rodada o rival joga no máximo 2 goblins<br>Nv2: E nessa rodada ele não usa itens<br>Nv3: E se você vencer a rodada do Rugido, rouba 1 carta                     | 140 / 180 / 230 |
| 4 (maestria 40)  | Atordoador  | Tontura                      | Quando você tem menos cartas que o rival, ele joga no máximo 2 goblins.                                                                                                                    | 170             |
| 4 (maestria 40)  | Cabeçada    | Estouro da Boiada            | Ao vencer por aproximação, elimina 1 carta(s) a mais com Caos na mesa.                                                                                                                     | 170             |
| 4 (maestria 40)  | Couraça     | Intimidar                    | Nv1: Quando o rival tem menos cartas que você, ele não espia o monstro<br>Nv2: E nessas rodadas ele não usa itens                                                                          | 140 / 190       |
| 4 (maestria 40)  | Couraça     | Cicatriz                     | 1× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão.                                                                                                                 | 170             |
| 5 (maestria 62)  | Brutamontes | Ira                          | Cravar também elimina 1 carta do rival (dentro do teto de 3)                                                                                                                               | 280             |
| 5 (maestria 62)  | Brutamontes | Brutamontes (escolha 1 de 2) | Seus goblins Vermelhos valem +2.                                                                                                                                                           | 230             |
| 5 (maestria 62)  | Atordoador  | Cabeça Fria (escolha 1 de 2) | Margem ±1 na 1ª rodada da partida.                                                                                                                                                         | 230             |
| 5 (maestria 62)  | Cabeçada    | Cabeçudo                     | Nv1: Seus goblins Vermelhos valem +2 se o monstro tem a cor dele.<br>Nv2: Seus goblins Vermelhos valem +3 se o monstro tem a cor dele.                                                     | 230 / 355       |
| 5 (maestria 62)  | Couraça     | Veterano                     | +1 carta na mão e +1 descarte em cada partida                                                                                                                                              | 260             |
| 5 (maestria 62)  | Couraça     | Paredão                      | Nv1: Contra duplas, o parceiro começa com 2 cartas a menos.<br>Nv2: Contra duplas, o parceiro começa com 3 cartas a menos.                                                                 | 230 / 355       |
| 6 (maestria 90)  | Brutamontes | Troféu de Taverna            | Nv1: +2 de ouro no fim da run por partida vencida.<br>Nv2: +4 de ouro no fim da run por partida vencida.                                                                                   | 300 / 465       |
| 6 (maestria 90)  | Atordoador  | Carnificina (escolha 1 de 2) | Toda rodada que você vence por aproximação elimina +1 carta do rival, e o teto por aproximação sobe de 2 para 3                                                                            | 450             |
| 6 (maestria 90)  | Atordoador  | Ver Estrelas (ativa)         | Ativa, 1× por partida: o rival não usa itens nesta rodada.                                                                                                                                 | 300             |
| 6 (maestria 90)  | Cabeçada    | Terror (escolha 1 de 2)      | O rival começa cada partida com 2 cartas a menos                                                                                                                                           | 450             |
| 6 (maestria 90)  | Cabeçada    | Saqueador                    | Ao cravar, rouba 1 carta(s) a mais.                                                                                                                                                        | 300             |
| 6 (maestria 90)  | Couraça     | Armadura de Ferro            | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                                             | 300             |
| 7 (maestria 120) | Brutamontes | Berserk (chave)              | Toda jogada sua ganha +3. Custo: você não descarta.                                                                                                                                        | 380             |
| 7 (maestria 120) | Atordoador  | Trovão (chave, ativa)        | Margem ±1 contra chefes. Ativa, 1× por partida: o rival fica atordoado nesta rodada (joga 1 goblin, sem itens). Custo: começa cada partida com 2 carta(s) a menos.                         | 380             |
| 7 (maestria 120) | Cabeçada    | Ira Santa (chave)            | Ao vencer por aproximação, elimina 2 carta(s) a mais. Custo: ao perder a rodada, perde 1 carta a mais.                                                                                     | 380             |
| 7 (maestria 120) | Couraça     | Inabalável (chave)           | 2× por partida: ao perder por aproximação, perde 1 carta a menos. Custo: −3 cobres a cada partida vencida.                                                                                 | 380             |
| 8 (maestria 160) | Brutamontes | Lenda da Taverna             | +10 cobre(s) a cada partida vencida.                                                                                                                                                       | 470             |
| 8 (maestria 160) | Atordoador  | Nocaute (ativa)              | Nv1: Ativa, 1× por partida: o rival fica atordoado nesta rodada (joga 1 goblin, sem itens).<br>Nv2: Ativa, 2× por partida: o rival fica atordoado nesta rodada (joga 1 goblin, sem itens). | 470 / 730       |
| 8 (maestria 160) | Cabeçada    | Marco da Peleja              | +15 cobre(s) a cada chefe derrotado.                                                                                                                                                       | 470             |
| 8 (maestria 160) | Couraça     | Fortaleza                    | Margem ±1 contra rivais que já estão no seu bestiário.                                                                                                                                     | 470             |

**Rainha Musgo-Podre** (44 habilidades; ramos: Raízes, Compostagem, Esporos, Casca)

| Andar            | Ramo        | Habilidade                       | Efeito                                                                                                                                                                                | Ouro           |
| ---------------- | ----------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| 1                | Raízes      | Raízes (ativa)                   | Nv1: 1× por partida: escolhe 1 carta do cemitério para voltar à mão<br>Nv2: 2× por partida<br>Nv3: E cada uso dá +2 cobres                                                            | 30 / 50 / 75   |
| 1                | Compostagem | Compostagem                      | Nv1: Ao descartar, 1 das cartas vai para o fundo do monte em vez do cemitério<br>Nv2: E +1 descarte por partida<br>Nv3: Ao descartar, todas as cartas vão para o fundo do monte       | 25 / 45 / 70   |
| 1                | Esporos     | Seiva                            | Nv1: 1× por partida: ao perder a rodada, 1 dos goblins que você jogou volta para a mão<br>Nv2: 2× por partida                                                                         | 30 / 55        |
| 1                | Casca       | Tapete de Musgo                  | Nv1: 1× por partida: quando você perderia cartas por aproximação, perde 1 a menos<br>Nv2: 2× por partida                                                                              | 30 / 55        |
| 2 (maestria 10)  | Raízes      | Raiz Mestra                      | Nv1: Brotar acontece a cada 2 rodadas, em vez de 3<br>Nv2: E Brotar devolve a carta de maior número do cemitério, em vez de uma aleatória<br>Nv3: Brotar devolve 2 cartas em vez de 1 | 60 / 90 / 120  |
| 2 (maestria 10)  | Raízes      | Radícula                         | Nv1: A cada 6 rodadas, você compra 1 carta do monte.<br>Nv2: A cada 5 rodadas, você compra 1 carta do monte.                                                                          | 70 / 110       |
| 2 (maestria 10)  | Compostagem | Adubo                            | Nv1: Começa cada partida com 1 carta a mais na mão<br>Nv2: E +1 descarte por partida                                                                                                  | 80 / 110       |
| 2 (maestria 10)  | Compostagem | Húmus                            | Nv1: +1 cobre(s) a cada rodada perdida.<br>Nv2: +2 cobre(s) a cada rodada perdida.                                                                                                    | 70 / 110       |
| 2 (maestria 10)  | Esporos     | Nuvem de Esporos                 | O rival começa cada partida com 1 item(ns) a menos.                                                                                                                                   | 70             |
| 2 (maestria 10)  | Casca       | Casca de Árvore                  | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                                           | 60 / 95        |
| 2 (maestria 10)  | Casca       | Cortiça                          | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                                                      | 70             |
| 3 (maestria 22)  | Raízes      | Esporos (ativa)                  | Nv1: 1× por partida: pega 1 goblin do cemitério e já o deixa selecionado para jogar<br>Nv2: E cada uso tira 1 carta da mão do rival<br>Nv3: 2× por partida                            | 90 / 130 / 170 |
| 3 (maestria 22)  | Raízes      | Seiva Bruta                      | Nv1: Seus goblins Verdes valem +1 quando você tem menos cartas que o rival.<br>Nv2: Seus goblins Verdes valem +2 quando você tem menos cartas que o rival.                            | 120 / 185      |
| 3 (maestria 22)  | Compostagem | Sementeira                       | Nv1: +1 goblin Verde no monte em cada partida (só na partida)<br>Nv2: +2 goblins Verdes no monte                                                                                      | 90 / 130       |
| 3 (maestria 22)  | Compostagem | Minhocário                       | +1 descarte(s) por partida.                                                                                                                                                           | 120            |
| 3 (maestria 22)  | Esporos     | Mofo                             | Ao vencer por aproximação, elimina 1 carta(s) a mais quando você tem menos cartas que o rival.                                                                                        | 120            |
| 3 (maestria 22)  | Casca       | Espinheiro                       | Nv1: Quando o rival vence por aproximação, 50% de chance de ele perder 1 carta<br>Nv2: E quando o rival crava, ele perde 1 carta                                                      | 100 / 140      |
| 3 (maestria 22)  | Casca       | Resina                           | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                                                     | 120            |
| 4 (maestria 40)  | Raízes      | Praga Verde                      | Nv1: A cada 4 rodadas, o rival perde 1 carta aleatória da mão<br>Nv2: A cada 3 rodadas                                                                                                | 160 / 220      |
| 4 (maestria 40)  | Raízes      | Enraizar (ativa)                 | Nv1: Ativa, 1× por partida: 1 carta do seu cemitério volta para a mão.<br>Nv2: Ativa, 2× por partida: 1 carta do seu cemitério volta para a mão.                                      | 170 / 265      |
| 4 (maestria 40)  | Compostagem | Broto Vigoroso                   | +1 carta na mão no começo de cada partida                                                                                                                                             | 200            |
| 4 (maestria 40)  | Compostagem | Estrume Fino                     | Magias que crescem crescem +1 a mais.                                                                                                                                                 | 170            |
| 4 (maestria 40)  | Esporos     | Erva Daninha                     | O rival começa cada partida com 1 carta a menos                                                                                                                                       | 220            |
| 4 (maestria 40)  | Esporos     | Bolor (ativa)                    | Ativa, 1× por partida: o rival não usa itens nesta rodada.                                                                                                                            | 170            |
| 4 (maestria 40)  | Casca       | Espinhos Longos                  | Contra duplas, o parceiro começa com 2 cartas a menos.                                                                                                                                | 170            |
| 5 (maestria 62)  | Raízes      | Cheiro de Podre                  | Margem ±1 na 1ª rodada de cada partida                                                                                                                                                | 260            |
| 5 (maestria 62)  | Raízes      | Floresta Antiga (escolha 1 de 2) | Seus goblins Verdes valem +2.                                                                                                                                                         | 230            |
| 5 (maestria 62)  | Compostagem | Ciclo da Terra (escolha 1 de 2)  | Margem ±1 quando você tem menos cartas que o rival.                                                                                                                                   | 230            |
| 5 (maestria 62)  | Esporos     | Fungo Coqueiro                   | Seus goblins Verdes valem +2 com Caos na mesa.                                                                                                                                        | 230            |
| 5 (maestria 62)  | Casca       | Raízes Profundas                 | +1 descarte e, 1× por partida, perde 1 carta a menos quando o rival chega mais perto                                                                                                  | 260            |
| 5 (maestria 62)  | Casca       | Líquen                           | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                                        | 230            |
| 6 (maestria 90)  | Raízes      | Micélio                          | Nv1: 1× por partida: ao vencer a rodada, 1 carta do cemitério volta para a mão.<br>Nv2: 2× por partida: ao vencer a rodada, 1 carta do cemitério volta para a mão.                    | 300 / 465      |
| 6 (maestria 90)  | Compostagem | Fermentação                      | Nv1: 25% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 50% de chance de ganhar 1 item ao vencer uma partida.                                                              | 300 / 465      |
| 6 (maestria 90)  | Esporos     | Colheita (escolha 1 de 2)        | Quando você vence por aproximação, 50% de chance de as cartas eliminadas do rival irem para a sua mão                                                                                 | 450            |
| 6 (maestria 90)  | Esporos     | Alucinógeno (ativa)              | Ativa, 1× por partida: o rival joga no máximo 2 goblins nesta rodada.                                                                                                                 | 300            |
| 6 (maestria 90)  | Casca       | Tronco Velho                     | Margem ±1 contra rivais que já estão no seu bestiário.                                                                                                                                | 300            |
| 7 (maestria 120) | Raízes      | Apodrecer (chave)                | A cada 3 rodadas, você compra 1 carta do monte. Custo: o rival começa cada partida com 2 carta(s) a mais.                                                                             | 380            |
| 7 (maestria 120) | Compostagem | Lodo Fértil (chave)              | 3× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão. Custo: você não usa itens depois da revelação.                                                             | 380            |
| 7 (maestria 120) | Esporos     | Peste Verde (chave)              | Ao vencer por aproximação, elimina 1 carta(s) a mais. Ao cravar, rouba 1 carta(s) a mais. Custo: começa cada partida com 2 carta(s) a menos.                                          | 380            |
| 7 (maestria 120) | Casca       | Carvalho (chave)                 | 2× por partida: ao perder por aproximação, perde 1 carta a menos. Custo: −3 cobres a cada partida vencida.                                                                            | 380            |
| 8 (maestria 160) | Raízes      | Árvore-Mãe                       | Seus goblins Verdes valem +2 na 1ª rodada da partida. +1 carta(s) na mão no começo da partida.                                                                                        | 470            |
| 8 (maestria 160) | Compostagem | Renascer                         | 1× por partida: ao perder a rodada, 1 goblin que você jogou volta para a mão.                                                                                                         | 470            |
| 8 (maestria 160) | Esporos     | Reino dos Fungos                 | +3 na soma contra chefes que você já derrotou.                                                                                                                                        | 470            |
| 8 (maestria 160) | Casca       | Bosque Sagrado                   | Margem ±1 contra chefes.                                                                                                                                                              | 470            |

**Rei Olho-de-Vidro** (45 habilidades; ramos: Olho no Cobre, Leitura, Mira, Cautela)

| Andar            | Ramo          | Habilidade                       | Efeito                                                                                                                                                                                | Ouro            |
| ---------------- | ------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 1                | Olho no Cobre | Olho no Cobre                    | Nv1: +1 cobre a cada rodada vencida<br>Nv2: +2 cobres a cada rodada vencida                                                                                                           | 25 / 45         |
| 1                | Leitura       | Paciência                        | +1 descarte por partida                                                                                                                                                               | 35              |
| 1                | Mira          | Cautela                          | Nv1: 1× por partida: quando você perderia cartas por aproximação, perde 1 a menos<br>Nv2: 2× por partida                                                                              | 30 / 55         |
| 1                | Cautela       | Marcar (ativa)                   | Nv1: 1× por partida: escolha um número; se o rival jogar um goblin com esse número nesta rodada, ele vale 0<br>Nv2: 2× por partida<br>Nv3: E se acertar, o rival perde 1 carta da mão | 25 / 45 / 70    |
| 2 (maestria 10)  | Olho no Cobre | Foco                             | Cravar com margem ±2 ou maior também rouba 1 item do rival                                                                                                                            | 70              |
| 2 (maestria 10)  | Olho no Cobre | Lupa de Bolso                    | Nv1: +1 cobre(s) a cada cravada.<br>Nv2: +2 cobre(s) a cada cravada.                                                                                                                  | 70 / 110        |
| 2 (maestria 10)  | Leitura       | Olho Clínico (ativa)             | Nv1: 1× por partida: vê 1 goblin que o rival vai jogar<br>Nv2: 2× por partida<br>Nv3: Cada uso mostra 2 goblins                                                                       | 60 / 90 / 120   |
| 2 (maestria 10)  | Leitura       | Pistas                           | Margem ±1 contra rivais que já estão no seu bestiário.                                                                                                                                | 70              |
| 2 (maestria 10)  | Mira          | Pontaria                         | Seus goblins Azuis valem +1 quando jogado sozinho.                                                                                                                                    | 70              |
| 2 (maestria 10)  | Cautela       | Vigia                            | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                                           | 60 / 95         |
| 2 (maestria 10)  | Cautela       | Vidro Fosco                      | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                                                      | 70              |
| 3 (maestria 22)  | Olho no Cobre | Visão Ampla                      | +1 carta na mão no começo de cada partida                                                                                                                                             | 110             |
| 3 (maestria 22)  | Olho no Cobre | Avaliar                          | Nv1: Itens na loja do caminho custam 1 cobre(s) a menos.<br>Nv2: Itens na loja do caminho custam 2 cobre(s) a menos.                                                                  | 120 / 185       |
| 3 (maestria 22)  | Leitura       | Leitura                          | Nv1: Antes de jogar, você vê quantos goblins o rival vai jogar<br>Nv2: E vê a soma deles com erro de até 3                                                                            | 110 / 160       |
| 3 (maestria 22)  | Leitura       | Anotar (ativa)                   | Ativa, 1× por partida: o Caos desta rodada é cancelado.                                                                                                                               | 120             |
| 3 (maestria 22)  | Mira          | Retícula                         | Ao cravar, rouba 1 carta(s) a mais contra chefes.                                                                                                                                     | 120             |
| 3 (maestria 22)  | Cautela       | Mão Firme                        | Nv1: 1× por partida: ao perder a rodada, 1 dos goblins que você jogou volta para a mão<br>Nv2: 2× por partida                                                                         | 90 / 130        |
| 3 (maestria 22)  | Cautela       | Moldura                          | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                                                     | 120             |
| 4 (maestria 40)  | Olho no Cobre | Lente Polida                     | Nv1: Cravar contra um monstro de duas cores rouba +1 carta<br>Nv2: E cravar dá +2 cobres                                                                                              | 170 / 230       |
| 4 (maestria 40)  | Olho no Cobre | Vitral                           | Nv1: Seus goblins Azuis valem +1 se o monstro tem a cor dele.<br>Nv2: Seus goblins Azuis valem +2 se o monstro tem a cor dele.                                                        | 170 / 265       |
| 4 (maestria 40)  | Leitura       | Previsão (ativa)                 | Nv1: 1× por partida: vê o valor do monstro antes de jogar<br>Nv2: 2× por partida<br>Nv3: E ver o monstro também revela o próximo Caos                                                 | 160 / 220 / 280 |
| 4 (maestria 40)  | Leitura       | Estudo do Rival                  | O rival começa cada partida com 1 item(ns) a menos.                                                                                                                                   | 170             |
| 4 (maestria 40)  | Mira          | Lente de Aumento                 | Margem ±1 quando você joga 3 goblins.                                                                                                                                                 | 170             |
| 4 (maestria 40)  | Cautela       | Olhar Gelado                     | O rival começa cada partida com 1 carta a menos                                                                                                                                       | 220             |
| 4 (maestria 40)  | Cautela       | Redoma                           | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                                        | 170             |
| 5 (maestria 62)  | Olho no Cobre | Garra de Vidro                   | Cravar rouba 1 carta a mais (dentro do teto de 3)                                                                                                                                     | 300             |
| 5 (maestria 62)  | Olho no Cobre | Bola de Cristal (escolha 1 de 2) | Nv1: 15% de chance de ver o monstro no começo de cada rodada.<br>Nv2: 25% de chance de ver o monstro no começo de cada rodada.                                                        | 230 / 355       |
| 5 (maestria 62)  | Leitura       | Visão Clara                      | Nv1: Nas rodadas em que você vê o monstro, cravar rouba +1 carta<br>Nv2: E nessas rodadas o rival não pode usar itens                                                                 | 240 / 320       |
| 5 (maestria 62)  | Leitura       | Cálculo Frio (escolha 1 de 2)    | Margem ±1 com Caos na mesa.                                                                                                                                                           | 230             |
| 5 (maestria 62)  | Mira          | Ponto Cego                       | Ao vencer por aproximação, elimina 1 carta(s) a mais na 1ª rodada da partida.                                                                                                         | 230             |
| 5 (maestria 62)  | Cautela       | Grade de Ferro                   | Contra duplas, o parceiro começa com 2 cartas a menos.                                                                                                                                | 230             |
| 6 (maestria 90)  | Olho no Cobre | Prisma                           | Nv1: +2 de ouro no fim da run por partida vencida.<br>Nv2: +4 de ouro no fim da run por partida vencida.                                                                              | 300 / 465       |
| 6 (maestria 90)  | Leitura       | Onisciência (escolha 1 de 2)     | Na 1ª rodada de cada partida e depois a cada 4 rodadas, você vê o monstro de graça                                                                                                    | 480             |
| 6 (maestria 90)  | Leitura       | Ler o Destino                    | Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes.                                                                                                               | 300             |
| 6 (maestria 90)  | Mira          | Mira Fina (escolha 1 de 2)       | Margem ±2 também com monstros Verdes (além dos Azuis)                                                                                                                                 | 480             |
| 6 (maestria 90)  | Mira          | Disparo Certeiro                 | Ao cravar, rouba 1 carta(s) a mais.                                                                                                                                                   | 300             |
| 6 (maestria 90)  | Cautela       | Vitrine Trancada                 | 1× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão.                                                                                                            | 300             |
| 7 (maestria 120) | Olho no Cobre | Sala de Espelhos (chave)         | 40% de chance de ver o monstro no começo de cada rodada. Custo: começa cada partida com 2 carta(s) a menos.                                                                           | 380             |
| 7 (maestria 120) | Leitura       | Clarividência (chave)            | Margem ±2. Custo: o rival começa cada partida com 3 carta(s) a mais.                                                                                                                  | 380             |
| 7 (maestria 120) | Mira          | Atirador (chave)                 | Ao cravar, rouba 2 carta(s) a mais. Custo: você não descarta.                                                                                                                         | 380             |
| 7 (maestria 120) | Cautela       | Vidraça Blindada (chave)         | 2× por partida: quando o rival crava, ele rouba 1 carta a menos. Custo: −3 cobres a cada partida vencida.                                                                             | 380             |
| 8 (maestria 160) | Olho no Cobre | Telescópio (ativa)               | Nv1: Ativa, 1× por partida: você vê o monstro desta rodada.<br>Nv2: Ativa, 2× por partida: você vê o monstro desta rodada.                                                            | 470 / 730       |
| 8 (maestria 160) | Leitura       | Oráculo                          | 20% de chance de ver o monstro no começo de cada rodada.                                                                                                                              | 470             |
| 8 (maestria 160) | Mira          | Olho de Águia                    | +3 na soma contra chefes que você já derrotou.                                                                                                                                        | 470             |
| 8 (maestria 160) | Cautela       | Farol                            | Margem ±1 na 1ª rodada da partida.                                                                                                                                                    | 470             |

**Rainha Dente-de-Ouro** (44 habilidades; ramos: Juros, Suborno, Pé-de-Meia, Seguro)

| Andar            | Ramo       | Habilidade                     | Efeito                                                                                                                                                                                        | Ouro          |
| ---------------- | ---------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 1                | Juros      | Juros                          | Nv1: Ao vencer a partida: +1 cobre para cada 5 cobres guardados (máx. +5)<br>Nv2: Para cada 4 guardados<br>Nv3: Para cada 3 guardados, e com 20+ cobres você começa cada partida com +1 carta | 25 / 45 / 70  |
| 1                | Suborno    | Suborno (ativa)                | Nv1: 1× por partida: paga 3 cobres para cancelar o Caos da rodada<br>Nv2: Custa só 1 cobre<br>Nv3: 2× por partida                                                                             | 25 / 45 / 70  |
| 1                | Pé-de-Meia | Pé-de-Meia                     | Nv1: Começa a run com +3 cobres<br>Nv2: Começa a run com +6 cobres                                                                                                                            | 30 / 55       |
| 1                | Seguro     | Seguro                         | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                                                   | 30 / 55       |
| 2 (maestria 10)  | Juros      | Agiota                         | Nv1: Aposta máxima +3<br>Nv2: E a aposta ganha paga +1 por cobre apostado                                                                                                                     | 70 / 100      |
| 2 (maestria 10)  | Juros      | Poupança                       | Nv1: +1 de ouro no fim da run por partida vencida.<br>Nv2: +2 de ouro no fim da run por partida vencida.                                                                                      | 70 / 110      |
| 2 (maestria 10)  | Suborno    | Leilão (ativa)                 | Nv1: 1× por partida: selecione 1 carta da mão e pague 4 cobres para trocá-la por 1 carta aleatória da mão do rival<br>Nv2: Custa 2 cobres<br>Nv3: 2× por partida                              | 60 / 90 / 120 |
| 2 (maestria 10)  | Suborno    | Gorjeta Gorda                  | Nv1: Itens na loja do caminho custam 1 cobre(s) a menos.<br>Nv2: Itens na loja do caminho custam 2 cobre(s) a menos.                                                                          | 70 / 110      |
| 2 (maestria 10)  | Pé-de-Meia | Cofrinho de Barro              | Nv1: Começa a run com +5 cobres.<br>Nv2: Começa a run com +10 cobres.                                                                                                                         | 70 / 110      |
| 2 (maestria 10)  | Seguro     | Fiado                          | Nv1: 1× por partida: quando você perderia cartas por aproximação, perde 1 a menos<br>Nv2: 2× por partida                                                                                      | 60 / 95       |
| 2 (maestria 10)  | Seguro     | Apólice                        | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                                                             | 70            |
| 3 (maestria 22)  | Juros      | Mesa Farta                     | +1 carta na mão no começo de cada partida                                                                                                                                                     | 120           |
| 3 (maestria 22)  | Juros      | Dividendo                      | Nv1: +3 cobre(s) a cada partida vencida.<br>Nv2: +5 cobre(s) a cada partida vencida.                                                                                                          | 120 / 185     |
| 3 (maestria 22)  | Suborno    | Caixinha                       | Nv1: Gorjeta pode ser usada 2 vezes por rodada<br>Nv2: E cada partida vencida dá 1 item descartável                                                                                           | 110 / 150     |
| 3 (maestria 22)  | Suborno    | Rival Comprado                 | O rival começa cada partida com 1 item(ns) a menos.                                                                                                                                           | 120           |
| 3 (maestria 22)  | Pé-de-Meia | Baú Escondido                  | Nv1: 20% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 35% de chance de ganhar 1 item ao vencer uma partida.                                                                      | 120 / 185     |
| 3 (maestria 22)  | Seguro     | Fiança                         | 1× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão.                                                                                                                    | 120           |
| 4 (maestria 40)  | Juros      | Bolsa de Valores               | Nv1: +2 cobre(s) a cada cravada.<br>Nv2: +3 cobre(s) a cada cravada.                                                                                                                          | 170 / 265     |
| 4 (maestria 40)  | Juros      | Lucro                          | Nv1: +1 cobre a cada rodada vencida<br>Nv2: +2 cobres a cada rodada vencida                                                                                                                   | 150 / 200     |
| 4 (maestria 40)  | Suborno    | Propina                        | Nv1: Gorjeta muda a soma em ±2 e, se você cravar numa rodada com Gorjeta, rouba +1 carta<br>Nv2: E cravar numa rodada com Gorjeta dá +2 cobres                                                | 180 / 240     |
| 4 (maestria 40)  | Suborno    | Freguesa da Bruxa              | Nv1: Magias na Barraca da Bruxa custam 2 cobres a menos.<br>Nv2: Magias na Barraca da Bruxa custam 4 cobres a menos.                                                                          | 170 / 265     |
| 4 (maestria 40)  | Pé-de-Meia | Ferreiro Amigo                 | Seus equipáveis começam a run 1 nível acima.                                                                                                                                                  | 170           |
| 4 (maestria 40)  | Seguro     | Capanga                        | O rival começa cada partida com 1 carta a menos                                                                                                                                               | 220           |
| 4 (maestria 40)  | Seguro     | Jagunço                        | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                                                              | 170           |
| 5 (maestria 62)  | Juros      | Banca Cheia                    | +1 carta na mão e +1 descarte em cada partida                                                                                                                                                 | 280           |
| 5 (maestria 62)  | Juros      | Ourives (escolha 1 de 2)       | Seus goblins Amarelos valem +2.                                                                                                                                                               | 230           |
| 5 (maestria 62)  | Suborno    | Contrato (escolha 1 de 2)      | Margem ±1 contra chefes.                                                                                                                                                                      | 230           |
| 5 (maestria 62)  | Pé-de-Meia | Pilha de Moedas                | Nv1: Seus goblins Amarelos valem +1 quando você tem mais cartas que o rival.<br>Nv2: Seus goblins Amarelos valem +2 quando você tem mais cartas que o rival.                                  | 230 / 355     |
| 5 (maestria 62)  | Seguro     | Guarda-costas Pago             | Nv1: 1× por partida: ao perder a rodada, 1 dos goblins que você jogou volta para a mão<br>Nv2: 2× por partida                                                                                 | 200 / 260     |
| 5 (maestria 62)  | Seguro     | Cerca Elétrica                 | Contra duplas, o parceiro começa com 2 cartas a menos.                                                                                                                                        | 230           |
| 6 (maestria 90)  | Juros      | Herança                        | Nv1: +3 de ouro no fim da run por partida vencida.<br>Nv2: +5 de ouro no fim da run por partida vencida.                                                                                      | 300 / 465     |
| 6 (maestria 90)  | Suborno    | Magnata (escolha 1 de 2)       | Começa a run com 15 cobres, ganha +3 cobres por partida vencida e toda rodada vencida com Gorjeta elimina +1 carta                                                                            | 450           |
| 6 (maestria 90)  | Suborno    | Câmbio (ativa)                 | Nv1: Ativa, 1× por partida: o Caos desta rodada é cancelado.<br>Nv2: Ativa, 2× por partida: o Caos desta rodada é cancelado.                                                                  | 300 / 465     |
| 6 (maestria 90)  | Pé-de-Meia | Rei Comprador (escolha 1 de 2) | Lojas do caminho têm 2 itens a mais e o primeiro é sempre raro                                                                                                                                | 450           |
| 6 (maestria 90)  | Pé-de-Meia | Arca                           | +1 carta(s) na mão no começo da partida.                                                                                                                                                      | 300           |
| 6 (maestria 90)  | Seguro     | Vigilante                      | Margem ±1 contra rivais que já estão no seu bestiário.                                                                                                                                        | 300           |
| 7 (maestria 120) | Juros      | Usura (chave)                  | +3 cobre(s) a cada rodada vencida. Custo: ao perder a rodada, perde 1 carta a mais.                                                                                                           | 380           |
| 7 (maestria 120) | Suborno    | Cartel (chave, ativa)          | Ativa, 2× por partida: o rival joga no máximo 2 goblins nesta rodada. Custo: −4 cobres a cada partida vencida.                                                                                | 380           |
| 7 (maestria 120) | Pé-de-Meia | Avareza (chave)                | Toda jogada sua ganha +2. Custo: você não usa itens depois da revelação.                                                                                                                      | 380           |
| 7 (maestria 120) | Seguro     | Carro-Forte (chave)            | 2× por partida: ao perder por aproximação, perde 1 carta a menos. Custo: o rival começa cada partida com 2 carta(s) a mais.                                                                   | 380           |
| 8 (maestria 160) | Juros      | Tesouraria Real                | +20 cobre(s) a cada chefe derrotado.                                                                                                                                                          | 470           |
| 8 (maestria 160) | Suborno    | Monopólio                      | Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes. Itens na loja do caminho custam 2 cobre(s) a menos.                                                                   | 470           |
| 8 (maestria 160) | Pé-de-Meia | Eldorado                       | +6 de ouro no fim da run por partida vencida.                                                                                                                                                 | 470           |
| 8 (maestria 160) | Seguro     | Imunidade                      | 2× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                                                | 470           |

### Árvore do território

Vale só para o rei daquela cor. Pontos gastos na árvore para abrir cada andar: 2, 5, 9, 14, 20, 27, 35.

**Território Vermelho** (40 habilidades; ramos: Golpe, Chama, Couro, Guerra)

| Andar      | Ramo   | Habilidade                      | Efeito                                                                                                                                                         | Ouro            |
| ---------- | ------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 1          | Golpe  | Primeiro Golpe                  | Seus goblins Vermelhos valem +1 na 1ª rodada da partida.                                                                                                       | 35              |
| 1          | Golpe  | Fogo no Olhar                   | Nv1: Seus goblins Vermelhos valem +1 se o monstro tem a cor dele.<br>Nv2: Seus goblins Vermelhos valem +2 se o monstro tem a cor dele.                         | 35 / 55         |
| 1          | Chama  | Sangue Quente                   | Nv1: Goblins Vermelhos +1 se você perdeu a rodada anterior<br>Nv2: +1 sempre<br>Nv3: +2 se você perdeu a anterior, senão +1                                    | 25 / 45 / 70    |
| 1          | Couro  | Pele Grossa                     | Nv1: A 1ª carta que seria eliminada em cada partida fica na mão<br>Nv2: 2 por partida<br>Nv3: 3 por partida                                                    | 25 / 45 / 70    |
| 1          | Guerra | Tesouro de Guerra               | Nv1: Começa a run com +4 cobres.<br>Nv2: Começa a run com +8 cobres.                                                                                           | 35 / 55         |
| 2 (2 pts)  | Golpe  | Taverna Cheia                   | +1 cobre(s) a cada rodada vencida.                                                                                                                             | 70              |
| 2 (2 pts)  | Chama  | Recrutas                        | Nv1: 1 goblin Vermelho extra na mão (só na partida)<br>Nv2: 2 goblins<br>Nv3: 3 goblins                                                                        | 50 / 80 / 110   |
| 2 (2 pts)  | Chama  | Brasa Acesa                     | Nv1: +1 cobre(s) a cada rodada vencida com Caos na mesa.<br>Nv2: +2 cobre(s) a cada rodada vencida com Caos na mesa.                                           | 70 / 110        |
| 2 (2 pts)  | Couro  | Brasa Viva                      | Nv1: 1× por partida: ao perder a rodada, 1 dos goblins que você jogou volta para a mão<br>Nv2: 2× por partida                                                  | 50 / 80         |
| 2 (2 pts)  | Guerra | Mascate Vermelho                | Itens na loja do caminho custam 1 cobre(s) a menos.                                                                                                            | 70              |
| 2 (2 pts)  | Guerra | Feitiço de Brasa                | Magias na Barraca da Bruxa custam 2 cobres a menos.                                                                                                            | 70              |
| 3 (5 pts)  | Golpe  | Lança de Brasa                  | Ao vencer por aproximação, elimina 1 carta(s) a mais contra chefes.                                                                                            | 120             |
| 3 (5 pts)  | Chama  | Grito de Guerra                 | +1 descarte por partida                                                                                                                                        | 100             |
| 3 (5 pts)  | Couro  | Forja                           | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                    | 90 / 130        |
| 3 (5 pts)  | Couro  | Escamas                         | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                              | 120             |
| 3 (5 pts)  | Guerra | Espólio                         | Nv1: 15% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 30% de chance de ganhar 1 item ao vencer uma partida.                                       | 120 / 185       |
| 4 (9 pts)  | Golpe  | Revanche                        | Nv1: Seus goblins Vermelhos valem +1 se você perdeu a rodada anterior.<br>Nv2: Seus goblins Vermelhos valem +2 se você perdeu a rodada anterior.               | 170 / 265       |
| 4 (9 pts)  | Golpe  | Arrastão                        | Ao cravar, rouba 1 carta(s) a mais na 1ª rodada da partida.                                                                                                    | 170             |
| 4 (9 pts)  | Chama  | Saque                           | Nv1: +1 cobre a cada rodada vencida<br>Nv2: E vencer por aproximação elimina 1 a mais<br>Nv3: E cravar rouba 1 carta a mais (dentro do teto de 3)              | 150 / 200 / 260 |
| 4 (9 pts)  | Chama  | Fôlego de Fogo                  | +1 descarte(s) por partida.                                                                                                                                    | 170             |
| 4 (9 pts)  | Couro  | Chama do Reino                  | O rival começa cada partida com 1 carta a menos                                                                                                                | 200             |
| 4 (9 pts)  | Guerra | Fornalha                        | A cada 5 rodadas, você compra 1 carta do monte.                                                                                                                | 170             |
| 5 (14 pts) | Golpe  | Labareda                        | Seus goblins Vermelhos valem +2 com Caos na mesa.                                                                                                              | 230             |
| 5 (14 pts) | Chama  | Fúria do Reino (escolha 1 de 2) | Vencer a rodada com um goblin Vermelho jogado elimina +1 carta do rival                                                                                        | 380             |
| 5 (14 pts) | Couro  | Muralha (escolha 1 de 2)        | A primeira vez em cada partida que você perderia cartas por aproximação, não perde nenhuma                                                                     | 380             |
| 5 (14 pts) | Couro  | Chama Guardiã                   | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                 | 230             |
| 5 (14 pts) | Guerra | Saque Rápido                    | O rival começa cada partida com 1 item(ns) a menos.                                                                                                            | 230             |
| 5 (14 pts) | Guerra | Dois Fogos                      | Contra duplas, o parceiro começa com 2 cartas a menos.                                                                                                         | 230             |
| 6 (20 pts) | Golpe  | Caça Grossa                     | +2 na soma contra chefes que você já derrotou.                                                                                                                 | 300             |
| 6 (20 pts) | Golpe  | Duelo de Fogo                   | Ao vencer por aproximação, elimina 1 carta(s) a mais contra duplas.                                                                                            | 300             |
| 6 (20 pts) | Chama  | Fogueira                        | Seus goblins Vermelhos valem +1 quando você joga 3 goblins.                                                                                                    | 300             |
| 6 (20 pts) | Couro  | Couro de Dragão                 | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                               | 300             |
| 6 (20 pts) | Guerra | Tambores (ativa)                | Nv1: Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.<br>Nv2: Ativa, 2× por partida: seus goblins da cor do rei valem +2 nesta rodada. | 300 / 465       |
| 7 (27 pts) | Golpe  | Incêndio (chave)                | Seus goblins Vermelhos valem +3. Custo: começa cada partida com 1 carta(s) a menos.                                                                            | 380             |
| 7 (27 pts) | Chama  | Ferro em Brasa                  | Margem ±1 se o monstro tem a cor dele.                                                                                                                         | 380             |
| 7 (27 pts) | Couro  | Cinzas Quentes                  | 1× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão.                                                                                     | 380             |
| 7 (27 pts) | Guerra | Fogo Cruzado (chave)            | Margem ±1 contra duplas. Custo: −2 cobres a cada partida vencida.                                                                                              | 380             |
| 8 (35 pts) | Golpe  | Coroa de Fogo                   | +3 cobre(s) a cada cravada.                                                                                                                                    | 470             |
| 8 (35 pts) | Chama  | Hino Vermelho (ativa)           | Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.                                                                                       | 470             |
| 8 (35 pts) | Guerra | Senhor da Guerra                | Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes.                                                                                        | 470             |

**Território Verde** (40 habilidades; ramos: Brotos, Folhagem, Raiz, Mata)

| Andar      | Ramo     | Habilidade                    | Efeito                                                                                                                                                         | Ouro           |
| ---------- | -------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| 1          | Brotos   | Broto Novo                    | Seus goblins Verdes valem +1 na 1ª rodada da partida.                                                                                                          | 35             |
| 1          | Brotos   | Folha Larga                   | Nv1: Seus goblins Verdes valem +1 se o monstro tem a cor dele.<br>Nv2: Seus goblins Verdes valem +2 se o monstro tem a cor dele.                               | 35 / 55        |
| 1          | Folhagem | Musgo Macio                   | Nv1: Carta sua eliminada tem 15% de chance de ir para o fundo do monte em vez do cemitério<br>Nv2: 25%<br>Nv3: 35%                                             | 25 / 45 / 70   |
| 1          | Raiz     | Raízes Fundas                 | Nv1: +1 goblin Verde no monte (só na partida)<br>Nv2: +2<br>Nv3: +3                                                                                            | 25 / 45 / 70   |
| 1          | Mata     | Semente Guardada              | Nv1: Começa a run com +4 cobres.<br>Nv2: Começa a run com +8 cobres.                                                                                           | 35 / 55        |
| 2 (2 pts)  | Brotos   | Colheita Farta                | +1 cobre(s) a cada rodada vencida.                                                                                                                             | 70             |
| 2 (2 pts)  | Folhagem | Fotossíntese                  | Nv1: A cada 4 rodadas, se tiver menos cartas que o rival, compra 1 do monte<br>Nv2: A cada 3 rodadas<br>Nv3: A cada 2 rodadas                                  | 50 / 80 / 110  |
| 2 (2 pts)  | Folhagem | Orvalho da Manhã              | Nv1: +1 cobre(s) a cada rodada vencida com Caos na mesa.<br>Nv2: +2 cobre(s) a cada rodada vencida com Caos na mesa.                                           | 70 / 110       |
| 2 (2 pts)  | Raiz     | Orvalho                       | Nv1: 1× por partida: quando você perderia cartas por aproximação, perde 1 a menos<br>Nv2: 2× por partida                                                       | 50 / 80        |
| 2 (2 pts)  | Mata     | Feira Verde                   | Itens na loja do caminho custam 1 cobre(s) a menos.                                                                                                            | 70             |
| 2 (2 pts)  | Mata     | Chá da Bruxa                  | Magias na Barraca da Bruxa custam 2 cobres a menos.                                                                                                            | 70             |
| 3 (5 pts)  | Brotos   | Raiz Forte                    | Ao vencer por aproximação, elimina 1 carta(s) a mais contra chefes.                                                                                            | 120            |
| 3 (5 pts)  | Folhagem | Brotos                        | Nv1: Pega 1 carta do cemitério para a mão (1×)<br>Nv2: 2×<br>Nv3: 2×, e cada uso também elimina 1 carta do rival                                               | 90 / 130 / 170 |
| 3 (5 pts)  | Raiz     | Folhagem                      | +1 carta na mão no começo de cada partida                                                                                                                      | 110            |
| 3 (5 pts)  | Raiz     | Musgo Grosso                  | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                              | 120            |
| 3 (5 pts)  | Mata     | Ninho                         | Nv1: 15% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 30% de chance de ganhar 1 item ao vencer uma partida.                                       | 120 / 185      |
| 4 (9 pts)  | Brotos   | Rebrota                       | Nv1: Seus goblins Verdes valem +1 se você perdeu a rodada anterior.<br>Nv2: Seus goblins Verdes valem +2 se você perdeu a rodada anterior.                     | 170 / 265      |
| 4 (9 pts)  | Brotos   | Trepadeira                    | Ao cravar, rouba 1 carta(s) a mais na 1ª rodada da partida.                                                                                                    | 170            |
| 4 (9 pts)  | Folhagem | Espinhos                      | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                    | 150 / 200      |
| 4 (9 pts)  | Folhagem | Folhas Secas                  | +1 descarte(s) por partida.                                                                                                                                    | 170            |
| 4 (9 pts)  | Raiz     | Cipó                          | O rival começa cada partida com 1 carta a menos                                                                                                                | 200            |
| 4 (9 pts)  | Mata     | Horta                         | A cada 5 rodadas, você compra 1 carta do monte.                                                                                                                | 170            |
| 5 (14 pts) | Brotos   | Mata Viva                     | Seus goblins Verdes valem +2 com Caos na mesa.                                                                                                                 | 230            |
| 5 (14 pts) | Folhagem | Pântano Vivo (escolha 1 de 2) | +2 descartes por partida                                                                                                                                       | 380            |
| 5 (14 pts) | Raiz     | Selva (escolha 1 de 2)        | Começa cada partida com 3 goblins Verdes extras na mão (só na partida)                                                                                         | 380            |
| 5 (14 pts) | Raiz     | Raiz Guardiã                  | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                 | 230            |
| 5 (14 pts) | Mata     | Cipó Ladrão                   | O rival começa cada partida com 1 item(ns) a menos.                                                                                                            | 230            |
| 5 (14 pts) | Mata     | Mata Ciliar                   | Contra duplas, o parceiro começa com 2 cartas a menos.                                                                                                         | 230            |
| 6 (20 pts) | Brotos   | Jequitibá                     | +2 na soma contra chefes que você já derrotou.                                                                                                                 | 300            |
| 6 (20 pts) | Brotos   | Espinho Duplo                 | Ao vencer por aproximação, elimina 1 carta(s) a mais contra duplas.                                                                                            | 300            |
| 6 (20 pts) | Folhagem | Clareira                      | Seus goblins Verdes valem +1 quando você joga 3 goblins.                                                                                                       | 300            |
| 6 (20 pts) | Raiz     | Casca Grossa                  | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                               | 300            |
| 6 (20 pts) | Mata     | Canto da Mata (ativa)         | Nv1: Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.<br>Nv2: Ativa, 2× por partida: seus goblins da cor do rei valem +2 nesta rodada. | 300 / 465      |
| 7 (27 pts) | Brotos   | Selva Fechada (chave)         | Seus goblins Verdes valem +3. Custo: começa cada partida com 1 carta(s) a menos.                                                                               | 380            |
| 7 (27 pts) | Folhagem | Musgo Úmido                   | Margem ±1 se o monstro tem a cor dele.                                                                                                                         | 380            |
| 7 (27 pts) | Raiz     | Seiva Velha                   | 1× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão.                                                                                     | 380            |
| 7 (27 pts) | Mata     | Pântano Fundo (chave)         | Margem ±1 contra duplas. Custo: −2 cobres a cada partida vencida.                                                                                              | 380            |
| 8 (35 pts) | Brotos   | Coração da Mata               | +3 cobre(s) a cada cravada.                                                                                                                                    | 470            |
| 8 (35 pts) | Folhagem | Hino Verde (ativa)            | Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.                                                                                       | 470            |
| 8 (35 pts) | Mata     | Guardiã Verde                 | Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes.                                                                                        | 470            |

**Território Azul** (40 habilidades; ramos: Maré, Estudo, Gelo, Porto)

| Andar      | Ramo   | Habilidade                   | Efeito                                                                                                                                                         | Ouro            |
| ---------- | ------ | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 1          | Maré   | Gota Fria                    | Seus goblins Azuis valem +1 na 1ª rodada da partida.                                                                                                           | 35              |
| 1          | Maré   | Céu Limpo                    | Nv1: Seus goblins Azuis valem +1 se o monstro tem a cor dele.<br>Nv2: Seus goblins Azuis valem +2 se o monstro tem a cor dele.                                 | 35 / 55         |
| 1          | Estudo | Mapa Estelar                 | Nv1: Olha as 3 cartas do topo do monte<br>Nv2: E escolhe qual fica no topo<br>Nv3: E troca 1 delas por 1 carta selecionada da mão                              | 25 / 45 / 70    |
| 1          | Gelo   | Neve Fofa                    | Nv1: 1× por partida: quando você perderia cartas por aproximação, perde 1 a menos<br>Nv2: 2× por partida                                                       | 25 / 45         |
| 1          | Porto  | Concha Guardada              | Nv1: Começa a run com +4 cobres.<br>Nv2: Começa a run com +8 cobres.                                                                                           | 35 / 55         |
| 2 (2 pts)  | Maré   | Pescaria                     | +1 cobre(s) a cada rodada vencida.                                                                                                                             | 70              |
| 2 (2 pts)  | Estudo | Estudo                       | Nv1: Vê o menor e o maior número da mão do rival<br>Nv2: Vê 3 cartas da mão dele<br>Nv3: Vê a mão inteira na 1ª rodada                                         | 60 / 90 / 130   |
| 2 (2 pts)  | Estudo | Chuva Fina                   | Nv1: +1 cobre(s) a cada rodada vencida com Caos na mesa.<br>Nv2: +2 cobre(s) a cada rodada vencida com Caos na mesa.                                           | 70 / 110        |
| 2 (2 pts)  | Gelo   | Gelo Fino                    | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                    | 50 / 80         |
| 2 (2 pts)  | Porto  | Mercado do Porto             | Itens na loja do caminho custam 1 cobre(s) a menos.                                                                                                            | 70              |
| 2 (2 pts)  | Porto  | Água Benta                   | Magias na Barraca da Bruxa custam 2 cobres a menos.                                                                                                            | 70              |
| 3 (5 pts)  | Maré   | Granizo                      | Ao vencer por aproximação, elimina 1 carta(s) a mais contra chefes.                                                                                            | 120             |
| 3 (5 pts)  | Estudo | Clarão                       | Nv1: Vê o monstro antes de jogar, 1× por partida<br>Nv2: 2× por partida<br>Nv3: 3× por partida                                                                 | 100 / 150 / 200 |
| 3 (5 pts)  | Gelo   | Bruma                        | +1 descarte por partida                                                                                                                                        | 100             |
| 3 (5 pts)  | Gelo   | Casca de Gelo                | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                              | 120             |
| 3 (5 pts)  | Porto  | Garrafa no Mar               | Nv1: 15% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 30% de chance de ganhar 1 item ao vencer uma partida.                                       | 120 / 185       |
| 4 (9 pts)  | Maré   | Maré Alta                    | Nv1: Seus goblins Azuis valem +1 se você perdeu a rodada anterior.<br>Nv2: Seus goblins Azuis valem +2 se você perdeu a rodada anterior.                       | 170 / 265       |
| 4 (9 pts)  | Maré   | Rede Cheia                   | Ao cravar, rouba 1 carta(s) a mais na 1ª rodada da partida.                                                                                                    | 170             |
| 4 (9 pts)  | Estudo | Território Frio              | Nv1: Cravar dá +2 cobres<br>Nv2: E cravar rouba 1 carta a mais (dentro do teto de 3)<br>Nv3: E cravar dá mais +2 cobres                                        | 160 / 220 / 280 |
| 4 (9 pts)  | Estudo | Maré Baixa                   | +1 descarte(s) por partida.                                                                                                                                    | 170             |
| 4 (9 pts)  | Gelo   | Mar Calmo                    | +1 carta na mão no começo de cada partida                                                                                                                      | 200             |
| 4 (9 pts)  | Porto  | Correnteza                   | A cada 5 rodadas, você compra 1 carta do monte.                                                                                                                | 170             |
| 5 (14 pts) | Maré   | Tempestade                   | Seus goblins Azuis valem +2 com Caos na mesa.                                                                                                                  | 230             |
| 5 (14 pts) | Estudo | Maré Fria (escolha 1 de 2)   | Margem ±1 com monstros de qualquer cor                                                                                                                         | 400             |
| 5 (14 pts) | Gelo   | Constelação (escolha 1 de 2) | Cravar rouba +1 carta e dá +3 cobres, e o teto ao cravar sobe de 3 para 4                                                                                      | 400             |
| 5 (14 pts) | Gelo   | Farol do Mar                 | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                 | 230             |
| 5 (14 pts) | Porto  | Naufrágio                    | O rival começa cada partida com 1 item(ns) a menos.                                                                                                            | 230             |
| 5 (14 pts) | Porto  | Dois Rios                    | Contra duplas, o parceiro começa com 2 cartas a menos.                                                                                                         | 230             |
| 6 (20 pts) | Maré   | Iceberg                      | +2 na soma contra chefes que você já derrotou.                                                                                                                 | 300             |
| 6 (20 pts) | Maré   | Onda Dupla                   | Ao vencer por aproximação, elimina 1 carta(s) a mais contra duplas.                                                                                            | 300             |
| 6 (20 pts) | Estudo | Lago Parado                  | Seus goblins Azuis valem +1 quando você joga 3 goblins.                                                                                                        | 300             |
| 6 (20 pts) | Gelo   | Gelo Eterno                  | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                               | 300             |
| 6 (20 pts) | Porto  | Sino do Porto (ativa)        | Nv1: Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.<br>Nv2: Ativa, 2× por partida: seus goblins da cor do rei valem +2 nesta rodada. | 300 / 465       |
| 7 (27 pts) | Maré   | Nevasca (chave)              | Seus goblins Azuis valem +3. Custo: começa cada partida com 1 carta(s) a menos.                                                                                | 380             |
| 7 (27 pts) | Estudo | Espelho d'Água               | Margem ±1 se o monstro tem a cor dele.                                                                                                                         | 380             |
| 7 (27 pts) | Gelo   | Neblina Densa                | 1× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão.                                                                                     | 380             |
| 7 (27 pts) | Porto  | Calmaria (chave)             | Margem ±1 contra duplas. Custo: −2 cobres a cada partida vencida.                                                                                              | 380             |
| 8 (35 pts) | Maré   | Coroa de Gelo                | +3 cobre(s) a cada cravada.                                                                                                                                    | 470             |
| 8 (35 pts) | Estudo | Hino Azul (ativa)            | Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.                                                                                       | 470             |
| 8 (35 pts) | Porto  | Senhor das Marés             | Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes.                                                                                        | 470             |

**Território Amarelo** (40 habilidades; ramos: Cobre, Mercado, Cofre, Negócios)

| Andar      | Ramo     | Habilidade                   | Efeito                                                                                                                                                                                                                   | Ouro            |
| ---------- | -------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- |
| 1          | Cobre    | Moeda Nova                   | Seus goblins Amarelos valem +1 na 1ª rodada da partida.                                                                                                                                                                  | 35              |
| 1          | Cobre    | Brilho do Ouro               | Nv1: Seus goblins Amarelos valem +1 se o monstro tem a cor dele.<br>Nv2: Seus goblins Amarelos valem +2 se o monstro tem a cor dele.                                                                                     | 35 / 55         |
| 1          | Mercado  | Cobre da Sorte               | Nv1: A 1ª Gorjeta da rodada é grátis a cada 2 rodadas<br>Nv2: Em toda rodada<br>Nv3: Em toda rodada, e a Gorjeta grátis muda ±1 a mais                                                                                   | 25 / 45 / 70    |
| 1          | Cofre    | Mercado Negro                | Nv1: 1 item comum grátis em cada loja do caminho<br>Nv2: Item grátis com 50% de chance de ser raro<br>Nv3: Item raro grátis                                                                                              | 30 / 55 / 80    |
| 1          | Negócios | Cofre Pequeno                | Nv1: Começa a run com +4 cobres.<br>Nv2: Começa a run com +8 cobres.                                                                                                                                                     | 35 / 55         |
| 2 (2 pts)  | Cobre    | Caixa Registradora           | +1 cobre(s) a cada rodada vencida.                                                                                                                                                                                       | 70              |
| 2 (2 pts)  | Mercado  | Baú do Reino                 | Nv1: +1 item de soma (Porrete, Pé de Cabra, Ajuste ou Grito) só na partida<br>Nv2: +1 item, 30% de chance de ser raro<br>Nv3: +2 itens, 30% de chance de raro                                                            | 50 / 80 / 110   |
| 2 (2 pts)  | Mercado  | Troco Certo                  | Nv1: +1 cobre(s) a cada rodada vencida com Caos na mesa.<br>Nv2: +2 cobre(s) a cada rodada vencida com Caos na mesa.                                                                                                     | 70 / 110        |
| 2 (2 pts)  | Cofre    | Moeda Guardada               | Nv1: Começa a run com +3 cobres<br>Nv2: Começa a run com +6 cobres                                                                                                                                                       | 50 / 80         |
| 2 (2 pts)  | Negócios | Balcão                       | Itens na loja do caminho custam 1 cobre(s) a menos.                                                                                                                                                                      | 70              |
| 2 (2 pts)  | Negócios | Moeda da Sorte               | Magias na Barraca da Bruxa custam 2 cobres a menos.                                                                                                                                                                      | 70              |
| 3 (5 pts)  | Cobre    | Lingote                      | Ao vencer por aproximação, elimina 1 carta(s) a mais contra chefes.                                                                                                                                                      | 120             |
| 3 (5 pts)  | Mercado  | Ouro de Tolo                 | Nv1: 1× por partida: quando o rival crava, ele rouba 1 carta a menos<br>Nv2: 2× por partida                                                                                                                              | 90 / 130        |
| 3 (5 pts)  | Cofre    | Seguro do Reino              | Nv1: 1× por partida: quando você perderia cartas por aproximação, perde 1 a menos<br>Nv2: 2× por partida                                                                                                                 | 90 / 130        |
| 3 (5 pts)  | Cofre    | Cofre de Ferro               | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                                                                                                                        | 120             |
| 3 (5 pts)  | Negócios | Achado                       | Nv1: 15% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 30% de chance de ganhar 1 item ao vencer uma partida.                                                                                                 | 120 / 185       |
| 4 (9 pts)  | Cobre    | Juros de Mora                | Nv1: Seus goblins Amarelos valem +1 se você perdeu a rodada anterior.<br>Nv2: Seus goblins Amarelos valem +2 se você perdeu a rodada anterior.                                                                           | 170 / 265       |
| 4 (9 pts)  | Cobre    | Cobrança                     | Ao cravar, rouba 1 carta(s) a mais na 1ª rodada da partida.                                                                                                                                                              | 170             |
| 4 (9 pts)  | Mercado  | Balança Dourada              | Nv1: A Gorjeta muda a soma em ±2 (não soma com Propina)<br>Nv2: E toda rodada vencida com Gorjeta elimina +1 carta (não soma com Magnata)<br>Nv3: E cravar numa rodada com Gorjeta rouba +1 carta (não soma com Propina) | 150 / 200 / 260 |
| 4 (9 pts)  | Mercado  | Bolsa Leve                   | +1 descarte(s) por partida.                                                                                                                                                                                              | 170             |
| 4 (9 pts)  | Cofre    | Pedágio                      | Nv1: +1 cobre a cada rodada vencida<br>Nv2: +2 cobres a cada rodada vencida                                                                                                                                              | 150 / 200       |
| 4 (9 pts)  | Negócios | Mineração                    | A cada 5 rodadas, você compra 1 carta do monte.                                                                                                                                                                          | 170             |
| 5 (14 pts) | Cobre    | Febre do Ouro                | Seus goblins Amarelos valem +2 com Caos na mesa.                                                                                                                                                                         | 230             |
| 5 (14 pts) | Mercado  | Cofre Real (escolha 1 de 2)  | +50% de ouro no fim da run                                                                                                                                                                                               | 380             |
| 5 (14 pts) | Cofre    | Contrabando (escolha 1 de 2) | Itens 40% mais baratos nas lojas do caminho e Bolsa +2 vagas                                                                                                                                                             | 380             |
| 5 (14 pts) | Cofre    | Selo Real                    | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                                                                                                           | 230             |
| 5 (14 pts) | Negócios | Penhor                       | O rival começa cada partida com 1 item(ns) a menos.                                                                                                                                                                      | 230             |
| 5 (14 pts) | Negócios | Sociedade                    | Contra duplas, o parceiro começa com 2 cartas a menos.                                                                                                                                                                   | 230             |
| 6 (20 pts) | Cobre    | Barão                        | +2 na soma contra chefes que você já derrotou.                                                                                                                                                                           | 300             |
| 6 (20 pts) | Cobre    | Golpe Duplo                  | Ao vencer por aproximação, elimina 1 carta(s) a mais contra duplas.                                                                                                                                                      | 300             |
| 6 (20 pts) | Mercado  | Ourivesaria                  | Seus goblins Amarelos valem +1 quando você joga 3 goblins.                                                                                                                                                               | 300             |
| 6 (20 pts) | Cofre    | Cofre Forte                  | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                                                                                                                         | 300             |
| 6 (20 pts) | Negócios | Sino de Ouro (ativa)         | Nv1: Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.<br>Nv2: Ativa, 2× por partida: seus goblins da cor do rei valem +2 nesta rodada.                                                           | 300 / 465       |
| 7 (27 pts) | Cobre    | Ganância Pura (chave)        | Seus goblins Amarelos valem +3. Custo: começa cada partida com 1 carta(s) a menos.                                                                                                                                       | 380             |
| 7 (27 pts) | Mercado  | Balança                      | Margem ±1 se o monstro tem a cor dele.                                                                                                                                                                                   | 380             |
| 7 (27 pts) | Cofre    | Seguro de Vida               | 1× por partida: ao perder a rodada, 1 carta do cemitério volta para a mão.                                                                                                                                               | 380             |
| 7 (27 pts) | Negócios | Agiotagem (chave)            | Margem ±1 contra duplas. Custo: −2 cobres a cada partida vencida.                                                                                                                                                        | 380             |
| 8 (35 pts) | Cobre    | Coroa de Ouro                | +3 cobre(s) a cada cravada.                                                                                                                                                                                              | 470             |
| 8 (35 pts) | Mercado  | Hino Dourado (ativa)         | Ativa, 1× por partida: seus goblins da cor do rei valem +2 nesta rodada.                                                                                                                                                 | 470             |
| 8 (35 pts) | Negócios | Senhor do Ouro               | Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes.                                                                                                                                                  | 470             |

### Árvore do Reino (melhorias gerais, valem para todos os reis)

42 habilidades; ramos: Baralho, Itens, Defesa, Magias e Caos. Pontos gastos na árvore para abrir cada andar: 2, 5, 9, 14, 20, 27, 35.

| Andar      | Ramo          | Habilidade                     | Efeito                                                                                                                         | Ouro                        |
| ---------- | ------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| 1          | Baralho       | Mochila maior                  | Vagas de goblin na Mochila: 20 → 30 → 40 → 50 → 60                                                                             | 40 / 80 / 130 / 180         |
| 1          | Itens         | Bolsa maior                    | Vagas de item: 2 → 4 → 6 → 8 → 10                                                                                              | 30 / 60 / 95 / 140          |
| 1          | Defesa        | Cofrinho                       | Começa a run com +5 cobres por nível                                                                                           | 35 / 70                     |
| 1          | Magias e Caos | Sorte nos pacotes              | +5% por nível de cada carta de pacote subir uma raridade (até +20%)                                                            | 35 / 70 / 110 / 160         |
| 2 (2 pts)  | Baralho       | Pacote em rival comum          | Chance de pacote ao vencer rival comum: 0% → 5% → 10% → 15%                                                                    | 60 / 110 / 170              |
| 2 (2 pts)  | Baralho       | Garimpo de Pacotes             | Nv1: 10% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 20% de chance de ganhar 1 item ao vencer uma partida.       | 70 / 110                    |
| 2 (2 pts)  | Itens         | Bolsa de viagem                | Começa a run com +1 item descartável aleatório por nível                                                                       | 50 / 90                     |
| 2 (2 pts)  | Itens         | Cinto de Ferramentas           | Vagas de equipável: 1 → 2 → 3 → 4                                                                                              | 80 / 160 / 260              |
| 2 (2 pts)  | Itens         | Bolsos Costurados              | Itens na loja do caminho custam 1 cobre(s) a menos.                                                                            | 70                          |
| 2 (2 pts)  | Defesa        | Couraça do Reino               | 1× por partida: quando você perderia cartas por aproximação, perde 1 a menos                                                   | 70                          |
| 2 (2 pts)  | Magias e Caos | Galeria ampliada               | +1 predefinição de Magias (começa com 1)                                                                                       | 25 / 45 / 70                |
| 2 (2 pts)  | Magias e Caos | Aprendiz de Bruxa              | Nv1: Magias na Barraca da Bruxa custam 1 cobres a menos.<br>Nv2: Magias na Barraca da Bruxa custam 2 cobres a menos.           | 70 / 110                    |
| 3 (5 pts)  | Baralho       | Baralho maior                  | +2 vagas no baralho por nível: 20 → 22 → 24 → 26 → 28 → 30                                                                     | 120 / 180 / 260 / 360 / 480 |
| 3 (5 pts)  | Baralho       | Mapa do Reino                  | Nv1: A cada 6 rodadas, você compra 1 carta do monte.<br>Nv2: A cada 5 rodadas, você compra 1 carta do monte.                   | 120 / 185                   |
| 3 (5 pts)  | Itens         | Freguês                        | Lojas do caminho 10% mais baratas por nível                                                                                    | 60 / 110                    |
| 3 (5 pts)  | Defesa        | Mão maior                      | +1 carta na mão inicial da partida                                                                                             | 90 / 150                    |
| 3 (5 pts)  | Defesa        | Capacete                       | 1× por partida: quando o rival crava, ele rouba 1 carta a menos.                                                               | 120                         |
| 3 (5 pts)  | Magias e Caos | Mesa de Combos                 | +1 combo ativo por nível (começa com 1; até 3)                                                                                 | 160 / 280                   |
| 3 (5 pts)  | Magias e Caos | Almanaque                      | Quando saem 2 Caos, quem escolhe é sempre você, e eles saem mais vezes.                                                        | 120                         |
| 4 (9 pts)  | Baralho       | Tesouro                        | +10% de ouro no fim da run por nível                                                                                           | 80 / 140                    |
| 4 (9 pts)  | Baralho       | Bestiário Ilustrado            | Margem ±1 contra rivais que já estão no seu bestiário.                                                                         | 170                         |
| 4 (9 pts)  | Itens         | Afinidade de cor               | Baralho com 14 ou mais goblins de uma cor dá +1 descarte por partida                                                           | 70                          |
| 4 (9 pts)  | Itens         | Ferreiro do Reino              | Seus equipáveis começam a run 1 nível acima.                                                                                   | 170                         |
| 4 (9 pts)  | Defesa        | Descarte extra                 | +1 descarte por partida                                                                                                        | 120                         |
| 4 (9 pts)  | Defesa        | Escudo do Reino                | 1× por partida: quando o rival crava, ele rouba 1 carta a menos                                                                | 110                         |
| 4 (9 pts)  | Magias e Caos | Segundo Fôlego                 | 1× por run: ao perder uma partida, ela recomeça do zero contra um rival novo                                                   | 200                         |
| 4 (9 pts)  | Magias e Caos | Grimório                       | Magias que crescem crescem +1 a mais.                                                                                          | 170                         |
| 5 (14 pts) | Baralho       | Sala de Troféus                | Nv1: +1 na soma contra chefes que você já derrotou.<br>Nv2: +2 na soma contra chefes que você já derrotou.                     | 230 / 355                   |
| 5 (14 pts) | Itens         | Rei Mercador (escolha 1 de 2)  | Lojas do caminho têm +1 item e +25% de chance de item raro                                                                     | 260                         |
| 5 (14 pts) | Itens         | Contrabando Real               | O rival começa cada partida com 1 item(ns) a menos.                                                                            | 230                         |
| 5 (14 pts) | Defesa        | Rei Guerreiro (escolha 1 de 2) | +1 carta na mão inicial e +1 descarte em toda partida                                                                          | 260                         |
| 5 (14 pts) | Defesa        | Trincheira                     | Nv1: Contra duplas, o parceiro começa com 1 cartas a menos.<br>Nv2: Contra duplas, o parceiro começa com 2 cartas a menos.     | 230 / 355                   |
| 5 (14 pts) | Magias e Caos | Amuleto do Reino               | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                 | 230                         |
| 6 (20 pts) | Baralho       | Livro das Lendas               | Nv1: +1 de ouro no fim da run por partida vencida.<br>Nv2: +2 de ouro no fim da run por partida vencida.                       | 300 / 465                   |
| 6 (20 pts) | Itens         | Alforje                        | Nv1: 15% de chance de ganhar 1 item ao vencer uma partida.<br>Nv2: 30% de chance de ganhar 1 item ao vencer uma partida.       | 300 / 465                   |
| 6 (20 pts) | Defesa        | Sentinela                      | 1× por partida: um Caos pesado é cancelado na hora em que sai.                                                                 | 300                         |
| 6 (20 pts) | Magias e Caos | Astrolábio                     | Nv1: 10% de chance de ver o monstro no começo de cada rodada.<br>Nv2: 15% de chance de ver o monstro no começo de cada rodada. | 300 / 465                   |
| 7 (27 pts) | Baralho       | Herdeiro do Trono (chave)      | +1 carta(s) na mão no começo da partida. Custo: o rival começa cada partida com 1 carta(s) a mais.                             | 380                         |
| 7 (27 pts) | Itens         | Arsenal Real (ativa)           | Ativa, 1× por partida: o rival não usa itens nesta rodada.                                                                     | 380                         |
| 7 (27 pts) | Defesa        | Bastião                        | 1× por partida: ao perder por aproximação, perde 1 carta a menos.                                                              | 380                         |
| 7 (27 pts) | Magias e Caos | Eclipse (ativa)                | Nv1: Ativa, 1× por partida: o Caos desta rodada é cancelado.<br>Nv2: Ativa, 2× por partida: o Caos desta rodada é cancelado.   | 380 / 590                   |
| 8 (35 pts) | Magias e Caos | Coroação (chave)               | Margem ±1 contra chefes. Custo: −2 cobres a cada partida vencida.                                                              | 470                         |

## Rivais

O rival de cada partida é sorteado pela faixa: partidas 1–4 só nível 0; 5–9 níveis 0–1; 11–19 níveis 1–2; 21+ níveis 2–3. A partir da partida 25, rivais comuns viram **Veteranos** e ganham um poder extra sorteado. Mão do rival (v16): 7 nas partidas 1–3, 9 nas 4–5, depois 10 + partida ÷ 3 (máx. 16); da partida 20 em diante 18 + (partida − 20) ÷ 2 (máx. 32); +4 se chefe; ajustada pelo tamanho de cada rival (nunca menos de 7). As regiões apertam: da partida 16 a 1ª eliminação da partida não atinge o rival; 21 margem ±1 sempre; 26 elimina 2 ao vencer por aproximação; 31 rouba 3 ao cravar; 36 o próximo Caos é sempre pesado; 41 espia o monstro em 1 de cada 4 rodadas.

**Como o rival joga (v18).** Rivais de nível 0 (Novatos) jogam como até a v17: chutam um alvo com erro (±4) e ficam com a combinação mais perto dele. Os outros têm um **jeito de jogar** e olham os **monstros que ainda faltam** no monte (o monte de 10 a 40 dura a run inteira, então quem presta atenção sabe o que falta; o monstro da rodada está entre eles). Para cada combinação de goblins o rival calcula a chance de chegar mais perto que você e a de cravar; o leitor usa as suas últimas somas da partida, o imitador a última, os outros supõem que você mira no meio do que falta. Atrás nas cartas ele arrisca mais; muito na frente, guarda cartas. O erro de cabeça cai com o nível (e é menor nos chefes da partida 15 em diante e nos complexos). Nos Caos que mudam o jeito de vencer (Queda de Braço, Esconde-Esconde, Fuga do Covil, Areia Movediça, Faminto) todos usam a conta antiga.

**Itens do rival (v18).** Do mesmo catálogo do jogador, **escondidos**: a tela mostra só quantos são; o histórico diz quando ele usa um, e a Lanterna dos Mortos mostra quais são até o fim da partida. Quantidade: partida ÷ 4 (máx. 3; +1 para chefes da partida 15 em diante; Mercadores e Rei Rato +2). Itens possíveis: Porrete, Pé de Cabra, Funda e Escudo; da partida 4, Ajuste Fino, Grito de Guerra, Garrafada e Apito; da 10, Sinete, Espantalho, Vela Preta e Rasteira; da 20, Caveira e Sino de Alarme (níveis II na 15 e III na 30). Chefes têm itens próprios (metade dos sorteios) e sempre começam com um. Com o monstro dormindo o rival pode usar 1 item (Apito, Espantalho, Vela Preta, Caveira, Garrafada...; o novato não usa); depois da revelação usa itens de soma ou de monstro quando eles **viram a rodada a favor dele** (agressivo, caçador e chefes também gastam para cravar; o cauteloso só para não perder) e, perdendo de qualquer jeito, o Escudo de Panela. A Rasteira do rival derruba o próximo item que você usar; o Sino de Alarme faz ele ver o monstro quando você usar a Luneta. Quem não tem a habilidade de espiar continua sem espiar (Fumo de Rolo e Chocalho contam como habilidade).

**Dupla de rivais (v18).** Da partida 6 em diante, 1 em cada 5 partidas comuns é contra 2 rivais do mesmo nível, cada um com metade das cartas. Os dois jogam; vale a jogada de quem chegar mais perto (é contra ele que a rodada se resolve), e o que o outro jogou vai para o cemitério dele. Quando um fica sem cartas, o outro segue sozinho; você vence quando os dois acabam.

**Monte dos chefes (v18).** Chefes e complexos começam com 8 cartas na mão (10 os complexos, +1 a cada 10 partidas) e o resto no monte. A partir da 2ª rodada compram 1 por rodada (a Caipora montada compra 2; complexo com menos cartas que você compra +1); sem mão, compram 3. As fases contam mão e monte juntos.

| Nível | Rival                   | Jeito     | Goblins | Poder                                                                                                                       |
| ----- | ----------------------- | --------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| 0     | Goblins Comuns          | Novato    | 1 a 20  | Sem poderes.                                                                                                                |
| 0     | Ratos do Esgoto         | Novato    | 1 a 10  | Ladrões: ao cravar, roubam também 1 item seu.                                                                               |
| 0     | Ogros da Ponte          | Novato    | 11 a 20 | Brutos: só têm goblins altos.                                                                                               |
| 0     | Pivetes                 | Novato    | 1 a 8   | Miúdos: só têm goblins baixos.                                                                                              |
| 0     | Lesmas do Brejo         | Novato    | 1 a 20  | Lentas: começam com 2 cartas a menos.                                                                                       |
| 0     | Sapos do Charco         | Novato    | 1 a 16  | Língua: quando vencem por aproximação, puxam 1 goblin que você jogou para a mão deles.                                      |
| 1     | Bruxa do Pântano        | Blefador  | 1 a 20  | Feitiço: o monstro muda ±3 na revelação.                                                                                    |
| 1     | Coveiro Torto           | Cauteloso | 1 a 20  | Brotar: quando tem menos cartas, recupera 1 do cemitério.                                                                   |
| 1     | Bandoleiros             | Agressivo | 4 a 17  | Fúria: ao vencer por aproximação, eliminam 2 cartas.                                                                        |
| 1     | Escudeiros              | Cauteloso | 1 a 20  | Escudo: a 1ª eliminação que você faria em cada partida não os atinge.                                                       |
| 1     | Mercadores              | Leitor    | 1 a 20  | Comércio: começam com 2 itens a mais e usam até 2 por rodada.                                                               |
| 1     | Xamãs                   | Blefador  | 1 a 20  | Transe: com Caos na mesa, os goblins deles valem +1.                                                                        |
| 1     | Trolls da Caverna       | Cauteloso | 5 a 18  | Faro: margem ±1 com qualquer monstro.                                                                                       |
| 1     | Saqueadores             | Agressivo | 1 a 20  | Saque: ao vencer por aproximação, roubam 1 carta em vez de eliminar.                                                        |
| 1     | Galos de Briga          | Agressivo | 3 a 20  | Esporão: os empates são deles.                                                                                              |
| 1     | Bufões da Feira         | Blefador  | 1 a 20  | Pegadinha: nas rodadas pares, na revelação, trocam 1 goblin que você jogou por 1 aleatório da sua mão.                      |
| 1     | Mendigos da Romaria     | Cauteloso | 1 a 20  | Esmola: toda rodada que perdem, você dá 1 cobre a eles.                                                                     |
| 1     | Contrabandistas         | Leitor    | 2 a 19  | Olho na Bolsa: sabem os seus itens e, se você tiver algum, começam com uma Rasteira para derrubar o primeiro que você usar. |
| 2     | Necromantes             | Cauteloso | 1 a 20  | Morte-vida: quando perdem, metade das cartas jogadas volta para a mão deles.                                                |
| 2     | Assassinos              | Caçador   | 3 a 18  | Lâmina: ao cravar, roubam 3 cartas.                                                                                         |
| 2     | Guardiões de Pedra      | Cauteloso | 1 a 20  | Pedra: as cartas deles não podem ser roubadas; cravar elimina 2.                                                            |
| 2     | Feiticeiras             | Leitor    | 1 a 20  | Sina: o próximo Caos é sempre um dos piores para você.                                                                      |
| 2     | Gigantes da Colina      | Agressivo | 14 a 20 | Colossos: goblins altos e margem ±1 sempre.                                                                                 |
| 2     | Caçadores de Recompensa | Caçador   | 1 a 20  | Recompensa: espiam o monstro 1 em cada 3 rodadas e, ao cravar, levam 3 cobres seus.                                         |
| 2     | Dragõezinhos            | Agressivo | 5 a 20  | Bafo Quente: cada goblin Vermelho deles vale +2.                                                                            |
| 3     | Cavaleiros Sombrios     | Caçador   | 4 a 20  | Ordem: ao cravar roubam 3; a 1ª eliminação de cada partida não os atinge.                                                   |
| 3     | Horda Goblin            | Agressivo | 1 a 20  | Multidão: 3 cartas a mais e eliminam 2 ao vencer por aproximação.                                                           |
| 3     | Conselho das Bruxas     | Leitor    | 1 a 20  | Coven: o monstro muda ±3 e o próximo Caos é sempre ruim.                                                                    |
| 3     | Vampiros                | Imitador  | 1 a 20  | Sede: metade das cartas que perdem volta, e a aproximação rouba em vez de eliminar.                                         |
| 3     | Visagens                | Blefador  | 1 a 20  | Assombração: contra elas, a sua margem não vale (só cravando ou chegando mais perto).                                       |

**Chefes (partidas 5, 15, 25, 35, 45), ordem sorteada a cada run; o da partida 5 é sempre um dos leves (Javali, Aranhas, Saci, Iara, Caipora, Pisadeira):**

| Chefe              | Jeito     | Poder                                                                                                                                   | Fases                                                                                                            | Itens próprios                                                                                                        |
| ------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Javali Coroado     | Agressivo | investe com goblins altos. Quando perder metade das cartas, entra em fúria.                                                             | **Fúria do Javali** (50% das cartas): margem ±1 sempre e joga sempre 3 goblins                                   | —                                                                                                                     |
| Rainha das Aranhas | Leitor    | a teia deixa você jogar no máximo 2 goblins. Na metade da partida, ela começa a prender cartas em casulos.                              | **Casulo** (50% das cartas): além da teia, 2 cartas suas ficam presas num casulo por 2 rodadas                   | —                                                                                                                     |
| Golem de Pedra     | Cauteloso | não perde cartas nas 3 primeiras rodadas. Quando rachar, desmorona em cima de você.                                                     | **Desmoronar** (50% das cartas): perde a proteção, mas elimina 2 cartas ao vencer por aproximação                | —                                                                                                                     |
| Rei Rato           | Imitador  | começa com 5 itens, usa 2 por rodada e rouba 1 item seu quando vence a rodada. Na metade, faz bagunça.                                  | **Bagunça** (50% das cartas): a cada 2 rodadas sua mão volta para o monte e você compra o mesmo número de cartas | —                                                                                                                     |
| Ogro Chefe         | Agressivo | goblins altos e elimina 2 ao vencer por aproximação. Na metade, começa a pisotear.                                                      | **Pisotear** (50% das cartas): a cada 3 rodadas, o goblin de maior número da sua mão vai para o cemitério        | —                                                                                                                     |
| Saci Pererê        | Blefador  | a cada rodada, um redemoinho troca 1 goblin da sua mão por 1 do seu monte. Na metade, o gorro rouba 1 item seu sempre que ele vence.    | **Gorro Vermelho** (50% das cartas): quando vence a rodada, rouba 1 item seu                                     | Cachimbo do Saci (O monstro muda de −2 a +2, a favor do Saci.); Gorro Vermelho (Rouba 1 item aleatório da sua Bolsa.) |
| Curupira           | Leitor    | Pés Virados: o maior goblin que você joga vale 21 menos o número dele. Na metade, o assobio só deixa você jogar 2 goblins.              | **Assobio da Mata** (50% das cartas): você joga no máximo 2 goblins                                              | Cipó Trançado (Nesta rodada você joga no máximo 2 goblins.)                                                           |
| Mula sem Cabeça    | Agressivo | Labareda: quando vence a rodada, queima 1 carta aleatória da sua mão. Na metade, dispara.                                               | **Disparada** (50% das cartas): margem ±1 sempre e joga sempre 3 goblins                                         | Brasa Viva (+2 ou −2 na soma da Mula.)                                                                                |
| Boto Cor-de-Rosa   | Imitador  | Sedução: quando vence a rodada, 1 goblin que você jogou passa para a mão dele. Na lua cheia, fica certeiro com monstro Azul.            | **Lua Cheia** (50% das cartas): margem ±2 com monstro Azul                                                       | Perfume do Boto (1 goblin aleatório da sua mão passa para a mão do Boto.)                                             |
| Iara               | Cauteloso | Canto: você tem que jogar pelo menos 2 goblins. Na metade, quem perde a rodada para ela se afoga.                                       | **Afogar** (50% das cartas): quando você perde a rodada, perde 1 carta a mais                                    | Pente de Ouro (+1 ou −1 na soma da Iara.)                                                                             |
| Caipora            | Caçador   | Guardiã da Mata: as 2 primeiras eliminações de cada partida não a atingem. Na metade, monta no caititu e compra mais.                   | **Montaria** (50% das cartas): compra 2 cartas do monte por rodada                                               | Fumo de Rolo (Espia o monstro desta rodada.)                                                                          |
| Pisadeira          | Cauteloso | Peso no Peito: você começa a partida com 2 cartas a menos. Na metade, o sono pesado não deixa você usar itens nas rodadas ímpares.      | **Sono Pesado** (50% das cartas): você não usa itens nas rodadas ímpares                                         | Travesseiro de Pedra (Nesta rodada você não usa itens.)                                                               |
| Corpo-Seco         | Leitor    | a terra rejeita: metade das cartas que ele perde volta, e seus goblins Verdes valem 2 a menos. Na metade, puxa cartas do seu cemitério. | **Raiz Morta** (50% das cartas): a cada 2 rodadas, 1 carta do seu cemitério vai para a mão dele                  | Saco de Ossos (2 cartas do cemitério dele voltam para a mão.)                                                         |
| Mapinguari         | Agressivo | Fedor: seus goblins Fedorentos valem 0 e os dele valem +2. Na metade, a boca na barriga devora mais.                                    | **Boca na Barriga** (50% das cartas): elimina 2 ao vencer por aproximação                                        | Garra do Mapinguari (+3 na soma dele.)                                                                                |
| Cabra-Cabriola     | Caçador   | Faro: espia o monstro nas rodadas pares e, ao cravar, rouba 1 carta a mais. Na metade, engole tudo o que crava.                         | **Engolir** (50% das cartas): ao cravar, rouba 2 cartas a mais                                                   | Chocalho da Cabra (Espia o monstro desta rodada.)                                                                     |

**Chefes complexos (partidas 10, 20, 30, 40), ordem sorteada a cada run:**

| Chefe             | Jeito     | Poder                                                                                                                           | Fases                                                                                                                                                                                              | Itens próprios                                                          |
| ----------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| O Cobrador        | Leitor    | toda rodada que você não vence, perde 1 cobre. Ele aperta a cobrança em 3 fases.                                                | **Penhora** (60% das cartas): quando você perde uma rodada, ele também leva 1 item seu; **Execução** (30% das cartas): sem cobres, cada rodada perdida custa 1 carta a mais                        | —                                                                       |
| A Hidra           | Agressivo | três cabeças se revezam a cada rodada (Fogo, Gelo e Veneno). Na metade, duas atacam juntas.                                     | **Duas cabeças** (50% das cartas): a cabeça de Veneno ataca junto com as outras em toda rodada                                                                                                     | —                                                                       |
| Mago do Caos      | Blefador  | o próximo Caos é sempre Pesado e ele espia o monstro em cerca de 1 de cada 3 rodadas. Ele reescreve as regras em 3 fases.       | **Troca de Mãos** (60% das cartas): a cada 2 rodadas, 2 cartas aleatórias trocam de mão entre vocês; **Inversão** (30% das cartas): rodada sim, rodada não, vence quem ficar mais longe do monstro | —                                                                       |
| Rei Lich          | Cauteloso | quando perde, metade das cartas jogadas volta. Na metade da partida começa um ritual que você só interrompe cravando.           | **Ritual** (50% das cartas): a cada 3 rodadas, até 2 cartas do cemitério dele voltam; cravar interrompe o ritual por 3 rodadas                                                                     | —                                                                       |
| Boitatá           | Agressivo | Olhos de Fogo: espia o monstro 1 em cada 3 rodadas e, ao cravar, queima 2 cartas da sua mão. A cobra de fogo cresce em 3 fases. | **Cobra de Fogo** (60% das cartas): seus goblins Vermelhos valem 0; **Incêndio** (30% das cartas): quando você perde a rodada, perde 1 carta a mais                                                | Tocha do Boitatá (O monstro muda de −3 a +3, a favor do Boitatá.)       |
| A Cuca            | Blefador  | Feitiço: o monstro muda ±3 na revelação e o próximo Caos é sempre Pesado. Ela mexe o caldeirão em 3 fases.                      | **Caldeirão** (60% das cartas): a cada 2 rodadas, 1 goblin da sua mão vai para o caldeirão; **Dorme Nenê** (30% das cartas): você não usa itens nas rodadas ímpares                                | Colher de Pau (1 goblin aleatório da sua mão vai para o seu cemitério.) |
| Lobisomem         | Agressivo | Lua: nas rodadas múltiplas de 3 vira lobo, joga até 4 goblins e elimina 2 ao vencer por aproximação. A fera acorda em 3 fases.  | **Sangue** (60% das cartas): quando vence a rodada, recupera 1 carta do cemitério; **Lua Cheia** (30% das cartas): vira lobo em toda rodada                                                        | Presa de Lobo (+4 na soma dele.)                                        |
| Matinta Perera    | Leitor    | Assobio: toda rodada você paga 1 cobre de fumo; sem cobre, ela espia o monstro. O agouro piora em 3 fases.                      | **Agouro** (60% das cartas): quando você perde uma rodada, ela também leva 1 item seu; **Visita** (30% das cartas): a cada 2 rodadas, 2 cartas trocam de mão                                       | Fumo de Rolo (Espia o monstro desta rodada.)                            |
| Cabeça de Cuia    | Imitador  | Correnteza: no começo de cada rodada, 1 carta aleatória da sua mão troca com 1 da dele. O rio sobe em 3 fases.                  | **Cheia** (60% das cartas): ninguém crava: acertar o alvo vale como aproximação; **Enchente** (30% das cartas): quando você perde a rodada, perde 1 carta a mais                                   | Cuia Encantada (1 carta aleatória da sua mão troca com 1 da mão dele.)  |
| Comadre Fulozinha | Cauteloso | Tranças: você joga exatamente 2 goblins (se tiver). A mata se fecha em 3 fases.                                                 | **Assovio** (60% das cartas): o próximo Caos é sempre Pesado; **Mata Fechada** (30% das cartas): as 2 primeiras eliminações não a atingem                                                          | Cipó Trançado (Nesta rodada você joga no máximo 2 goblins.)             |

**Chefe final (partida 50):** O Rei Falido (Leitor). o dono das Terras distantes. Margem ±1 sempre, o próximo Caos é sempre Pesado e metade das cartas que perde volta. Vencê-lo conclui a jornada. Fases: **Cofre Vazio** (70% das cartas): quando você perde uma rodada, ele leva 1 item seu; **Coroa Quebrada** (45% das cartas): a cada 2 rodadas, 2 cartas trocam de mão; **Último Lance** (20% das cartas): elimina 2 ao vencer por aproximação e o ritual de volta das cartas começa.

**Jeitos de jogar:**

- **Novato:** chuta o meio e erra bastante a conta.
- **Cauteloso:** mira no mais provável e guarda cartas quando está na frente.
- **Agressivo:** joga muitas cartas e vai atrás da cravada.
- **Leitor:** lembra as suas somas da partida e joga para chegar mais perto que você.
- **Imitador:** joga colado na sua última soma.
- **Blefador:** imprevisível: às vezes mira longe de propósito.
- **Caçador:** quando consegue espiar o monstro, vai na cravada.

- Poderes extras de Veterano: o monstro muda ±3; recupera cartas do cemitério; a 1ª eliminação não o atinge; +1 com Caos na mesa; margem ±1 sempre; rouba em vez de eliminar; metade das cartas perdidas volta.
- O item Mordaça desliga todos os poderes do rival até o fim da partida (os itens que ele já usou continuam valendo).

## Apostas

- Recompensa: 4 + número da partida (+6 chefe, +12 chefe complexo). Aposta máxima: 2 + metade da partida (+3 chefes).
- Condições: no máximo 3 cartas perdidas; cravar 2 vezes; vencer em até 8 rodadas; não descartar.
- Vencer cumprindo: recompensa + aposta de volta + 2 × aposta + 1 por condição. Vencer sem cumprir: recompensa − 1 por condição, aposta perdida.

## Pacotes

- **3 opções, escolha 1** (ou recuse). Tipo sorteado: goblins, Magias ou misto.
- **Quando caem:** chefe 100%; rival comum 0% (5% / 10% / 15% com a melhoria "Pacote em rival comum"); o evento "pacote esquecido" na trilha.
- **Raridade por fase:**

| Fase           | Básica | Escassa | Rara | Épica | Lendária |
| -------------- | ------ | ------- | ---- | ----- | -------- |
| Partidas 1–9   | 70%    | 22%     | 7%   | 1%    | 0%       |
| Partidas 10–19 | 50%    | 30%     | 15%  | 4%    | 1%       |
| Partidas 20–29 | 35%    | 32%     | 22%  | 9%    | 2%       |
| Partida 30+    | 20%    | 30%     | 30%  | 15%   | 5%       |

- O Cobrador sobe uma linha. "Sorte nos pacotes" dá +5% por nível de cada carta subir uma raridade.
- **Goblin escolhido:** você escolhe um goblin do baralho para sair (vai para a Mochila até o fim da run) ou não pega. O goblin novo entra no baralho da run e é seu depois da run.
- **Magia escolhida:** entra na Galeria na hora. Você equipa num goblin com slot livre, substitui uma Magia de um goblin cheio, ou só guarda.

## Trilha

| Caminho          | O que tem                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| Loja do caminho  | 4 itens (só itens); tirar 1 goblin do baralho da run (4 moedas, +2 a cada vez; mínimo 10)                             |
| Evento           | +5 moedas; pacote esquecido; ladrões levam 1 goblin até o fim da run; baú com 1 item (ou 3 moedas); dados de 4 moedas |
| Acampamento      | 1 item ou 3 moedas                                                                                                    |
| Caminho do chefe | Antes das partidas 5, 10, 15…                                                                                         |

## Fim da run

- Ouro ganho (v16.1): 1 por cada 4 cobres que sobraram (até 100) + 6 por vitória + 20 por chefe (+150 se conquistou o Trono), com os bônus de Tesouro e Cofre Real.
- As Magias voltam para a Galeria (as ganhas na run continuam lá).
- Goblins ganhos em pacotes vão para a Mochila se houver vaga. Com a Mochila cheia, para cada um: sacrificar um goblin da Mochila (vira ouro) ou descartar o novo.
- Goblins roubados do rival somem.

## Goblins e raridades

| Raridade | Cor da borda | Slots de Magia | Características extras | Ouro no sacrifício |
| -------- | ------------ | -------------- | ---------------------- | ------------------ |
| Básica   | Verde        | 0              | 0                      | 2                  |
| Escassa  | Azul         | 1              | 0                      | 5                  |
| Rara     | Roxa         | 2              | +1                     | 10                 |
| Épica    | Vermelha     | 3              | +1                     | 20                 |
| Lendária | Laranja      | 5              | +2                     | 40                 |

- Número de 1 a 20, cor e 2 características pela tabela do original (o goblin n e o 21 − n têm as mesmas). Não existe característica herdada do rei no roguelike.
- Bolinhas no canto mostram os slots (cheias = com Magia).
- Raridade não dá efeito: só slots e características.

## Magias

100 Magias (v20). Tipos: valor e gatilho, **crescimento** (o goblin guarda o quanto cresceu durante a run), **transformação**, **pares e grupos**, **mão e monte**, **contra o rival**, **informação** (dicas no histórico), **amaldiçoadas** (fortes, com custo) e **lendárias únicas** (só uma de cada por run). **Magias grandes** ocupam 2 slots. Magias marcadas "sobe de nível" juntam cópias iguais no mesmo goblin: a segunda cópia vira nível II e a terceira nível III, sem ocupar slot. Goblins Básicos continuam sem slot. Na **Barraca da Bruxa** (parada nova da trilha) dá para comprar Magias (6 + 4 por raridade, em cobres) ou trocar uma Magia sua por uma das 3 à venda; até 2 negócios por visita.

**Magias de antes da v20** (41):

- **Força** (Básica, sobe de nível): Sempre: este goblin vale +2 (soma com outras Magias e bônus). Nível II: +4; III: +6.
- **Leveza** (Básica, sobe de nível): Sempre: este goblin vale −2 (pode ficar negativo). Nível II: −4; III: −6.
- **Faísca** (Básica): Quando jogado na 1ª rodada da partida: vale +3.
- **Sombra** (Básica; v24): Quando jogado: o rival não consegue espiar o monstro nesta rodada.
- **Faro** (Escassa): Quando jogado: sua margem fica ±1 contra qualquer monstro, de qualquer cor.
- **Casca Grossa** (Escassa): Na mão: não pode ser escolhido quando você perde cartas por eliminação (pode ser roubado).
- **Bolso Fundo** (Escassa): Na mão: não pode ser roubado quando o rival crava (pode ser eliminado).
- **Raiz** (Escassa): Ao ser descartado: vai para o fundo do monte em vez do cemitério.
- **Mercenário** (Escassa): No baralho da run: cada partida vencida dá +2 cobres por goblin com Mercenário.
- **Tocha** (Escassa): Quando jogado: vale +2 se o monstro for da cor deste goblin.
- **Pavio Curto** (Escassa): Quando jogado: vale +3 se você perdeu a rodada anterior.
- **Eco** (Escassa): Ao ser descartado: você compra 1 carta a mais do monte.
- **Ajustável** (Rara): Quando jogado: vale de 2 a menos até 2 a mais; o jogo escolhe o valor que deixa você mais perto.
- **Solitário** (Rara): Quando jogado sozinho (só ele na rodada): vale o dobro, depois das outras Magias.
- **Bando** (Rara): Quando jogado: +1 para cada outro goblin da mesma cor jogado junto.
- **Guarda-costas** (Rara): Na mão: a 1ª eliminação de carta sua na partida é ignorada (uma vez por partida).
- **Peso Morto** (Rara; v24): Quando jogado: o maior goblin que o rival jogou volta para a mão dele e não conta (se ele jogou 2 ou mais).
- **Ladino** (Rara): Quando você crava com ele jogado: rouba também 1 item do rival, se houver vaga na Bolsa.
- **Espinho** (Rara): Se for roubado pelo rival: o rival perde 1 carta aleatória da mão.
- **Sortudo** (Rara): Quando você vence a rodada com ele jogado: 25% de chance de ganhar 1 item descartável.
- **Cofrinho de Goblin** (Rara): Quando você crava com ele jogado: +3 cobres.
- **Broquel** (Rara): Quando você perde a rodada com ele jogado: perde 1 carta a menos da mão (as jogadas ainda vão para o cemitério).
- **Par Perfeito** (Rara): Quando jogado junto com outro goblin do mesmo número: vale +3.
- **Gêmeo** (Épica): Quando jogado: também pode valer o número +10 (se for até 10) ou −10 (se for 11+); o jogo escolhe o melhor.
- **Espelho** (Épica): Quando jogado: também pode valer 21 − o número dele; o jogo escolhe o melhor.
- **Mira** (Épica): Quando jogado: sua margem fica ±2 contra qualquer monstro.
- **Teimoso** (Épica): Quando você perde a rodada com ele jogado: ele volta para a mão em vez do cemitério.
- **Anular** (Épica): Quando jogado: se o rival jogou um goblin com o mesmo número, os dois valem 0.
- **Ressurreição** (Épica): Quando você vence a rodada com ele jogado: 1 carta aleatória do seu cemitério volta para a mão.
- **Fantasma** (Épica): Quando jogado: não conta no limite de goblins da rodada (dá para jogar 3 + o Fantasma).
- **Sanguessuga** (Épica): Quando você vence por aproximação com ele jogado: as cartas eliminadas do rival vão para a sua mão.
- **Maestro** (Épica): Quando jogado: cada outro goblin jogado junto vale +1.
- **Camaleão** (Lendária): Sempre: tem as 6 características (conta para itens, passivas de monstro e combos).
- **Ceifador** (Lendária): Quando você crava com ele jogado: rouba 2 cartas a mais.
- **Coringa** (Lendária): Quando jogado: vale qualquer número de 1 a 20; o jogo escolhe o melhor.
- **Mira Perfeita** (Lendária): Quando jogado: sua margem fica ±4 contra qualquer monstro.
- **Arco-íris** (Lendária): Quando jogado: conta como as 4 cores para a margem de cor do monstro.
- **Imortal** (Lendária): Na mão: não pode ser roubado nem eliminado.
- **Praga** (Lendária): Quando jogado: a distância do rival até o monstro conta em dobro nesta rodada.
- **Dragão** (Lendária): Sempre: vale +5 e não pode ser eliminado.
- **Ampulheta** (Lendária): Quando jogado: cancela o Caos da rodada antes da revelação.

**Simples** (12):

- **Pé Firme** (Básica; v24): Quando você perde a rodada com ele jogado: os goblins que você jogou voltam para o fundo do monte em vez do cemitério.
- **Sangue Frio** (Escassa; v24): Quando o rival vence por aproximação com este goblin na sua jogada: ele não elimina cartas da sua mão.
- **Quebra-Feitiço** (Rara; v24): Quando jogado: as Magias dos goblins do rival não valem nesta rodada.
- **Olho de Coruja** (Escassa; v24): Na mão: no começo da rodada, o histórico diz o maior goblin da mão do rival.
- **Galo** (Rara; v24): Quando jogado: se na revelação você ficar a mais de 5 do monstro, ele é trocado pelo próximo do monte (uma vez por partida).
- **Caçula** (Básica; v24): Quando jogado com número 5 ou menos: volta para a mão no fim da rodada.
- **Barrigudo** (Escassa; v24): Quando jogado: engole o menor goblin que o rival jogou, que vale 0 nesta rodada.
- **Batedor de Bolsa** (Escassa; v24): Quando você vence por aproximação com ele jogado: rouba 1 item do rival, se houver vaga na Bolsa.
- **Nômade** (Escassa; v24): Quando jogado: o monstro desta rodada passa a ter só a cor deste goblin.
- **Caça-Chefe** (Rara; v24): Quando jogado contra chefe: os poderes do chefe não valem nesta rodada.
- **Duelista** (Escassa; v24): Quando jogado: se a rodada empatar, você vence (sem cravar).
- **Contador** (Escassa; v24): Quando jogado: no fim da rodada, se você tiver mais cartas na mão que o rival, ele perde 1 carta aleatória; se tiver menos, você compra 1.

**Gatilho** (6):

- **Brasa Viva** (Escassa, sobe de nível): Quando você vence a rodada com ele jogado: +2 cobres (nível: +2 por nível).
- **Reflexo** (Rara): Quando o rival crava com este goblin na sua jogada: ele rouba 2 cartas a menos.
- **Saideira** (Escassa): Quando jogado e a sua mão fica vazia: vale +5.
- **Estrategista** (Rara): Quando jogado: você ganha 1 descarte nesta partida (uma vez por partida).
- **Troco** (Escassa, sobe de nível): Quando você perde a rodada com ele jogado: +3 cobres.
- **Herdeiro** (Escassa): Quando você perde a rodada com ele jogado: 1 outro goblin do cemitério volta para a mão.

**Crescimento** (4):

- **Crescente** (Escassa): Cresce +1 cada vez que você vence a rodada com ele jogado (até +5).
- **Fome de Monstro** (Rara; v24): Quando você crava com ele jogado: o rival perde também 1 item e 1 carta aleatória da mão.
- **Veterano** (Rara): Cresce +1 a cada partida vencida com ele no baralho (até +4).
- **Semente** (Básica): Começa valendo −2 e cresce +1 a cada rodada em que é jogado (até +3).

**Transformação** (4):

- **Espelho Quebrado** (Rara): Quando jogado: vale o número do maior goblin que o rival jogou.
- **Do Avesso** (Escassa): Quando jogado: vale 21 menos o número impresso.
- **Dado Viciado** (Escassa): Quando jogado: vale um número de 1 a 20 sorteado na rodada.
- **Metamorfo** (Rara): Quando jogado com outro goblin: vale o número do maior deles.

**Pares e grupos** (5):

- **Almas Gêmeas** (Escassa; v24): Quando jogado com outro goblin que também tenha Almas Gêmeas: os dois voltam para a mão no fim da rodada.
- **Trinca** (Rara; v24): Quando você joga 3 goblins da mesma cor com ele: no fim da rodada, o rival perde 2 cartas aleatórias da mão.
- **Passo Marcado** (Rara; v24): Quando jogado: o rival tem que jogar o mesmo número de goblins que você.
- **Contraste** (Escassa; v24): Quando jogado com goblins todos de cores diferentes (2 ou mais): no fim da rodada você compra 2 cartas do monte.
- **Dobradinha** (Rara): Quando jogado com outro goblin do mesmo número: os dois valem o dobro.

**Mão e monte** (5):

- **Chamariz** (Rara): Quando jogado: no fim da rodada você compra 1 carta do monte.
- **Garimpo** (Escassa): Ao ser descartado: +2 cobres.
- **Reserva** (Escassa): No baralho: você começa cada partida com 1 carta a mais na mão (até +2 no total).
- **Mascote** (Rara; v24): Na mão no começo da partida: o histórico diz o número do primeiro monstro.
- **Muralha** (Rara, 2 slots): Na mão: as 2 primeiras eliminações de cartas suas na partida são ignoradas. Ocupa 2 slots.

**Contra o rival** (8):

- **Medo** (Escassa): Quando jogado: o rival não usa itens depois da revelação.
- **Mau Agouro** (Escassa): Quando você vence a rodada com ele jogado: o rival perde 1 item.
- **Confusão** (Rara): Quando jogado: a margem do rival vira 0.
- **Intimidação** (Escassa): Quando jogado: o rival joga no máximo 2 goblins nesta rodada.
- **Tropeço** (Rara): Quando jogado: o maior goblin do rival vale metade.
- **Pedra no Sapato** (Básica; v24): Quando jogado: o rival tem que jogar pelo menos 2 goblins nesta rodada.
- **Tempestade** (Rara, 2 slots; v24): Quando jogado: no fim da rodada, você devolve a mão ao monte e compra de novo o mesmo tanto; o rival embaralha a mão com o cemitério dele e faz o mesmo. Ocupa 2 slots.
- **Bicho-Papão** (Rara): Quando jogado: o rival não crava nesta rodada (acertar vale aproximação).

**Informação** (5):

- **Olho de Lince** (Rara): Na mão: no começo da rodada, o histórico diz se o monstro é par ou ímpar.
- **Vigia** (Rara): Na mão no começo da partida: você vê os itens do rival até o fim dela (como a Lanterna).
- **Vidente** (Rara): Na mão: no começo da rodada, o histórico diz se o monstro é maior ou menor que 25.
- **Sonar** (Épica): Na mão: no começo da rodada, o histórico diz a dezena do monstro.
- **Rastreador** (Escassa): Na mão: no começo da rodada, o histórico diz as cores do próximo monstro do monte.

**Amaldiçoada** (5):

- **Pacto de Sangue** (Escassa, amaldiçoada; v24): Quando jogado: cancela o Caos desta rodada. Custo: o próximo Caos sai entre os Pesados.
- **Ganância** (Escassa, amaldiçoada; v24): Quando jogado: se você vencer a rodada, o rival perde 1 carta a mais da mão. Custo: se perder, você perde 1 carta a mais.
- **Frágil** (Básica, amaldiçoada; v24): Quando você perde a rodada com ele jogado: o rival também perde 1 carta aleatória da mão. Custo: Frágil sai da run.
- **Egoísta** (Rara): Quando jogado: vale o dobro. Custo: os outros goblins jogados junto valem 0.
- **Barulhento** (Escassa; v24): Quando jogado: o rival se atrapalha e joga goblins sorteados da mão (o mesmo tanto que ia jogar).

**Lendária** (5):

- **Gigante Adormecido** (Lendária, 2 slots, única): Cresce +1 a cada rodada em que é jogado, sem limite. Ocupa 2 slots. Só uma por run.
- **Colosso** (Lendária, 2 slots): Quando jogado: vale 20. Ocupa 2 slots.
- **Coroa do Rei** (Lendária, 2 slots, única): Quando jogado: +5 e margem ±1. Ocupa 2 slots. Só uma por run.
- **Fênix** (Lendária, única): Quando vai para o cemitério: volta para a mão (uma vez por partida). Só uma por run.
- **Toque de Midas** (Lendária, única): Quando você vence a rodada com ele: +5 cobres; cravando, ganha também 1 item. Só uma por run.

## Itens

Esta tabela traz os itens até a versão 16; os da [versão 23](#itens-novos-da-v23) estão na seção dela e os da versão 17 (equipáveis, cargas, amaldiçoados e lendários) estão em [Mudanças da versão 17](#mudanças-da-versão-17-itens-arsenal-como-coleção-equipáveis-cargas-malditos-e-lendários). Bolsa: 5 vagas (6 / 8 / 10 com "Bolsa maior"). Equipáveis: 1 vaga (até 4 com "Cinto de Ferramentas"). Itens com níveis aparecem como **II** e **III**: Nv2 é raro antes da partida 10; entre 10 e 19 metade sai Nv2 e 15% Nv3; depois da 20 quase todos são Nv2 ou Nv3. Cada nível acima do 1 custa +50% na loja. ☾ = monstro dormindo, ☀ = monstro acordado, ⚠ = reação (age sozinho), P = antes da partida.

| Item              | Família        | Quando | Nv1                                                                                      | Nv2                   | Nv3                                          | Preço | Tipo                          |
| ----------------- | -------------- | ------ | ---------------------------------------------------------------------------------------- | --------------------- | -------------------------------------------- | ----- | ----------------------------- |
| Porrete           | Soma           | ☀      | +2 na sua soma.                                                                          | +3 na sua soma.       | +4 na sua soma.                              | 3     | Comum                         |
| Pé de Cabra       | Soma           | ☀      | −2 na sua soma.                                                                          | −3 na sua soma.       | −4 na sua soma.                              | 3     | Comum                         |
| Ajuste Fino       | Soma           | ☀      | De −3 a +3 na sua soma.                                                                  | De −4 a +4.           | De −5 a +5.                                  | 5     | Comum                         |
| Chapéu Pontudo    | Característica | ☀      | Jogou goblin de Chapéu: até +2.                                                          | Até +3.               | Até +4.                                      | 3     | Comum                         |
| Monóculo Torto    | Regra          | ☀      | Nesta rodada vence quem ficar mais longe do monstro (ninguém crava). (v24)               | —                     | —                                            | 6     | Comum                         |
| Dedo-Duro         | Regra          | ☀      | O rival troca o maior goblin que jogou por um sorteado da mão dele. (v24)                | —                     | —                                            | 7     | Comum                         |
| Algema            | Rival          | ☾      | O rival não pode jogar o maior goblin da mão dele nesta rodada. (v24)                    | —                     | —                                            | 4     | Comum                         |
| Poção Maluca      | Característica | ☀      | −1 por goblin Maluco jogado.                                                             | −2 por goblin.        | ±2 por goblin.                               | 3     | Comum                         |
| Olho na Fresta    | Informação     | ☾      | O rival escolhe a jogada agora, e você vê os números dela antes de escolher a sua. (v24) | —                     | —                                            | 5     | Comum                         |
| Grito de Guerra   | Monstro        | ☀      | O monstro vale +2 ou −2.                                                                 | ±3.                   | ±4.                                          | 3     | Comum, some no fim da partida |
| Isca de Monstro   | Monstro        | ☀      | Troca o monstro acordado pelo próximo do monte.                                          | —                     | —                                            | 5     | Comum                         |
| Escudo de Panela  | Proteção       | ☀      | Nesta rodada ninguém rouba nem elimina cartas suas.                                      | —                     | —                                            | 4     | Comum, some no fim da partida |
| Amuleto           | Proteção       | ☀      | Se perder nesta rodada, as cartas jogadas voltam para a mão.                             | —                     | —                                            | 4     | Comum, some no fim da partida |
| Fuga Fedorenta    | Proteção       | ☀      | Se perder, 1 goblin Fedorento jogado volta para a mão.                                   | Voltam 2.             | Voltam todos os Fedorentos jogados.          | 3     | Comum                         |
| Armadilha         | Proteção       | ⚠      | Reação: quando o rival rouba ou elimina cartas suas, ele perde 1 carta.                  | Ele perde 2.          | Ele perde 2 e você recupera 1 carta perdida. | 6     | Comum                         |
| Sino de Alarme    | Informação     | ⚠      | Reação: quando o rival espiar o monstro, você vê também.                                 | —                     | —                                            | 4     | Comum                         |
| Selo Real         | Caos           | ☾      | Cancela o Caos desta rodada.                                                             | —                     | —                                            | 5     | Comum                         |
| Rasteira          | Proteção       | ⚠      | Reação: derruba o próximo item que o rival tentar usar.                                  | —                     | —                                            | 6     | Raro                          |
| Bandeira          | Monstro        | ☾      | Escolha uma cor: o monstro também é dela para você nesta rodada.                         | —                     | —                                            | 3     | Comum                         |
| Disfarce          | Característica | ☾      | Seus goblins desta rodada ganham a característica escolhida.                             | —                     | —                                            | 4     | Comum                         |
| Pá de Coveiro     | Cartas         | ☾      | Pega 1 carta à sua escolha do seu cemitério.                                             | —                     | —                                            | 4     | Comum                         |
| Ladrão de Túmulos | Cartas         | ☾      | Puxa 1 carta aleatória do cemitério do rival.                                            | Puxa 2.               | Puxa 3.                                      | 5     | Comum                         |
| Mão Leve          | Rival          | ☾      | Rouba 1 item aleatório do rival.                                                         | —                     | —                                            | 4     | Comum                         |
| Saco de Moedas    | Run            | P      | Antes da partida: +5 moedas da run.                                                      | +8 moedas.            | +12 moedas.                                  | 2     | Comum                         |
| Luneta            | Informação     | ☾      | Espiar: mostra o valor e a passiva do monstro. Só na loja do caminho, até 3 por run.     | —                     | —                                            | 9     | Raro                          |
| Bola de Cristal   | Informação     | ☾      | Escolhe o Caos da próxima rodada.                                                        | —                     | —                                            | 7     | Raro                          |
| Tambor de Guerra  | Cartas         | ☾      | Pode jogar até 4 goblins nesta rodada.                                                   | Até 5 goblins.        | Até 5, e 50% de chance de não sumir.         | 7     | Raro                          |
| Saco Furado       | Cartas         | ☾      | +2 descartes nesta partida.                                                              | +3 descartes.         | +4 descartes.                                | 7     | Raro                          |
| Pancada           | Rival          | ☾      | Nesta rodada o rival joga só 1 goblin.                                                   | —                     | —                                            | 8     | Raro                          |
| Mordaça           | Rival          | ☾      | Tira o poder do rival até o fim da partida.                                              | —                     | —                                            | 8     | Raro                          |
| Reforços          | Run            | P      | Use antes da partida: ela começa com 15 cartas na mão em vez de 10.                      | Começa com 17 cartas. | Começa com 20 cartas.                        | 8     | Raro                          |

## Caos

100 Caos comuns em 4 famílias (v19; 49 entraram na v23): **Dinâmica** (muda o jeito de jogar, cerca de 40%), **Monstro**, **Disputa** e **Espólio** (cerca de 20% cada; os antigos de Goblins viraram Dinâmica). A partir da 2ª rodada de cada partida sai 1 Caos por rodada: partidas 1–3 só os gentis (Lua Cheia, Tesouro, Mercado, Festa, Horda, Trégua); 4–5 só leves; 6–14 até médios; 15+ todos. Feiticeiras, Conselho, Mago do Caos e a região da partida 36 puxam sempre um pesado.

- **Escolher entre 2 (v19):** da partida 4 em diante, em 1 de cada 4 rodadas saem 2 Caos para a próxima. Se o rival tem mais cartas na mão que você, ele escolhe (fica com o mais pesado); senão, você escolhe numa janela.
- **Dois Caos ao mesmo tempo (v19):** rivais com a habilidade Dois Caos (Xamãs, Conselho das Bruxas, Visagens, Mago do Caos e a Cuca) e todos os rivais da partida 46 em diante. O segundo Caos sai só dos que são efeitos novos (marcados como "novo") e nunca é pesado.
- **Caos de chefe complexo (v19):** cada complexo tem 10 Caos só dele; metade dos Caos das partidas contra ele sai dessa lista.
- **Previsão:** só com o Almanaque do Tempo (consumível) e a Fita da Sorte (escolhe entre 2).

**Dinâmica** (40):

- **Mundo de Cabeça para Baixo** (médio): Os goblins valem 21 − o número impresso.
- **Festa do Território** (leve): Goblins da cor sorteada valem +3 nesta rodada.
- **Tropa Unida** (médio): Cada goblin vale +2 se outro da mesma cor for jogado junto.
- **Duelo Solitário** (médio): Cada lado joga só 1 goblin.
- **Horda** (leve): Cada lado pode jogar até 4 goblins.
- **Troca-Troca** (médio, novo): No começo da rodada, cada lado passa 2 cartas aleatórias da mão para o outro.
- **Dupla Obrigatória** (leve, novo): Cada lado joga exatamente 2 goblins.
- **Mão Leve** (leve, novo): Você tem 2 descartes a mais nesta rodada.
- **Monte Generoso** (leve, novo): No começo da rodada, você compra 2 cartas do monte; o rival compra 2 do monte dele ou recupera 2 do cemitério.
- **Mão do Destino** (médio, novo): Na revelação, 1 goblin aleatório da mão de cada lado entra na jogada.
- **Números Repetidos** (médio, novo): Goblins com o mesmo número dos dois lados se anulam: valem 0.
- **Pedágio** (médio, novo): Cada goblin jogado além do primeiro custa 1 cobre (sem cobre, você joga só 1).
- **Bandeira Única** (médio, novo): Na jogada de cada lado, goblins que não são da cor mais jogada valem metade.
- **Pressa** (médio, novo): Depois da revelação ninguém usa itens.
- **Silêncio no Covil** (pesado, novo): Ninguém usa itens nesta rodada.
- **Pés no Chão** (leve, novo): Goblins acima de 15 valem 15.
- **Gigantes da Mesa** (leve, novo): Goblins abaixo de 6 valem 6.
- **Cor Proibida** (médio, novo): Uma cor sorteada vale 0 nesta rodada, para os dois lados.
- **Último Goblin** (leve, novo): O menor goblin de cada jogada vale o dobro.
- **Roleta** (médio, novo): Na revelação, cada lado ganha de +1 a +6 na soma (sorteio).
- **Dia dos Pares** (leve, novo, v23): Goblins de número par valem +2.
- **Noite dos Ímpares** (leve, novo, v23): Goblins de número ímpar valem +2.
- **Trio Obrigatório** (médio, novo, v23): Cada lado joga exatamente 3 goblins (se tiver).
- **Primeira Fila** (leve, novo, v23): O primeiro goblin de cada jogada vale +3.
- **Goblin Chefe** (leve, novo, v23): O maior goblin de cada jogada vale o dobro.
- **Gigante Cansado** (leve, novo, v23): O maior goblin de cada jogada vale metade.
- **Vizinhos de Porta** (médio, novo, v23): Goblins de números seguidos (como 7 e 8) jogados juntos valem +3 cada.
- **Arco-Íris** (médio, novo, v23): Jogada de 2 goblins ou mais, todos de cores diferentes, ganha +4.
- **Colheita** (leve, novo, v23): Quem vencer a rodada compra 2 cartas do monte.
- **Goblins Cansados** (médio, novo, v23): Cada goblin vale 1 a menos por rodada já jogada nesta partida (mínimo 1).
- **Força do Bando** (leve, novo, v23): Cada lado ganha +1 na soma por goblin jogado.
- **Chão de Pedra** (médio, novo, v23): Cada goblin jogado além do primeiro tira 2 da soma.
- **Dois é Bom** (leve, novo, v23): Quem jogar exatamente 2 goblins ganha +2 na soma.
- **Final da Sorte** (leve, novo, v23): Sorteia um algarismo: goblins com número terminado nele valem +4.
- **Oferenda** (médio, novo, v23): No começo da rodada, cada lado perde 1 carta aleatória da mão (se tiver mais de 2).
- **Presente de Grego** (médio, novo, v23): No começo da rodada, cada lado passa o maior goblin da mão para o outro.
- **Imitação** (médio, novo, v23): Cada lado soma também o menor goblin que o outro jogou.
- **Terremoto** (pesado, novo, v23): Na revelação, 1 goblin aleatório de cada jogada (de 2 ou mais) volta para a mão.
- **Contrapeso** (médio, novo, v23): Quem começou a rodada com menos cartas na mão ganha +1 na soma por carta de diferença (até +5).
- **Mãos Atadas** (leve, novo, v23): Ninguém descarta nesta rodada.

**Monstro** (20):

- **Monstro Sonolento** (leve): O monstro vale −6 (mínimo 1).
- **Monstro Enfurecido** (leve): O monstro vale +10.
- **Lua Cheia** (leve): A lua ilumina o covil: você vê o valor do monstro antes de jogar.
- **Monstro Inquieto** (médio): Na revelação, o monstro muda +5 ou −5 (sorteio).
- **Monstro Faminto** (médio): O monstro vale +1 para cada goblin jogado na mesa, dos dois lados.
- **Névoa do Pântano** (médio): Ninguém pode espiar o monstro nesta rodada.
- **Dois Monstros** (médio, novo): Sai um segundo monstro: o alvo é a média dos dois.
- **Monstro Âncora** (leve, novo): O alvo é sempre 25.
- **Monstro Espelhado** (médio, novo): O alvo vira 50 menos o monstro.
- **Monstro Crescente** (médio, novo): O monstro vale +2 para cada rodada da partida.
- **Monstro Redondo** (leve, novo): O alvo vai para a dezena mais próxima.
- **Monstro Carniceiro** (médio, novo, v23): O monstro vale +1 por carta nos dois cemitérios (até +10).
- **Monstro Minguante** (médio, novo, v23): O monstro vale −2 por rodada da partida (mínimo 10).
- **Monstro Inchado** (médio, novo, v23): O monstro vale metade a mais (arredondado).
- **Monstro Murcho** (leve, novo, v23): O monstro vale metade, mais 10.
- **Meia-Luz** (leve, novo, v23): Antes de jogar, você sabe a dezena do monstro.
- **Monstro Morno** (leve, novo, v23): O monstro chega 5 mais perto de 25 (sem passar de 25).
- **Monstro Extremo** (médio, novo, v23): O monstro fica 5 mais longe de 25 (25 vira 30).
- **Monstro Trocado** (médio, novo, v23): Na revelação, o monstro troca pelo próximo do monte.
- **Monstro Nervoso** (leve, novo, v23): Na revelação, o monstro muda de −2 a +2 (sorteio).

**Disputa** (20):

- **Queda de Braço** (leve): Vence a maior soma. Ninguém crava.
- **Esconde-Esconde** (leve): Vence a menor soma. Jogue pelo menos 2 goblins. Ninguém crava.
- **Fuga do Covil** (pesado): Vence quem ficar mais longe do monstro. Ninguém crava.
- **Areia Movediça** (pesado): Somas de 20 a 30 afundam e perdem.
- **Lama Grudenta** (pesado): Somas de 20 a 30 contam 3 mais longe do monstro.
- **Duelo de Espelhos** (pesado): Somas iguais: ninguém vence.
- **Caça ao Líder** (pesado): Quem começou a rodada com mais cartas não tem margem e perde os empates.
- **Estouro** (pesado, novo): Soma acima de 30 estoura e perde (os dois estouram: empate).
- **Ímpar Manda** (médio, novo): Somas pares contam 2 mais longe do monstro.
- **Pouco é Muito** (médio, novo): Quem jogar menos goblins tem margem ±2 e vence os empates.
- **Tiro Curto** (médio, novo, v23): Ninguém tem margem nesta rodada.
- **Mira Larga** (leve, novo, v23): Os dois lados têm margem de pelo menos ±1.
- **Empate de Honra** (leve, novo, v23): Empate vai para quem jogou mais goblins.
- **Mira no Alto** (leve, novo, v23): Empate vai para a maior soma.
- **Preço Certo** (pesado, novo, v23): Quem passar do monstro perde para quem não passou.
- **Quem Tem Mais** (médio, novo, v23): Quem jogar mais goblins tem margem ±2.
- **Bandeira Hasteada** (médio, novo, v23): Sorteia uma cor: quem jogar goblin dela tem margem ±2.
- **Virada** (médio, novo, v23): Quem começou a rodada com menos cartas na mão tem margem ±2.
- **Mão Trêmula** (médio, novo, v23): Quem jogar 3 goblins ou mais conta 1 mais longe do monstro.
- **Sorte de Principiante** (leve, novo, v23): Quem jogar 1 goblin só tem margem ±2.

**Espólio** (20):

- **Banquete dos Vencedores** (médio): As cartas que o perdedor jogou vão para a mão do vencedor.
- **Mercado Ambulante** (leve): No fim da rodada, os dois ganham 1 item.
- **Tesouro no Covil** (leve): Se você vencer a rodada, ganha 3 cobres.
- **Cobrador de Impostos** (médio): Quem perde a rodada paga 2 cobres (se você vencer, recebe 2).
- **Noite de Saque** (médio): Vencer por aproximação rouba 1 carta em vez de eliminar.
- **Trégua** (leve): Ninguém rouba nem elimina cartas da mão; só as cartas jogadas pelo perdedor vão para o cemitério.
- **Peste Goblin** (pesado): Quem perder a rodada perde 1 carta a mais da mão.
- **Aposta Dobrada** (pesado, novo): Quem vencer a rodada elimina ou rouba o dobro.
- **Cemitério Agitado** (leve, novo): Quem perder a rodada recupera 1 carta do próprio cemitério.
- **Gorjeta do Covil** (médio, novo): Cravar dá 5 cobres; vencer por aproximação dá 1.
- **Bolsa Furada** (médio, novo, v23): Quem perder a rodada perde 1 item aleatório.
- **Achado no Chão** (leve, novo, v23): Se você cravar, ganha 1 item (se tiver vaga na Bolsa).
- **Paga por Cabeça** (médio, novo, v23): Se você vencer a rodada, ganha 1 cobre por goblin que jogou.
- **Resgate** (médio, novo, v23): Quem vencer a rodada recupera 1 carta do próprio cemitério.
- **Pilhagem** (pesado, novo, v23): Vencer por aproximação também rouba 1 carta aleatória da mão do perdedor.
- **Misericórdia** (leve, novo, v23): Vencer por aproximação não elimina cartas.
- **Sem Piedade** (médio, novo, v23): Vencer por aproximação elimina 1 carta a mais.
- **Volta por Cima** (leve, novo, v23): Quem perder a rodada compra 1 carta do monte.
- **Caridade** (médio, novo, v23): Quem vencer a rodada dá 1 carta aleatória da mão para o perdedor.
- **Gatuno** (médio, novo, v23): No fim da rodada, quem tiver mais cartas na mão perde 1.

**Caos próprios dos chefes complexos** (10 cada):

- **O Cobrador:** Juros (No começo da rodada, você paga 1 cobre; sem cobre, perde 1 carta da mão); Penhora (No começo da rodada, você perde 1 item aleatório da Bolsa); Multa (Quando você perde a rodada, perde 1 carta a mais); Cobrança (Os empates são do chefe); Fiador (No começo da rodada, o chefe recupera 1 carta(s) do cemitério); Duplicata (Ao cravar, o chefe rouba 1 carta a mais); Carnê (Você joga no máximo 2 goblins); Leilão (Seus goblins Amarelos valem 0); Calote (Você não crava: acertar o alvo vale como aproximação); Protesto (Você não usa itens nesta rodada).
- **A Hidra:** Cabeça de Fogo (Goblins Vermelhos do chefe valem +2); Cabeça de Gelo (Seus goblins acima de 12 valem 12); Cabeça de Veneno (Ao vencer por aproximação, o chefe elimina 1 carta a mais); Regeneração (No começo da rodada, o chefe recupera 2 carta(s) do cemitério); Sete Bocas (O chefe pode jogar até 4 goblins); Sangue Ácido (No começo da rodada, 1 carta aleatória da sua mão vai para o cemitério); Escamas (O chefe tem margem ±1); Bote (O chefe espia o monstro); Pântano Fundo (O monstro vale +5); Hálito (Seus goblins abaixo de 5 valem 0).
- **Mago do Caos:** Ilusão (Na revelação, o monstro muda de −4 a +4 (sorteio)); Espelho Mágico (Seus goblins valem 21 menos o número impresso); Feitiço Errante (Na revelação, a sua soma muda de −3 a +3 (sorteio)); Portal (No começo da rodada, 2 carta(s) aleatória(s) trocam entre as mãos); Contrafeitiço (Você não usa itens nesta rodada); Alquimia (Seus goblins Verdes valem 0); Runa Fixa (O alvo é sempre 30); Paradoxo (Suas somas pares contam 2 mais longe do monstro); Encanto (Você joga pelo menos 3 goblins); Tempestade Arcana (No começo da rodada, 1 carta aleatória da sua mão vai para o cemitério).
- **Rei Lich:** Exército Morto (No começo da rodada, o chefe recupera 2 carta(s) do cemitério); Toque Gélido (Seus goblins acima de 14 valem 14); Coroa Fria (O chefe tem margem ±2); Cripta (Quando você perde a rodada, perde 1 carta a mais); Ceifa (Ao vencer por aproximação, o chefe elimina 1 carta a mais); Terra Morta (Seus goblins Verdes valem 0); Alma Presa (No começo da rodada, você perde 1 item aleatório da Bolsa); Sussurro (O chefe espia o monstro); Noite Eterna (Você não crava: acertar o alvo vale como aproximação); Filactério (Quando o chefe vence a rodada, recupera 1 carta do cemitério).
- **Boitatá:** Queimada (No começo da rodada, 1 carta aleatória da sua mão vai para o cemitério); Brasa Viva (Goblins Vermelhos do chefe valem +3); Fumaça (Na revelação, o monstro muda de −3 a +3 (sorteio)); Labareda (Ao vencer por aproximação, o chefe elimina 1 carta a mais); Olhar de Fogo (O chefe espia o monstro); Mato Seco (Seus goblins Verdes valem 0); Fogo-Fátuo (Na revelação, a sua soma muda de −2 a +2 (sorteio)); Cinza (Seus goblins abaixo de 4 valem 0); Rastro Quente (O monstro vale +4); Coivara (Quando você perde a rodada, perde 1 carta a mais).
- **A Cuca:** Sono (Você não usa itens nesta rodada); Caldo Grosso (No começo da rodada, 1 carta aleatória da sua mão vai para o cemitério); Pesadelo (Na revelação, a sua soma muda de −3 a +3 (sorteio)); Feitiço da Gruta (Na revelação, o monstro muda de −3 a +3 (sorteio)); Cabeça de Jacaré (Ao cravar, o chefe rouba 1 carta a mais); Poção Verde (Seus goblins Verdes valem 0); Virou Sapo (Seus goblins acima de 10 valem 10); Vassoura (No começo da rodada, 1 carta(s) aleatória(s) trocam entre as mãos); Gaiola (Você joga no máximo 2 goblins); Canção de Ninar (Você não descarta nesta rodada).
- **Lobisomem:** Uivo (Você joga pelo menos 2 goblins); Garras (Ao vencer por aproximação, o chefe elimina 1 carta a mais); Faro de Lobo (O chefe espia o monstro); Mordida (Quando você perde a rodada, perde 1 carta a mais); Lua Nova (O monstro vale +6); Matilha (O chefe pode jogar até 4 goblins); Pelagem Grossa (O chefe tem margem ±1); Encruzilhada (No começo da rodada, 1 carta(s) aleatória(s) trocam entre as mãos); Fome (Quando o chefe vence a rodada, recupera 1 carta do cemitério); Sétimo Filho (Goblins Azuis do chefe valem +2).
- **Matinta Perera:** Fumo (No começo da rodada, você paga 1 cobre; sem cobre, perde 1 carta da mão); Agouro (No começo da rodada, você perde 1 item aleatório da Bolsa); Assovio Agudo (Você não usa itens nesta rodada); Coruja (O chefe espia o monstro); Visita (No começo da rodada, 2 carta(s) aleatória(s) trocam entre as mãos); Promessa (Os empates são do chefe); Mau-Olhado (Na revelação, a sua soma muda de −2 a +2 (sorteio)); Sombra (Seus goblins Azuis valem 0); Noite Fechada (Você não crava: acertar o alvo vale como aproximação); Quebranto (Seus goblins abaixo de 5 valem 0).
- **Cabeça de Cuia:** Correnteza (No começo da rodada, 1 carta(s) aleatória(s) trocam entre as mãos); Cheia (Você não crava: acertar o alvo vale como aproximação); Rede de Pesca (Você joga no máximo 2 goblins); Remanso (O alvo é sempre 20); Piracema (No começo da rodada, o chefe recupera 1 carta(s) do cemitério); Afogado (Quando você perde a rodada, perde 1 carta a mais); Barranco (Seus goblins acima de 13 valem 13); Cuia Cheia (Goblins Azuis do chefe valem +2); Lodo (Suas somas pares contam 2 mais longe do monstro); Lua do Rio (O chefe tem margem ±1).
- **Comadre Fulozinha:** Cipó (Você joga no máximo 2 goblins); Mel (No começo da rodada, você paga 1 cobre; sem cobre, perde 1 carta da mão); Assovio da Mata (Você não usa itens nesta rodada); Mata Fechada (Seus goblins abaixo de 4 valem 0); Flor do Mato (Goblins Verdes do chefe valem +2); Peia (Você não descarta nesta rodada); Rastro Perdido (Na revelação, o monstro muda de −3 a +3 (sorteio)); Sopro (No começo da rodada, 1 carta aleatória da sua mão vai para o cemitério); Guardiã (No começo da rodada, o chefe recupera 1 carta(s) do cemitério); Caçador Perdido (Os empates são do chefe).

## Monstros

Os 31 do original (10 a 40), com o rodízio de cores e o segundo território. Passivas: 11 Chapéu, 16 Cicatriz, 22 Monóculo, 27 Fedorento, 33 Maluco, 37 Pereba.

## Loja do início

Não vende Magias. Vende reis novos (60 ouro cada), as três árvores (a do rei atual, a do território dele e a Árvore do Reino; ver [Árvores de habilidade](#árvores-de-habilidade)), combos e, desde a v25, os pacotes da Feira.

## Mochila, fusão e sacrifício

- Total de goblins = baralho (até 20) + Mochila (20 vagas + melhoria). Para tirar uma carta do baralho, precisa haver vaga na Mochila.
- **Fundir:** 2 ou mais goblins da mesma raridade viram um, com a média arredondada para cima. 5 de uma vez sobem uma raridade (5 Lendárias dão uma Lendária com 1 característica a mais). Você escolhe o território. Se alguma carta fundida estava no baralho, a nova entra no baralho.
- **Sacrificar:** vira ouro (2 / 5 / 10 / 20 / 40 por raridade). É preciso ficar com pelo menos 10 goblins.

## Moedas

- **Moeda da run:** partidas, apostas, eventos, Mercenário; gasta na loja do caminho e nos dados.
- **Ouro:** fim da run (cobres que sobraram ÷ 4, até 3 por vitória e até 100, + 6 por vitória + 20 por chefe) e sacrifícios.

## Improvisos e diferenças das regras

- Conversão de moeda da run em ouro é provisória.
- Reis têm só a habilidade base. Mercadora virou "+2 moedas e 20% de desconto". Atordoar = "joga no máximo 2 goblins e não usa itens".
- Cicatriz de Guerra Nv3 dá 3 usos (no documento: volta e ganha +2). Brotos Nv3 também elimina 1 carta do rival (no documento: pega 2 de uma vez). Esporos devolve a carta para a mão já selecionada.
- Valores variáveis (Gêmeo, Espelho, Ajustável, Coringa) são escolhidos sozinhos.
- Magia ganha na run pode ser só guardada na Galeria, sem equipar.
- Os goblins iniciais não garantem cada cor; as cores são sorteadas.
- A tabela de raridade das Magias nos pacotes é a mesma dos goblins.
- Aposta segue a fórmula das regras (+1 por condição), mesmo com a questão em aberto sobre o equilíbrio.

## O que ainda não está no protótipo

- Maestria e habilidades que aumentam o limite do baralho.
- Melhorias do rei dentro da run.
- Rivais intermediários e partidas contra 2 rivais.
- Missões e conquistas para liberar reis.
- Magias Duas Cores e Traço Extra.
- Itens dos 29 do original que não entraram (NÃO!, Armadilha, Disfarce, Isca, itens de característica...).
- Salvar a run em andamento.
