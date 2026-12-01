# Falência Roguelike — O que tem no protótipo (`index.html`)

Este arquivo descreve tudo o que o protótipo jogável implementa: telas, regras, números, listas de cartas e o que foi improvisado. Ele reflete o código do `index.html`; quando o código mudar, este arquivo também deve mudar.

Jogar: https://garodtt.github.io/Falencia-2/ · Regras em rascunho: [REGRAS.md](REGRAS.md)

Sumário: [Técnico](#técnico) · [Telas](#telas) · [Fluxo da run](#fluxo-da-run) · [Partida](#partida) · [Cálculo do resultado](#cálculo-do-resultado) · [Reis](#reis) · [Rivais](#rivais) · [Apostas](#apostas) · [Trilha](#trilha) · [Cartas](#cartas) · [Itens](#itens) · [Caos](#caos) · [Monstros](#monstros) · [Loja do início](#loja-do-início) · [Moedas](#moedas) · [Improvisos e diferenças](#improvisos-e-diferenças-das-regras) · [Fora do protótipo](#o-que-ainda-não-está-no-protótipo)

---

## Técnico

- Um arquivo só (`index.html`), HTML + CSS + JavaScript puro, sem build e sem dependências (só as fontes Pirata One e Alegreya Sans do Google Fonts).
- O progresso (ouro, reis, coleção, modificadores, melhorias, baralho, recorde) fica no `localStorage` do navegador, na chave `falencia-roguelike-v1`. Cada navegador e cada endereço guardam o seu.
- A run em andamento **não** é salva: recarregar a página no meio de uma run perde a run.
- Tema claro e escuro automáticos; layout empilha em telas até 760px.
- Botão "Apagar progresso" na tela inicial zera tudo.

## Telas

| Tela | O que faz |
| --- | --- |
| Início (primeira vez) | Escolher 1 dos 4 reis; ganha os 20 goblins Básicos da cor dele |
| Início | Rei atual, tamanho do baralho, recorde, botões Começar run, Loja do início, Coleção e baralho |
| Loja do início | Reis, pacotes, modificadores e melhorias gerais, pagos com ouro |
| Coleção e baralho | Todas as cartas da coleção; pôr e tirar do baralho; montar automático; detalhes da carta, cópias, slots e modificadores |
| Aposta | Rival da próxima partida, recompensa, aposta e condições |
| Mesa | A partida: rival, monstro, Caos atual e próximo, jogadas, conta ao vivo, mão, mochila |
| Vitória | Recompensas, goblins roubados que ficam; pacote quando é chefe |
| Trilha | Escolher entre 2 caminhos (ou o caminho do chefe) |
| Loja do caminho | Itens, goblins e remoção de cartas com moedas da run |
| Evento / Acampamento | Evento aleatório, ou escolher 1 item ou 3 moedas |
| Falência | Fim da run e ouro ganho |
| Regras | Janela com o resumo de como jogar |

## Fluxo da run

1. **Começar run:** precisa de pelo menos 10 cartas no baralho. A run começa com 0 moedas e 1 Porrete na mochila.
2. **Aposta** antes de cada partida.
3. **Partida** contra o rival sorteado.
4. **Vitória:** recompensa, aposta, goblins roubados entram no baralho da run; se era chefe, pacote.
5. **Trilha** até a próxima partida. A cada 5 partidas o único caminho é o do chefe.
6. Repete até perder uma partida (ou desistir).
7. **Falência:** a moeda da run vira ouro (ver [Moedas](#moedas)).

## Partida

### Começo da partida

- O baralho da run é embaralhado: **10 cartas na mão** (+1 por nível de "Mão maior") e o resto no monte.
- **Descartes:** 2 por partida, +1 por "Descarte extra", +1 se o baralho tiver 14 ou mais goblins da mesma cor.
- Cada descarte troca **1 ou 2 cartas** selecionadas por cartas do monte. As descartadas vão para o cemitério. Precisa de cartas suficientes no monte.
- A primeira rodada não tem Caos.

### Rodada

1. **Início:** o Caos sorteado no fim da rodada anterior passa a valer. Um monstro é puxado virado para baixo. Habilidades de início acontecem (Brotar, Coveiro, Atordoar, espiada do Cobrador).
2. **☾ Monstro Dormindo:** você seleciona cartas na mão. Com a seleção pode **Descartar** ou **Jogar**. Itens ☾ podem ser usados aqui.
   - Joga de 1 a 3 goblins (até 4 com Tambor de Guerra; pelo menos 2 na Corrida dos Pequenos).
3. **O rival escolhe** em segredo (ver IA em [Rivais](#rivais)).
4. **☀ Monstro Acordado:** monstro e jogadas são revelados. Mutante e Feitiço da Bruxa aplicam o ajuste. O rival pode usar 1 item. Você pode usar itens ☀ vendo **a conta ao vivo** (sua soma, distância e margem; as do rival também).
5. **Resolver:** calcula o vencedor e aplica o resultado.
6. **Fim:** o próximo Caos é sorteado e mostrado. Se alguém ficou sem cartas, a partida acaba.

### Resultado da rodada

| Situação | O que acontece |
| --- | --- |
| Você crava (distância 0 e vence) | Rouba 2 cartas aleatórias da mão do rival (para a sua mão) |
| Você chega mais perto | Elimina 1 carta aleatória do rival (vai para o cemitério dele) |
| Rival crava | Rouba 2 cartas suas |
| Rival chega mais perto | Elimina 1 carta sua (2 contra os Bandoleiros) |
| Empate | Ninguém perde cartas; as jogadas voltam para as mãos |
| Ninguém vence (Zona/Somas Iguais para os dois) | Ninguém perde cartas |

- **Vencedor:** as cartas jogadas voltam para a mão e ele ganha 1 item (se couber na mochila).
- **Perdedor:** as cartas jogadas vão para o cemitério, exceto as Teimosas, as com modificador Amuleto ou todas se usou o item Amuleto.
- **Pressa não Compensa:** se você perdeu jogando 3 ou mais goblins, ganha 1 item.
- **Proteção:** goblins Imortais ou com modificador Escudo não podem ser roubados nem eliminados. O item Escudo de Panela protege a mão inteira na rodada.
- **Mochila:** 3 itens (+1 por nível de "Mochila maior"). O rival também tem até 3.

### Fim da partida

- **Você venceu** (o rival ficou sem cartas): todas as suas cartas voltam. Goblins do rival que estão com você (mão, monte ou cemitério) entram no baralho da run até o limite. Itens marcados como temporários (Escudo, Amuleto, Grito) somem da mochila.
- **Você perdeu** (sua mão esvaziou): a run acaba.

## Cálculo do resultado

- **Valor do goblin:** o número impresso (21 − número no Mínimo Máximo), +2 com modificador Porrete, −2 com Pé de Cabra.
- **Passiva do monstro:** goblins com a característica da passiva valem 0.
- **Efeitos de valor:** Gêmeo, Ajustável e Coringa escolhem sozinhos o valor que deixa você mais perto. Solitário dobra se jogado sozinho; Bando ganha +1 por outro goblin da mesma cor. Anular zera os dois goblins de mesmo número.
- **Soma:** valores dos goblins + itens de soma (Porrete, Pé de Cabra, Ajuste Fino).
- **Alvo:** valor do monstro, +10 Gigante, −6 Anão (mínimo 1), ±5 Mutante, ±3 Feitiço da Bruxa, ±2 Grito de Guerra.
- **Margem** (a maior que valer, não somam):
  - ±1 se algum goblin jogado é de uma cor do monstro (Arco-íris conta como todas);
  - ±1 pela Bandeira, se a cor escolhida for do monstro;
  - Lente de Vidro: ±1 sempre, ±2 com monstro Azul;
  - Mira ±2, Mira Perfeita ±4, carta Nv4 ±1;
  - combo: 8+ goblins da cor do monstro no baralho dão ±1; 20 dão ±2;
  - Javali Coroado: ±1 sempre.
- **Distância:** |soma − alvo| − margem, mínimo 0. Ímã: +5 se a soma for de 20 a 30. Praga: a distância do rival dobra.
- **Vencedor:** menor distância. Corrida dos Grandes/Pequenos: maior/menor soma. Mundo Invertido: maior distância sem margem. Zona Proibida: soma 20–30 perde. Somas iguais (com o Caos): ninguém vence. Caça ao Líder: quem começou a rodada com mais cartas só vence cravando.

## Reis

| Rei | Cor | Característica herdada | Habilidade no protótipo |
| --- | --- | --- | --- |
| Rei Quebra-Crânio | Vermelho | Cicatriz (goblins 1–5) | **Atordoar:** nas rodadas 3, 6, 9… o rival joga no máximo 2 goblins e não usa itens |
| Rainha Musgo-Podre | Verde | Maluco (11–15) | **Brotar:** no início da rodada, se você tem menos cartas que o rival, 1 carta aleatória do seu cemitério volta |
| Rei Olho-de-Vidro | Azul | Monóculo (6–10) | **Lente de Vidro:** margem ±1 sempre; ±2 com monstro Azul |
| Rainha Dente-de-Ouro | Amarelo | Pereba (16–20) | **Mercadora:** +2 moedas por partida vencida e 20% de desconto na loja do caminho |

O primeiro rei é grátis; os outros custam 60 ouro e trazem os 20 goblins Básicos da cor deles.

## Rivais

| Rival | Goblins | Poder |
| --- | --- | --- |
| Ratos do Esgoto | 1 a 10 | Ao cravar, roubam também 1 item seu |
| Ogros da Ponte | 11 a 20 | Só goblins altos |
| Bruxa do Pântano | 1 a 20 | O monstro muda ±3 na revelação |
| Coveiro Torto | 1 a 20 | Quando tem menos cartas, recupera 1 do cemitério |
| Bandoleiros | 4 a 17 | Ao vencer por aproximação, eliminam 2 cartas |
| Goblins Comuns | 1 a 20 | Sem poderes |
| **Javali Coroado** (chefe, partidas 5, 15, 25…) | 3 a 20 | Margem ±1 sempre; +2 cartas na mão |
| **O Cobrador** (chefe complexo, partidas 10, 20, 30…) | 1 a 20 | Toda rodada que você não vence, perde 1 moeda da run; espia o monstro 50% das vezes; +2 cartas |

- **Tamanho da mão do rival:** 8 + (partida ÷ 3), no máximo 12, +2 se for chefe.
- **Cartas raras do rival:** chance de 4% por partida (máx. 50%) de cada carta ser Escassa ou melhor; chefes podem ter Lendárias.
- **Itens do rival:** começa com partida ÷ 3 itens (+1 chefe, máx. 3), entre Porrete, Pé de Cabra, Ajuste Fino e Escudo. Ao vencer uma rodada, 50% de chance de ganhar outro.
- **IA:** sem espiar, o rival chuta um alvo de 18 a 26 (ajustado por Gigante e Anão) e escolhe a combinação de cartas mais perto, com um pouco de sorte e preferência por jogar menos cartas. Nas corridas, busca a maior ou menor soma. Depois da revelação, usa o item de soma que mais o aproxima, ou às vezes o Escudo.

## Apostas

- **Recompensa da partida:** 4 + número da partida (+6 no chefe, +12 no chefe complexo).
- **Aposta máxima:** 2 + metade do número da partida (+3 nos chefes), limitada às suas moedas da run.
- A aposta é paga ao entrar na partida.
- **Condições:** vencer perdendo no máximo 3 cartas; cravar pelo menos 2 vezes; vencer em até 8 rodadas; vencer sem usar descarte.
- **Vencer cumprindo tudo:** ganha recompensa + aposta de volta + 2 × aposta + 1 por condição.
- **Vencer sem cumprir:** ganha a recompensa − 1 por condição; a aposta é perdida.
- Perder a partida encerra a run de qualquer jeito.

## Trilha

Depois de cada vitória, 2 caminhos sorteados entre:

| Caminho | O que tem |
| --- | --- |
| Loja do caminho | 3 itens aleatórios; 2 goblins aleatórios (só nesta run); remover 1 carta do baralho da run (4 moedas, +2 a cada remoção; mínimo de 10 cartas) |
| Evento | Um destes: +5 moedas; um goblin entra no bando (ou 3 moedas se o baralho estiver cheio); ladrões levam 1 goblin até o fim da run; baú com 1 item (ou 3 moedas); dados: aposta 4 moedas, 50% de dobrar |
| Acampamento | Escolher 1 item ou 3 moedas |
| Caminho do chefe | Só aparece antes das partidas 5, 10, 15…: vai direto para o chefe |

Preços na loja do caminho: itens de 4 a 6 moedas; goblins 5 + 4 por nível de raridade. Dente-de-Ouro paga 20% a menos.

## Cartas

### Goblins

- Número de 1 a 20, uma das 4 cores, 2 características pela tabela do jogo original (o goblin n e o 21 − n têm as mesmas) e a característica herdada do rei da cor (marcada em dourado na carta).
- Características abreviadas na carta: Chp (Chapéu), Cic (Cicatriz), Mon (Monóculo), Fed (Fedorento), Mal (Maluco), Per (Pereba).

### Raridades

| Raridade | Cor da borda | Slots | Extra |
| --- | --- | --- | --- |
| Básica | Verde | 0 | — |
| Escassa | Azul | 1 | — |
| Rara | Roxa | 2 | +1 característica |
| Épica | Vermelha | 2 | +1 característica e 1 efeito épico |
| Lendária | Laranja | 3 | +1 característica e 1 efeito lendário |

### Efeitos implementados

| Efeito | Raridade | No protótipo |
| --- | --- | --- |
| Anular | Épica | Se o rival jogou goblin com o mesmo número, os dois valem 0 |
| Gêmeo | Épica | Vale o número ou o número ±10 (escolhido sozinho) |
| Ajustável | Épica | Vale até 2 a mais ou a menos (escolhido sozinho) |
| Mira | Épica | Margem ±2 própria |
| Bando | Épica | +1 por outro goblin da mesma cor jogado junto |
| Solitário | Épica | Jogado sozinho, vale o dobro |
| Ladino | Épica | Ao cravar, rouba também 1 item do rival |
| Teimoso | Épica | Se perder, volta para a mão |
| Coringa | Lendária | Vale qualquer número de 1 a 20 (escolhido sozinho) |
| Camaleão | Lendária | Tem as 6 características |
| Mira Perfeita | Lendária | Margem ±4 própria |
| Praga | Lendária | A distância do rival conta em dobro |
| Arco-íris | Lendária | Conta como as 4 cores para margem |
| Imortal | Lendária | Não pode ser roubado nem eliminado |

Não implementados: Espião, Peso Morto, Ressurreição, Ceifador.

### Modificadores (slots)

| Modificador | Efeito | Preço |
| --- | --- | --- |
| Porrete | +2 fixo no valor | 20 ouro |
| Pé de Cabra | −2 fixo no valor | 20 ouro |
| Escudo | A carta não pode ser roubada nem eliminada | 35 ouro |
| Amuleto | Se perder a rodada, a carta volta para a mão | 30 ouro |

Colocados e tirados pela tela de detalhes da carta na Coleção, à vontade, sem custo.

### Cópias e níveis

- Cartas iguais = mesmo número, cor, raridade e efeito. Uma carta repetida soma 1 cópia na que você já tem.
- Cópias acumuladas para cada nível:

| Nível | Básica e Escassa | Rara, Épica e Lendária | Ganho |
| --- | --- | --- | --- |
| Nv2 | 5 | 3 | +1 característica aleatória |
| Nv3 | 15 | 8 | +1 slot |
| Nv4 | 30 | 15 | Margem própria ±1 |
| Nv5 | 50 | 25 | +1 slot |

### Pacotes

- 5 cartas, escolha 2. Nos pacotes de raridade, cada carta tem 20% de chance de ser um modificador em vez de goblin.

| Pacote | Preço | Básica | Escassa | Rara | Épica | Lendária |
| --- | --- | --- | --- | --- | --- | --- |
| Normal | 15 ouro | 60% | 25% | 10% | 4% | 1% |
| Comum | 25 ouro | 45% | 30% | 17% | 6% | 2% |
| Raro | 45 ouro | 25% | 35% | 27% | 10% | 3% |
| Épico | 80 ouro | 10% | 25% | 35% | 22% | 8% |
| De rei (só a cor do rei, só goblins) | 30 ouro | 40% | 30% | 20% | 8% | 2% |

- Chefe simples dá um pacote Normal; o Cobrador dá um Raro.

### Baralho e combos

- Limite: 20 cartas (+2 por nível de "Baralho maior"). Mínimo para começar: 10.
- "Montar automático" põe primeiro as cartas da cor do rei, das mais raras para as mais comuns.
- Combos pelo baralho: 8 da mesma cor = margem ±1 com monstros dessa cor; 14 = +1 descarte; 20 = margem ±2.

## Itens

| Item | Quando | Efeito no protótipo | Preço no caminho | Some no fim da partida |
| --- | --- | --- | --- | --- |
| Luneta | ☾ | Mostra o valor e a passiva do monstro | 4 | Não |
| Tambor de Guerra | ☾ | Pode jogar até 4 goblins | 4 | Não |
| Bandeira | ☾ | Escolhe uma cor: o monstro também é dela para você | 4 | Não |
| Pá de Coveiro | ☾ | Pega 1 carta à sua escolha do seu cemitério | 5 | Não |
| Porrete | ☀ | +2 na soma | 4 | Não |
| Pé de Cabra | ☀ | −2 na soma | 4 | Não |
| Ajuste Fino | ☀ | De −3 a +3 na soma | 6 | Não |
| Escudo de Panela | ☀ | Ninguém rouba nem elimina cartas suas na rodada | 5 | Sim |
| Amuleto | ☀ | Se perder, as cartas jogadas voltam para a mão | 5 | Sim |
| Grito de Guerra | ☀ | O monstro vale +2 ou −2 | 4 | Sim |

Itens ganhos ao vencer rodadas, na Feira e por Pressa não Compensa são sorteados entre esses 10.

## Caos

13 Caos, sorteados com a mesma chance:

| Caos | Efeito no protótipo |
| --- | --- |
| Monstro Gigante | O monstro vale +10 |
| Monstro Anão | O monstro vale −6 (mínimo 1) |
| Monstro Mutante | Na revelação, o monstro vale +5 ou −5 (sorteio 50/50) |
| Zona Proibida | Somas de 20 a 30 perdem |
| Mundo Invertido | Vence quem ficar mais longe; ninguém crava |
| Corrida dos Pequenos | Vence a menor soma; pelo menos 2 goblins; ninguém crava |
| Corrida dos Grandes | Vence a maior soma; ninguém crava |
| Ímã | Somas de 20 a 30 contam 5 mais longe |
| Mínimo Máximo | Os goblins valem 21 − o número |
| Somas Iguais se Anulam | Somas iguais: ninguém vence |
| Caça ao Líder | Quem começou com mais cartas só vence cravando |
| Feira dos Goblins | Os dois ganham 1 item no fim da rodada |
| Banquete | As cartas do perdedor vão para a mão do vencedor |

## Monstros

- Os 31 monstros do original (10 a 40), com o mesmo rodízio de cores e segundo território.
- Passivas: 11 Chapéu, 16 Cicatriz, 22 Monóculo, 27 Fedorento, 33 Maluco, 37 Pereba.
- Quando o monte acaba, é embaralhado de novo.

## Loja do início

| Seção | Itens |
| --- | --- |
| Reis | Os 3 que faltam, 60 ouro cada; trocar o rei ativo é grátis |
| Pacotes | Normal 15, Comum 25, Raro 45, Épico 80, De rei 30 (por rei que você tem) |
| Modificadores | Porrete 20, Pé de Cabra 20, Escudo 35, Amuleto 30 |
| Melhorias | Mochila maior (+1 item; 40 / 80), Mão maior (+1 carta; 50 / 100), Descarte extra (+1; 60), Baralho maior (+2 no limite; 30 / 60 / 90) |

## Moedas

- **Moeda da run:** ganha nas partidas, apostas e eventos; gasta na loja do caminho e nos dados.
- **Ouro (moeda total):** ao fim da run você recebe as moedas da run que sobraram + 3 por vitória + 10 por chefe derrotado. Desistir conta como perder.

## Improvisos e diferenças das regras

- A conversão de moeda da run em ouro é provisória.
- Cada rei tem só a habilidade base. Mercadora virou "+2 moedas e 20% de desconto", em vez de "compra 2 itens e fica com o melhor".
- Atordoar foi definido como "joga no máximo 2 goblins e não usa itens".
- Gêmeo, Ajustável e Coringa escolhem o valor sozinhos, em vez de o jogador escolher.
- Modificadores podem ser trocados à vontade.
- Descarte acontece a qualquer momento da fase Monstro Dormindo.
- Itens: só 10 dos 29; não há NÃO! nem Armadilha.
- Caos: só 13 dos 22, os que funcionam direto no 1 contra 1.
- Monstros: os efeitos impressos (Amigo dos Fracos, Vingança do Cemitério, Cravada do Azarão) não estão implementados; as passivas sim.
- A recompensa por vencer a aposta segue a fórmula das regras (+1 por condição), mesmo com a questão em aberto sobre o equilíbrio.
- Pacotes não trazem itens nem habilidades, só goblins e modificadores.

## O que ainda não está no protótipo

- Árvores de habilidade do rei e do território, e a maestria.
- Melhorias do rei dentro da run.
- Rivais intermediários e partidas contra 2 rivais.
- Missões, conquistas e desbloqueios.
- Evolução de itens.
- Melhorias gerais além das 4 da loja.
- Salvar a run em andamento.
