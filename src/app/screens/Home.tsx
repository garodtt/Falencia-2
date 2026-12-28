import type { CSSProperties, ReactNode } from 'react';
import { A } from '../../game/actions.ts';
import { desbloqueado } from '../../game/cards.ts';
import { IK } from '../../game/data/itens.ts';
import { KINGS, isQueen } from '../../game/data/reis.ts';
import { MK } from '../../game/data/magias.ts';
import { deckLimit } from '../../game/meta.ts';
import { MIS } from '../../game/missoes.ts';
import { CONQ } from '../../game/data/conquistas.ts';
import { feita, pendentes } from '../../game/conquistas.ts';
import { M, S } from '../../game/state.ts';
import { KingPicker } from '../components/KingPicker.tsx';
import { Xilo } from '../components/Xilo.tsx';
import { OBJ } from '../components/Objetos.tsx';
import { paperOf } from '../components/cards/cardBase.ts';
import { AvisoDados } from '../components/AvisoDados.tsx';
import { ContaNuvem } from '../components/ContaNuvem.tsx';
import { LINK, PAPER, STAMP, WRAP } from '../components/variants.ts';

// Primeira vez: escolher o rei. Depois: a capa de cordel do rei e o balcão com os objetos.
export function Home() {
  if (!M.started) return <FirstTime />;
  const kg = KINGS[M.rei!];
  const pc = paperOf(kg.cor);
  const nRes = pendentes().length;
  const objs: [string, string, string, string, string?][] = [
    ['colecao', 'bau', 'Baú do baralho', `${M.deck.length} de ${deckLimit()} goblins no baralho`],
    ['loja', 'loja', 'Barraca do Reino', 'Reis, árvores e combos'],
    [
      'arsenal',
      'armas',
      'Arsenal',
      `${IK.filter(desbloqueado).length} de ${IK.length} itens, ${MIS.filter((m) => M.mis[m.id]).length} de ${MIS.length} missões`,
    ],
    [
      'galeria',
      'livro',
      'Livro de Magias',
      `${MK.filter((x) => M.gal[x]).length} de ${MK.length} descobertas`,
    ],
    [
      'conquistas',
      'medalha',
      'Galeria de Conquistas',
      `${CONQ.filter((c) => feita(c.id)).length} de ${CONQ.length} conquistas, bestiário e manual`,
      nRes ? `${nRes} para resgatar` : undefined,
    ],
  ];
  return (
    <div
      data-screen
      className={`${WRAP} grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start gap-[clamp(20px,4vw,56px)] pt-8 narrow:grid-cols-1`}
    >
      <article
        style={{ '--pp': pc } as CSSProperties}
        className="print grid max-w-[520px] -rotate-1 text-ink justify-items-center gap-2.5 bg-(--pp) p-[clamp(20px,3vw,34px)] text-center frame-print narrow:mx-auto narrow:rotate-0"
      >
        <p className="m-0 font-display text-small font-black tracking-widest">
          Literatura de goblin
        </p>
        <h1 className="m-0 font-display text-[clamp(30px,4.4vw,50px)] leading-[1.02] font-black text-balance">
          A peleja {isQueen(kg) ? 'da' : 'do'} {kg.nome} contra o Rei Falido
        </h1>
        <div className="aspect-square w-[min(240px,64%)]">
          <Xilo seed={'rei' + M.rei} tr={kg.tr} crown />
        </div>
        <p className="m-0 max-w-[40ch] text-body leading-snug">
          {kg.hab}: {kg.txt}
        </p>
        <p className="m-0 text-small font-bold">Folheto nº {M.runs + 1}</p>
      </article>
      <div className="grid content-start gap-4">
        <button
          type="button"
          className={`${STAMP} min-h-[70px] w-full text-title`}
          onClick={() => A.prep()}
        >
          Pegar a estrada
        </button>
        {M.devolvido ? (
          <div
            data-devolvido
            className="grid gap-2 rounded-print border-2 border-line bg-paper p-3 text-small text-ink"
          >
            <b className="text-md">As árvores mudaram</b>
            <span>
              As árvores de rei e de território ficaram maiores e mais graduais. Tudo o que você
              tinha comprado nelas voltou: {M.devolvido} de ouro. Monte de novo na Barraca do Reino.
            </span>
            <button
              type="button"
              className={`${PAPER} justify-self-start`}
              onClick={() => A.vistoDevolvido()}
            >
              Entendi
            </button>
          </div>
        ) : null}
        <AvisoDados />
        <ContaNuvem />
        <p className="m-0 text-small">
          {M.best ? `Melhor run: ${M.best} partidas.` : 'Ainda nenhuma run.'}
          {M.conq ? ` Conquistas: ${M.conq}.` : ''}
        </p>
        <ul className="m-0 grid list-none border-t-2 border-page-line p-0">
          {objs.map(([v, i, t, d, b]) => (
            <li key={v}>
              <Obj icon={OBJ[i]} title={t} sub={d} badge={b} color={pc} onClick={() => A.go(v)} />
            </li>
          ))}
        </ul>
        <p className="m-0 flex flex-wrap gap-x-5 gap-y-1.5 text-body font-bold text-page-ink-2">
          <button type="button" className={LINK} onClick={() => A.reset()}>
            Apagar progresso
          </button>
        </p>
      </div>
    </div>
  );
}

function Obj({
  icon,
  title,
  sub,
  badge,
  color,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  sub: string;
  badge?: string; // selo de aviso (ex.: recompensas para resgatar)
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ '--pp': color } as CSSProperties}
      className="grid min-h-[80px] w-full grid-cols-[60px_minmax(0,1fr)] items-center gap-3.5 border-b-2 border-page-line px-1 py-2.5 text-left hover:bg-page-line/40"
    >
      <span className="size-[58px] text-page-ink">{icon}</span>
      <span className="grid">
        <b className="flex flex-wrap items-center gap-x-2 text-2xl leading-tight font-black">
          {title}
          {badge ? (
            <span
              data-selo
              className="rounded-print bg-stamp px-1.5 py-0.5 text-small font-bold text-on-stamp animate-[stampIn_.35s_ease-out]"
            >
              {badge}
            </span>
          ) : null}
        </b>
        <small className="text-body text-page-ink-2">{sub}</small>
      </span>
    </button>
  );
}

function FirstTime() {
  const k = KINGS[S.kingPick];
  return (
    <div data-screen className={`${WRAP} grid justify-items-center gap-4 text-center`}>
      <ol className="m-0 flex list-none flex-wrap justify-center gap-2 p-0 text-small font-bold">
        {['Escolha o rei', 'Abra os pacotes', 'Jogue'].map((s, i) => (
          <li
            key={s}
            className={`rounded-print border-[1.5px] px-2.5 py-1 ${i === 0 ? 'border-page-ink bg-page-ink text-page' : 'border-page-line text-page-ink-2'}`}
          >
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      <h1 className="m-0 font-display text-[clamp(52px,9vw,96px)] leading-[0.95] font-black">
        Falência
        <small className="block text-[clamp(16px,2.4vw,24px)] font-bold text-page-ink-2">
          Roguelike de goblins
        </small>
      </h1>
      <p className="m-0 max-w-[560px] text-page-ink-2">
        Chegue mais perto do monstro que o rival, crave para roubar cartas e atravesse as Terras
        distantes até o Trono.
      </p>
      <KingPicker />
      <button
        type="button"
        className={`${STAMP} min-h-14 max-w-full px-7 text-xl text-balance`}
        onClick={() => A.newGame()}
      >
        Começar com {k.nome}
      </button>
      <p className="m-0 text-small text-page-ink-2">Use as setas ou ← → para trocar de rei.</p>
    </div>
  );
}
