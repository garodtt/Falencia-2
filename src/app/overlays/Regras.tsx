import type { ReactNode } from 'react';
import { CH, CN, MA, OC, TRA, TRN, VE, BA } from '../../game/data/base.ts';
import type { Card } from '../../game/types.ts';
import { Icon, TRAIT_ICON } from '../components/Icon.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { MonsterCard } from '../components/cards/MonsterCard.tsx';
import { Glossario } from './Glossario.tsx';

// cartas de exemplo (fixas: não sorteiam nada)
const ex = (id: string, v: number, c: number, r = 0, mg: string[] = []): Card => ({
  id,
  v,
  c,
  r,
  xt: 0,
  mg,
});
const EX = [ex('ex1', 12, 1), ex('ex2', 9, 2)];
const SLOTEX = ex('ex3', 7, 3, 2, ['forca']);

function Passo({
  n,
  art,
  title,
  children,
}: {
  n: number;
  art: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start justify-items-center gap-1.5 rounded-print border-2 border-line p-3 text-center">
      <div className="grid h-[110px] place-items-center">{art}</div>
      <b className="text-md">
        {n}. {title}
      </b>
      <span className="text-small text-ink-2">{children}</span>
    </div>
  );
}

// janela "Como jogar": 4 passos ilustrados, a leitura da carta e as regras completas
export function Regras() {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5">
        <Passo
          n={1}
          art={
            <div className="[--cw:70px]">
              <MonsterCard m={{ v: 25, ts: [1], curse: 0 }} awake={false} />
            </div>
          }
          title="O monstro dorme"
        >
          Ele vale de 10 a 40. Você só vê o valor depois de jogar.
        </Passo>
        <Passo
          n={2}
          art={
            <div className="flex gap-1 [--cw:62px]">
              {EX.map((g) => (
                <GobCard key={g.id} g={g} tip={false} />
              ))}
            </div>
          }
          title="Jogue 1 a 3 goblins"
        >
          A soma deles tenta chegar o mais perto do monstro, para cima ou para baixo.
        </Passo>
        <Passo
          n={3}
          art={<span className="font-display text-6xl leading-none font-black">21</span>}
          title="Quem chegar mais perto leva"
        >
          Acertou em cheio (cravou): rouba 2 cartas do rival. Chegou mais perto: elimina 1.
        </Passo>
        <Passo
          n={4}
          art={<span className="font-display text-6xl leading-none font-black text-stamp">0</span>}
          title="Mão vazia é falência"
        >
          Esvazie a mão do rival para vencer a partida. A run segue até você perder ou vencer o
          Trono.
        </Passo>
      </div>

      <div className="flex flex-wrap items-start gap-4 rounded-print border-2 border-line p-3">
        <div className="[--cw:118px]">
          <GobCard g={SLOTEX} tip={false} />
        </div>
        <div className="grid min-w-[240px] flex-1 gap-1.5 text-small">
          <b className="text-md">Como ler uma carta</b>
          <span>
            <b>Número</b> no canto de cima. Os <b>losangos coloridos</b> embaixo dele são a
            raridade.
          </span>
          <span>
            <b>Slots de Magia</b> em coluna embaixo do número:{' '}
            <i className="print inline-block size-2.5 rotate-45 border-[1.5px] border-line bg-paper" />{' '}
            vazio,{' '}
            <i className="inline-block size-2.5 rotate-45 border-[1.5px] border-line bg-magic" />{' '}
            com Magia. Básica 0, Escassa 1, Rara 2, Épica 3, Lendária 5.
          </span>
          <span>
            <b>±N</b> (Magias, árvores, equipáveis): o jogo usa +N ou −N na soma, o que deixar mais
            perto do monstro.
          </span>
          <span>
            <b>Características</b> no rodapé. Itens e passivas de monstro olham para elas:
          </span>
          <span className="flex flex-wrap gap-x-3 gap-y-1">
            {[CH, BA, OC, CN, MA, VE].map((t) => (
              <span key={t} className="inline-flex items-center gap-1">
                <Icon name={TRAIT_ICON[t]} />
                <b>{TRA[t]}</b> {TRN[t]}
              </span>
            ))}
          </span>
        </div>
      </div>

      <details className="text-small">
        <summary className="cursor-pointer font-bold">Todas as regras</summary>
        <ol className="grid gap-1 pl-5">
          <li>
            Cada rodada um monstro de 10 a 40 aparece dormindo. Escolha de 1 a 3 goblins tentando
            chegar o mais perto do valor dele, para cima ou para baixo.
          </li>
          <li>
            Na partida você começa com as cartas do rival mais 2 na mão (mais 4 nas 4 primeiras
            partidas) e o resto do baralho no monte. Rival fácil tem mão pequena; chefe complexo,
            até 12. Antes de jogar, pode descartar até 2 cartas selecionadas (2 descartes por
            partida).
          </li>
          <li>
            Depois da revelação, use itens de sol e veja a conta ao vivo. Margem ±1 quando um goblin
            seu é da cor do monstro.
          </li>
          <li>
            Cravou: rouba 2 cartas. Chegou mais perto: elimina 1. Perdeu: suas cartas jogadas vão
            para o cemitério. Mão vazia = falência.
          </li>
          <li>
            Vencer a partida devolve tudo; perder encerra a run. Chefe a cada 5 partidas, sempre com
            pacote.
          </li>
          <li>
            Pacotes (3 opções, escolha 1) são a única fonte de goblins novos e de Magias. Magias vão
            nos slots dos goblins Escassos ou melhores.
          </li>
          <li>
            Antes da run, equipe Magias em Preparar run. Na Mochila, funda ou sacrifique goblins.
          </li>
        </ol>
      </details>
      <details className="text-small">
        <summary className="cursor-pointer font-bold">Glossário</summary>
        <Glossario />
      </details>
    </div>
  );
}
