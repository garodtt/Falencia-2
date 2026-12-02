# Falência Roguelike — O que tem no protótipo (`index.html`)

Este arquivo descreve tudo o que o protótipo jogável implementa: telas, regras, números, listas e o que foi improvisado. Ele reflete o código do `index.html` (versão com Magias, Mochila e Bolsa); quando o código mudar, este arquivo também deve mudar.

Jogar: https://garodtt.github.io/Falencia-2/ · Regras em rascunho: [REGRAS.md](REGRAS.md)

Sumário: [Técnico](#técnico) · [Telas](#telas) · [Novo jogo](#novo-jogo) · [Antes da run](#antes-da-run) · [Fluxo da run](#fluxo-da-run) · [Partida](#partida) · [Cálculo](#cálculo-do-resultado) · [Reis](#reis) · [Rivais](#rivais) · [Apostas](#apostas) · [Pacotes](#pacotes) · [Trilha](#trilha) · [Fim da run](#fim-da-run) · [Goblins e raridades](#goblins-e-raridades) · [Magias](#magias) · [Itens](#itens) · [Caos](#caos) · [Monstros](#monstros) · [Loja do início](#loja-do-início) · [Mochila, fusão e sacrifício](#mochila-fusão-e-sacrifício) · [Moedas](#moedas) · [Improvisos](#improvisos-e-diferenças-das-regras) · [Fora do protótipo](#o-que-ainda-não-está-no-protótipo)

---

## Técnico

- Um arquivo só (`index.html`), HTML + CSS + JavaScript puro, sem build e sem dependências (só as fontes Bricolage Grotesque e Figtree do Google Fonts).
- Visual copiado do jogo original (`garodtt/falencia`): tema escuro com as cores Radix (ardósia, âmbar de destaque, territórios vermelho/verde/índigo/âmbar), cartas de goblin na cor do território com ícones de característica em traço (sem a coroa de característica herdada, que não existe no roguelike), monstro roxo com a lua no verso, Caos em rosa, mão em leque e a mesa em três faixas (rival, centro, sua área). Magias usam violeta; a raridade aparece como contorno colorido da carta.
- O progresso (ouro, reis, goblins, baralho, Galeria, Magias equipadas, predefinições, melhorias, desafios, recorde) fica no `localStorage` do navegador, na chave `falencia-roguelike-v2`. A versão anterior usava outra chave, então o progresso antigo não aparece aqui.
- A run em andamento **não** é salva: recarregar a página no meio de uma run perde a run.
- Só tema escuro, como o original; a mesa empilha em telas até 960px.

## Telas

| Tela | O que faz |
| --- | --- |
| Início (novo jogo) | Escolher o primeiro rei |
| Pacotes iniciais | Abrir os 4 pacotes de 5 goblins |
| Início | Rei, baralho, Mochila, Bolsa, recorde; botões Preparar run, Mochila e baralho, Galeria de Magias, Loja do início |
| Mochila e baralho | Aba Baralho e Mochila (mover cartas, detalhes); aba Fundir e sacrificar |
| Galeria de Magias | Todas as 28 Magias por raridade: as que você tem (com cópias), as não descobertas e os desafios |
| Loja do início | Reis e melhorias gerais |
| Preparar run | Equipar Magias nos goblins do baralho; salvar e carregar predefinições; Começar run |
| Aposta | Rival da próxima partida, aposta, condições e itens de antes da partida |
| Mesa | A partida |
| Vitória | Recompensas e pacote, se cair |
| Trilha, Loja do caminho, Evento, Acampamento | Entre as partidas |
| Falência | Ouro ganho, desafios cumpridos e cartas novas que não couberam na Mochila |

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

- O baralho da run é embaralhado: **10 cartas na mão** (+1 por nível de "Mão maior"; 15 com o item Reforços) e o resto no monte.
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

| Situação | O que acontece |
| --- | --- |
| Você crava | Rouba 2 cartas aleatórias do rival (+2 com Ceifador) |
| Você chega mais perto | Elimina 1 carta aleatória do rival |
| Rival crava | Rouba 2 cartas suas (+2 se a carta dele tiver Ceifador) |
| Rival chega mais perto | Elimina 1 carta sua (2 contra os Bandoleiros) |
| Empate / ninguém vence | Ninguém perde cartas |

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
- **Vencedor:** menor distância. Corridas: maior/menor soma. Mundo Invertido: maior distância sem margem. Zona Proibida: soma 20–30 perde. Somas iguais (com o Caos): ninguém vence. Caça ao Líder: quem começou com mais cartas só vence cravando.

## Reis

| Rei | Cor | Habilidade |
| --- | --- | --- |
| Rei Quebra-Crânio | Vermelho | **Atordoar:** nas rodadas 3, 6, 9… o rival joga no máximo 2 goblins e não usa itens |
| Rainha Musgo-Podre | Verde | **Brotar:** se você tem menos cartas que o rival, 1 carta aleatória do seu cemitério volta |
| Rei Olho-de-Vidro | Azul | **Lente de Vidro:** margem ±1 sempre; ±2 com monstro Azul |
| Rainha Dente-de-Ouro | Amarelo | **Mercadora:** +2 moedas por partida vencida e 20% de desconto na loja do caminho |

## Árvores de habilidade

Compradas com ouro na loja do início. Valem quando você joga com o rei dono da árvore (cada rei tem o seu território). Habilidades de uso limitado aparecem como botões na sua área da mesa, na fase ☾, com os usos que sobram.

### Árvore do rei (compra única, salvo indicação)

| Rei | Habilidade | Tipo | Efeito | Ouro |
| --- | --- | --- | --- | --- |
| Quebra-Crânio | Fúria | Passiva | Ao vencer por aproximação, elimina 2 cartas | 50 |
| Quebra-Crânio | Crânio Duro | 1× por partida | Na 1ª vez que seria eliminado, perde 1 carta a menos | 50 |
| Quebra-Crânio | Pancada Dupla | Passiva | Atordoar a cada 2 rodadas | 70 |
| Musgo-Podre | Raízes | 1× por partida | Escolhe 1 carta do cemitério para a mão | 50 |
| Musgo-Podre | Compostagem | Passiva | Ao descartar, 1 carta vai para o fundo do monte | 40 |
| Musgo-Podre | Esporos | 1× por partida | Pega 1 goblin do cemitério e já o seleciona para jogar | 60 |
| Olho-de-Vidro | Previsão | 1× por partida | Vê o monstro antes de jogar | 60 |
| Olho-de-Vidro | Olho Clínico | 1× por partida | O rival escolhe na hora e você vê 1 dos goblins dele | 50 |
| Olho-de-Vidro | Foco | Passiva | Cravar com margem ±2 ou maior rouba 1 item | 40 |
| Dente-de-Ouro | Juros de Ouro | Passiva | +1 moeda por partida vencida a cada 5 guardadas | 50 |
| Dente-de-Ouro | Suborno | 1× por partida | Paga 3 moedas para cancelar o Caos da rodada | 50 |
| Dente-de-Ouro | Bolsa sem Fundo | Trilha de 3 níveis | Bolsa +2 · +5 · sem limite | 60 / 120 / 200 |

### Árvore do território (3 níveis: 30 / 60 / 100 ouro)

| Território | Habilidade | Nv1 | Nv2 | Nv3 |
| --- | --- | --- | --- | --- |
| Vermelho | Sacrifício | Descarte troca até 3 | Até 4 | Até 4, e 1 vai para o fundo do monte |
| Vermelho | Sangue Quente | Cicatriz +1 se perdeu a rodada anterior | +1 sempre | +2 se perdeu a anterior, senão +1 |
| Vermelho | Cicatriz de Guerra | 1 goblin com Cicatriz que seria eliminado fica na mão | 2 por partida | 3 por partida |
| Vermelho | Recrutas | 1 goblin Vermelho extra na mão (só na partida) | 2 | 2 Escassos |
| Verde | Loucura Contagiosa | Goblins com Maluco podem valer 21 − número (1 rodada por partida) | 2 rodadas | 3 rodadas |
| Verde | Pântano | Descartadas: 25% de voltar ao fundo do monte | 50% | 50%, no topo |
| Verde | Raízes Fundas | +1 goblin Verde no monte (só na partida) | +2 | +3 |
| Verde | Brotos | 1× pega 1 carta do cemitério | 2× | 2×, +1 carta aleatória por uso |
| Azul | Lupa | Monóculo Polido dá +2 por goblin | Ou −1 por goblin | ±2 por goblin |
| Azul | Mapa Estelar | 1× por partida vê as 3 do topo do monte | E põe uma no topo | E troca 1 delas pela carta selecionada da mão |
| Azul | Território Frio | Monstro Azul: margem ±1 | ±2 | ±2 e cravar rouba +1 carta |
| Azul | Estudo | Vê o menor e o maior número da mão do rival | Vê 3 cartas dele | Vê a mão inteira na 1ª rodada |
| Amarelo | Mercado Negro | 1 item comum grátis por loja do caminho | 50% de ser raro | Raro |
| Amarelo | Pomada Dourada | Pomada de Pereba até −3 | −3 a +3 | −4 a +4 |
| Amarelo | Aposta Segura | 1 aposta perdida por run sem custo | 2 | 3 |
| Amarelo | Ouro de Tolo | +1 moeda por partida vencida | +2 | +3 |

## Rivais

| Rival | Goblins | Poder |
| --- | --- | --- |
| Ratos do Esgoto | 1 a 10 | Ao cravar, roubam também 1 item seu |
| Ogros da Ponte | 11 a 20 | Só goblins altos |
| Bruxa do Pântano | 1 a 20 | O monstro muda ±3 na revelação |
| Coveiro Torto | 1 a 20 | Quando tem menos cartas, recupera 1 do cemitério |
| Bandoleiros | 4 a 17 | Ao vencer por aproximação, eliminam 2 cartas |
| Goblins Comuns | 1 a 20 | Sem poderes |
| **Javali Coroado** (partidas 5, 15, 25…) | 3 a 20 | Margem ±1 sempre; +2 cartas |
| **O Cobrador** (partidas 10, 20, 30…) | 1 a 20 | Toda rodada que você não vence, perde 1 moeda; espia o monstro 50% das vezes; +2 cartas |

- Mão do rival: 8 + (partida ÷ 3), máx. 12, +2 se chefe.
- Cartas raras: 4% por partida (máx. 50%) de cada carta ser Escassa ou melhor; chefes podem ter Lendárias.
- **Magias do rival:** cada slot das cartas dele tem chance de 5% por partida (máx. 60%) de vir com uma Magia. Goblins roubados trazem as Magias junto.
- Itens do rival: partida ÷ 3 (+1 chefe, máx. 3), entre Porrete, Pé de Cabra, Ajuste Fino e Escudo.
- O item Mordaça desliga o poder do rival até o fim da partida.
- IA: sem espiar, chuta um alvo de 18 a 26 e escolhe a combinação mais perto, com um pouco de sorte e preferência por jogar menos cartas.

## Apostas

- Recompensa: 4 + número da partida (+6 chefe, +12 chefe complexo). Aposta máxima: 2 + metade da partida (+3 chefes).
- Condições: no máximo 3 cartas perdidas; cravar 2 vezes; vencer em até 8 rodadas; não descartar.
- Vencer cumprindo: recompensa + aposta de volta + 2 × aposta + 1 por condição. Vencer sem cumprir: recompensa − 1 por condição, aposta perdida.

## Pacotes

- **3 opções, escolha 1** (ou recuse). Tipo sorteado: goblins, Magias ou misto.
- **Quando caem:** chefe 100%; rival comum 0% (5% / 10% / 15% com a melhoria "Pacote em rival comum"); o evento "pacote esquecido" na trilha.
- **Raridade por fase:**

| Fase | Básica | Escassa | Rara | Épica | Lendária |
| --- | --- | --- | --- | --- | --- |
| Partidas 1–9 | 70% | 22% | 7% | 1% | 0% |
| Partidas 10–19 | 50% | 30% | 15% | 4% | 1% |
| Partidas 20–29 | 35% | 32% | 22% | 9% | 2% |
| Partida 30+ | 20% | 30% | 30% | 15% | 5% |

- O Cobrador sobe uma linha. "Sorte nos pacotes" dá +5% por nível de cada carta subir uma raridade.
- **Goblin escolhido:** você escolhe um goblin do baralho para sair (vai para a Mochila até o fim da run) ou não pega. O goblin novo entra no baralho da run e é seu depois da run.
- **Magia escolhida:** entra na Galeria na hora. Você equipa num goblin com slot livre, substitui uma Magia de um goblin cheio, ou só guarda.

## Trilha

| Caminho | O que tem |
| --- | --- |
| Loja do caminho | 4 itens (só itens); tirar 1 goblin do baralho da run (4 moedas, +2 a cada vez; mínimo 10) |
| Evento | +5 moedas; pacote esquecido; ladrões levam 1 goblin até o fim da run; baú com 1 item (ou 3 moedas); dados de 4 moedas |
| Acampamento | 1 item ou 3 moedas |
| Caminho do chefe | Antes das partidas 5, 10, 15… |

## Fim da run

- Ouro ganho: moedas da run + 3 por vitória + 10 por chefe.
- As Magias voltam para a Galeria (as ganhas na run continuam lá).
- Goblins ganhos em pacotes vão para a Mochila se houver vaga. Com a Mochila cheia, para cada um: sacrificar um goblin da Mochila (vira ouro) ou descartar o novo.
- Goblins roubados do rival somem.

## Goblins e raridades

| Raridade | Cor da borda | Slots de Magia | Características extras | Ouro no sacrifício |
| --- | --- | --- | --- | --- |
| Básica | Verde | 0 | 0 | 2 |
| Escassa | Azul | 1 | 0 | 5 |
| Rara | Roxa | 2 | +1 | 10 |
| Épica | Vermelha | 3 | +1 | 20 |
| Lendária | Laranja | 5 | +2 | 40 |

- Número de 1 a 20, cor e 2 características pela tabela do original (o goblin n e o 21 − n têm as mesmas). Não existe característica herdada do rei no roguelike.
- Bolinhas no canto mostram os slots (cheias = com Magia).
- Raridade não dá efeito: só slots e características.

## Magias

| Raridade | Magias |
| --- | --- |
| Básica | Força (+2), Leveza (−2) |
| Escassa | Faro (margem ±1), Casca Grossa (não é eliminado), Bolso Fundo (não é roubado), Raiz (descartado volta ao fundo do monte), Mercenário (+2 moedas por partida vencida) |
| Rara | Ajustável (±2), Solitário (dobra sozinho), Bando (+1 por goblin da mesma cor junto), Guarda-costas (anula a 1ª eliminação da partida), Peso Morto (rival −2), Ladino (rouba item ao cravar), Espinho (quem roubar perde 1 carta), Sortudo (25% de item ao vencer a rodada) |
| Épica | Gêmeo (±10), Espelho (21 − número), Mira (margem ±2), Teimoso (volta para a mão se perder), Anular (zera números iguais), Ressurreição (1 carta do cemitério volta ao vencer a rodada) |
| Lendária | Camaleão (6 características), Ceifador (+2 cartas ao cravar), Coringa\*, Mira Perfeita\*, Arco-íris\*, Imortal\*, Praga\* |

\* Liberadas por desafio (dão 1 cópia na hora e passam a aparecer em pacotes):

| Magia | Desafio |
| --- | --- |
| Coringa | Cravar 3 rodadas seguidas |
| Mira Perfeita | Vencer uma partida de 3 ou mais rodadas cravando todas |
| Arco-íris | Vencer 5 partidas numa run com baralho de uma cor só |
| Imortal | Vencer 10 partidas (somando todas as runs) sem perder carta para o rival |
| Praga | Derrotar O Cobrador |

Não implementadas da Galeria do documento: Duas Cores e Traço Extra (precisam de escolha ao equipar).

## Itens

Bolsa: 5 vagas (6 / 8 / 10 com "Bolsa maior").

| Item | Quando | Efeito | Preço | Tipo |
| --- | --- | --- | --- | --- |
| Porrete | ☀ | +2 na soma | 3 | Comum |
| Pé de Cabra | ☀ | −2 na soma | 3 | Comum |
| Ajuste Fino | ☀ | −3 a +3 | 5 | Comum |
| Escudo de Panela | ☀ | Protege a mão na rodada | 4 | Comum, some no fim da partida |
| Amuleto | ☀ | Se perder, as jogadas voltam para a mão | 4 | Comum, some no fim da partida |
| Grito de Guerra | ☀ | Monstro ±2 | 3 | Comum, some no fim da partida |
| Bandeira | ☾ | O monstro também é da cor escolhida | 3 | Comum |
| Monóculo Polido | ☀ | +1 por goblin de Monóculo jogado (Lupa muda) | 3 | Comum |
| Pomada de Pereba | ☀ | Jogou goblin com Pereba: até −2 (Pomada Dourada muda) | 3 | Comum |
| Pá de Coveiro | ☾ | Pega 1 carta do seu cemitério | 4 | Comum |
| Luneta | ☾ | Espia o valor e a passiva do monstro | 9 | Raro |
| Tambor de Guerra | ☾ | Até 4 goblins na rodada | 7 | Raro |
| Saco Furado | ☾ | +2 descartes na partida | 7 | Raro |
| Pancada | ☾ | O rival joga só 1 goblin na rodada | 8 | Raro |
| Mordaça | ☾ | Tira o poder do rival até o fim da partida | 8 | Raro |
| Reforços | Antes da partida | A próxima partida começa com 15 cartas na mão | 8 | Raro |

- **Frequência:** ao vencer rodada, 10% de chance de o item ser raro; acampamento 15%; baú 25%; loja do caminho 10% + 2% por partida (máx. 60%).
- Preços com 20% de desconto para a Dente-de-Ouro.

## Caos

13 Caos, sorteados com a mesma chance: Monstro Gigante, Monstro Anão, Monstro Mutante, Zona Proibida, Mundo Invertido, Corrida dos Pequenos, Corrida dos Grandes, Ímã, Mínimo Máximo, Somas Iguais se Anulam, Caça ao Líder, Feira dos Goblins e Banquete (efeitos em [Cálculo](#cálculo-do-resultado) e [Resultado da rodada](#resultado-da-rodada)).

## Monstros

Os 31 do original (10 a 40), com o rodízio de cores e o segundo território. Passivas: 11 Chapéu, 16 Cicatriz, 22 Monóculo, 27 Fedorento, 33 Maluco, 37 Pereba.

## Loja do início

Não vende goblins, Magias nem pacotes.

| Melhoria | Níveis | Preços (ouro) |
| --- | --- | --- |
| Rei novo | — | 60 cada |
| Mochila maior | 20 → 30 → 40 → 50 vagas | 40 / 80 / 120 |
| Bolsa maior | 5 → 6 → 8 → 10 itens | 30 / 60 / 100 |
| Pacote em rival comum | 0% → 5% → 10% → 15% | 50 / 100 / 150 |
| Sorte nos pacotes | +5% por nível | 40 / 80 / 120 |
| Galeria ampliada | 1 → 2 → 3 → 4 predefinições | 20 / 40 / 60 |
| Mão maior | +1 carta por nível (máx. 2) | 50 / 100 |
| Descarte extra | +1 descarte | 60 |

## Mochila, fusão e sacrifício

- Total de goblins = baralho (até 20) + Mochila (20 vagas + melhoria). Para tirar uma carta do baralho, precisa haver vaga na Mochila.
- **Fundir:** 2 ou mais goblins da mesma raridade viram um, com a média arredondada para cima. 5 de uma vez sobem uma raridade (5 Lendárias dão uma Lendária com 1 característica a mais). Você escolhe o território. Se alguma carta fundida estava no baralho, a nova entra no baralho.
- **Sacrificar:** vira ouro (2 / 5 / 10 / 20 / 40 por raridade). É preciso ficar com pelo menos 10 goblins.

## Moedas

- **Moeda da run:** partidas, apostas, eventos, Mercenário; gasta na loja do caminho e nos dados.
- **Ouro:** fim da run (moedas que sobraram + 3 por vitória + 10 por chefe) e sacrifícios.

## Improvisos e diferenças das regras

- Conversão de moeda da run em ouro é provisória.
- Reis têm só a habilidade base. Mercadora virou "+2 moedas e 20% de desconto". Atordoar = "joga no máximo 2 goblins e não usa itens".
- Cicatriz de Guerra Nv3 dá 3 usos (no documento: volta e ganha +2). Brotos Nv3 traz 1 carta aleatória a mais (no documento: pega 2 de uma vez). Esporos devolve a carta para a mão já selecionada.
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
