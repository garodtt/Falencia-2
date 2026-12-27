# Roteiro da próxima fase

Feito por blocos. Em cada bloco: proposta com listas e perguntas, o Gabriel aprova ou corta, aí
implementa e mede com os 3 bots (iniciante, médio, experiente). Este arquivo guarda o que foi
decidido em cada bloco.

## Objetivo geral

O jogo está repetitivo e fácil: as 50 partidas parecem a mesma coisa e chegar à 50 só leva tempo.
Uma run até a 50 tem que ser demorada porque exige estratégia, não porque cada partida é longa.
Queremos **diversidade e dificuldade**, e rivais que pareçam uma pessoa jogando, não um bot.

## Blocos

Implementação liberada (25/12/2026) na ordem: etapa 0 (base: efeitos com gatilhos, comando de
balanço, bots, save da run), itens, rivais e chefes, Caos, Magias, aprendizado e conquistas,
árvores. No fim, um **documento completo** com tudo o que entrou, para ler de forma ampla.

**Andamento**

- Etapa 0 (base) — **feita** (25/12/2026): efeitos com gatilho (`src/game/efeitos.ts`), régua de
  balanço (`npm run balanco`), run salva no navegador, save na nuvem e
  registro das runs (Firebase). No primeiro balanço rápido o iniciante empaca com Olho-de-Vidro e
  Dente-de-Ouro (1,2 vitória nas runs 1–5): fica para o ajuste de dificuldade das próximas etapas.
- Etapa 1 (itens) — **feita, primeira leva** (26/12/2026, versão 17): Arsenal como coleção de
  desbloqueados, forja por nível, equipáveis com vagas, cargas, amaldiçoados, lendários, Nota
  Promissória com agiota e 45 itens novos (76 no total). Faltam: a segunda leva até ~100, os itens
  próprios dos chefes e o rival usando itens do catálogo novo (entram com a Etapa 2).
- Etapa 2 (rivais e chefes) — **feita** (26/12/2026, versão 18): 30 rivais, 15 chefes e 10
  complexos; jeito de jogar e leitura dos monstros que faltam; itens escondidos do catálogo e itens
  próprios dos chefes; monte dos chefes; dupla de rivais; ordem dos chefes sorteada por run.
  Os Caos próprios dos complexos (10 cada) entram na Etapa 3.
- Etapa 3 (Caos) — **feita** (26/12/2026, versão 19): 52 Caos comuns na proporção 40/20/20/20,
  100 Caos de chefe complexo (10 cada), escolha entre 2 Caos e Dois Caos ao mesmo tempo.
- Etapa 4 (Magias) — **feita** (26/12/2026, versão 20): 100 Magias, grandes, nível por cópias,
  crescimento, amaldiçoadas, lendárias únicas e a Barraca da Bruxa na trilha.
- Etapa 5 (aprendizado e Galeria de Conquistas) — **feita** (26/12/2026, versão 21): 123
  conquistas, bestiário, cartões "Novo!", manual do Escrivão, 5 temas e 7 versos de carta.
- Etapa 6 (árvores) — **feita** (26/12/2026, versão 22): árvores de rei com 45 habilidades,
  território com 40 e Reino com 42, em 4 ramos com nome; maestria para os andares do rei;
  escolhas exclusivas, habilidades-chave, ativas novas e tela nova (aproximar, arrastar, resumo).
- Segunda leva (versão 23, 26/12/2026): 24 itens novos (100 para o jogador) e 49 Caos comuns
  novos (100, fora os dos chefes complexos).
- Documento completo do roteiro — feito ao fim das etapas (artefato de documento).

1. Rivais e chefes — **decidido** (abaixo)
2. Itens — **decidido**
3. Magias — **decidido**
4. Caos — **decidido**
5. Aprendizado pelo desbloqueio e galeria de conquistas — **decidido**
6. Árvores maiores e mais complexas — **decidido**
7. Save e dados de quem joga — **decidido e feito**

## Bloco 1: rivais e chefes (decidido em 25/12/2026)

- **Quantidade:** 30 rivais comuns, 15 chefes e 10 chefes complexos (hoje: 22, 5 e 4).
- **Inteligência:** todos mais espertos e estratégicos. O jogador tem que sentir que joga contra
  uma pessoa: rivais com jeito de jogar (cauteloso, agressivo, blefador, imitador, caçador de
  cravada...), que reagem ao que você faz, e mais mecânicas e adversidades para atrapalhar.
- **Tema:** mistura de criaturas inventadas e místicas com elementos do folclore brasileiro. O jogo
  não é sobre folclore: quanto mais místico melhor, puxando coisas brasileiras quando couber.
- **Monte próprio:** chefes e chefes complexos têm monte (compram cartas durante a partida).
  Rivais comuns não precisam: ficam com a mão, mas mais espertos e com mais mecânicas.
- **Itens do rival:** usam itens de verdade, **escondidos** (você não sabe quais são). Entram um
  item para o jogador espiar os itens do rival e rivais que espiam os itens do jogador.
- **Dupla de rivais:** sim, partidas com 2 rivais, lembrando o jogo de mesa original.
- **Ideias que já estavam na proposta e seguem valendo:** rivais comuns como Galos de Briga,
  Mendigos da Feira, Sapos do Charco, Contrabandistas, Monges Silenciosos, Bufões, Domadores de
  Lobo, Alquimistas, Caçadores de Recompensa, Dragõezinhos e Espectros; chefes como Saci,
  Curupira, Mula sem Cabeça e Boto; complexos como Boitatá, Cuca e Lobisomem. A lista completa
  sai na implementação.

## Bloco 2: itens (decidido em 25/12/2026)

- **Equipáveis:** sim. Ficam numa **área própria**, separada da Bolsa, e com melhorias que dão
  mais vagas de equipável.
- **Amaldiçoados** (fortes com um custo): sim.
- **Lendários** (terceira raridade, rara, muda a run): sim.
- **Com cargas** (usar 2 ou 3 vezes): sim.
- **Quantidade:** cerca de **100 itens**, desde que nenhum repita ou faça quase o mesmo que outro.
- **Rival:** usa o mesmo catálogo do jogador; chefes e chefes complexos podem ter itens só deles.
- **Lista:** os exemplos da proposta seguem valendo e podem entrar mais itens.
- **Arsenal:** vira a coleção de itens desbloqueados. Desbloquear faz o item aparecer nas lojas,
  baús e recompensas; a run começa com equipáveis escolhidos do Arsenal (1 vaga no começo, até 4
  com melhorias); a forja faz consumíveis aparecerem em nível mais alto e melhora equipáveis
  direto; a tela vira a coleção com o que falta e como conseguir. Quem já tem itens não perde nada.
  Regra completa em `REGRAS.md`, seção "Arsenal: a coleção de itens".
- **Nota Promissória:** 10 cobres agora, 15 na próxima loja. Se faltar, o agiota leva o item mais
  caro da Bolsa; sem item, leva 1 goblin do baralho até o fim da run.

## Bloco 3: Magias (decidido em 25/12/2026)

- **Quantidade:** o máximo possível, por volta de **100 Magias**, sem duas que façam quase o mesmo.
- **Tipos novos de efeito:** gatilho, crescimento, transformação, pares e grupos, mão e monte,
  contra o rival, informação, amaldiçoadas e lendárias únicas (exemplos da proposta valem).
- **Amaldiçoadas:** sim.
- **Crescem durante a run:** sim.
- **Magias grandes (2 slots):** sim.
- **Nível de Magia juntando cópias iguais:** sim.
- **Trocar Magia durante a run:** sim, num evento novo da trilha, a **Barraca da Bruxa**, onde dá
  para fazer as trocas.
- **Goblins Básicos continuam sem slot:** a primeira Magia só entra quando o jogador acha um goblin
  melhor. Isso vira um momento de aprendizado (bloco 5).
- **Magias de + e − que já existem:** ficam algumas, para ensinar; as muito redundantes mudam
  (Faísca e Sombra quase repetem Força e Leveza).

## Bloco 4: Caos (decidido em 25/12/2026)

- **Uma camada só:** nada de "clima da partida" separado do Caos da rodada (confunde o jogador).
- **Previsão do próximo Caos:** só como **item consumível** (usa e joga fora).
- **Caos por região:** não, por enquanto.
- **Escolher entre 2 Caos:** sim. Em algumas rodadas saem 2 Caos e alguém escolhe: você, ou o
  rival quando estiver na frente.
- **Dois Caos ao mesmo tempo:** sim, e como **habilidade de rivais** (mais rivais com ela), além
  das regiões finais.
- **Quantidade e proporção:** bastante diversidade, com foco em Caos que **mudam o jeito de jogar**
  e deixam a rodada caótica. Proporção 40 / 20 / 20 / 20: 40% mudam a dinâmica do jogo e 20% para
  cada um dos outros tipos (monstro, disputa e espólio; os de goblins entram onde couber).
- **Caos de chefe complexo:** cada chefe complexo tem uma lista de **pelo menos 10 Caos só dele**,
  e também usa os Caos comuns.

## Bloco 5: aprendizado e galeria de conquistas (decidido em 25/12/2026)

- **Ideia central:** o jogo vai abrindo e cada coisa nova aparece quando o jogador precisa dela,
  com um cartão "Novo!" curto. É uma **boa prática, não uma regra**: depois de muitas runs não dá
  para ter novidade em toda run.
- **A run começa normal, com tudo:** rivais, Caos e Magias entram desde a primeira run, e o
  jogador aprende jogando. (Os itens seguem a regra do Arsenal: aparecem conforme são
  desbloqueados.)
- **Ordem de apresentação** (os cartões aparecem na primeira vez de cada coisa): primeiro Caos;
  primeira loja ou primeiro item (Bolsa); primeiro goblin com slot ou primeira Magia (se vier a
  Magia antes, o cartão diz que falta um goblin com slot; se vier o goblin antes, mostra o espaço
  vazio); primeiro chefe (fases e monte); fim da primeira run (árvore do rei). Depois, por
  conquista: combos, vagas de equipável, Barraca da Bruxa, dupla de rivais, rivais com dois Caos e
  chefes complexos.
- **O que ainda não foi liberado fica à vista, trancado**, com "como liberar", para dar
  curiosidade.
- **Nome da tela:** Galeria de Conquistas. Ela reúne tudo o que se desbloqueia (como fazer,
  progresso, o que libera), com filtros; cada aba do jogo continua mostrando a sua parte.
- **Bestiário dentro da Galeria:** vai se completando jogando. Se um chefe usa um item, o
  bestiário anota que ele pode usar aquele item; cada partida contra ele revela mais (itens, jeito
  de jogar, fases, Caos próprios).
- **Recompensas além do conteúdo:** temas de fundo e versos de cartas (o desenho das costas).
- **Quantidade:** cerca de **120 conquistas** (nem tudo é liberado por missão).
- **Escrivão:** a dica aparece na primeira vez que cada coisa acontece, e todas as notas ficam
  guardadas para reler, como um grande **manual do jogo**.

## Bloco 6: árvores (decidido em 25/12/2026)

- **Tamanho:** **40 a 50 habilidades em cada árvore** (rei, território e Reino).
- **Ramos de verdade** com identidade (ex.: Quebra-Crânio com Brutamontes, Atordoador e Couraça).
- **Escolhas exclusivas no meio da árvore,** não só no final.
- **Habilidades-chave com desvantagem:** sim.
- **Mais habilidades ativas** e menos "+1 em alguma coisa".
- **Ligação com todos os sistemas novos:** equipáveis, Magias, Caos, rivais e bestiário.
- **Como se sobe:** só nas **árvores de rei**, a **maestria** (experiência por partidas jogadas
  com aquele rei) abre os andares e o ouro compra as habilidades. Território e Reino continuam só
  com ouro.
- **Devolver pontos:** continua de graça.
- **Árvore do território:** continua valendo só para o rei daquela cor.
- **Tela nova** para árvores grandes: aproximar e arrastar, ramos com cor e nome, resumo do que
  já foi montado.

## Bloco 7: save e dados de quem joga (em conversa, 25/12/2026)

- **Continuar de onde parou:** a run em andamento passa a ser salva no navegador a cada jogada
  (atualizar a página não perde mais a run). Entra na etapa 0.
- **Proposto:** save na nuvem com Firebase (entrada automática sem cadastro, login Google
  opcional para outro aparelho) e registro anônimo das runs para ver onde as pessoas empacam e
  calibrar o jogador médio dos bots. Com aviso de coleta e opção de desligar (LGPD).
- **Decidido:** Firebase, **só o registro das runs** (sem gravação de tela). O Gabriel está criando
  o projeto (passo a passo enviado em 25/12/2026); falta a configuração (`firebaseConfig`).
