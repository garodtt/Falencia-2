import type { ReactNode } from 'react';
import { COR, RAR } from '../game/data/base.ts';
import { ICONS, Icon } from '../app/components/Icon.tsx';
import { Coin } from '../app/components/Coin.tsx';
import { Xilo } from '../app/components/Xilo.tsx';
import { CardBack } from '../app/components/cards/CardBack.tsx';
import { NovoCard } from '../app/overlays/NovoCard.tsx';
import { Maestria } from '../app/components/Maestria.tsx';
import { VERSOS } from '../game/data/conquistas.ts';
import { GobCard } from '../app/components/cards/GobCard.tsx';
import { MonsterCard } from '../app/components/cards/MonsterCard.tsx';
import { ChaosCard, ItemCard, MagicCard } from '../app/components/cards/TextCard.tsx';
import { ItemTip } from '../app/components/tips/ItemTip.tsx';
import { TooltipProvider } from '../app/components/tooltip/Tooltip.tsx';
import { INK, MAGIC, PAPER, STAMP } from '../app/components/variants.ts';
import type { Card } from '../game/types.ts';
import { CENAS } from './scenes.ts';
import { AvisoDados } from '../app/components/AvisoDados.tsx';
import { ContaNuvem } from '../app/components/ContaNuvem.tsx';
import { TemaMenu } from '../app/components/TemaMenu.tsx';
import { CapaPicker } from '../app/components/CapaPicker.tsx';
import { EspolioView } from '../app/components/EspolioView.tsx';
import { FeiraBalcao } from '../app/components/FeiraBalcao.tsx';
import { FeiraPack } from '../app/components/FeiraPack.tsx';
import { ForjaFerramentas } from '../app/components/ForjaFerramentas.tsx';
import { CBK } from '../game/data/baralho.ts';
import { S } from '../game/state.ts';

// cartas fixas (não sorteiam): uma de cada raridade e território, com Magias variadas
const G = (id: string, v: number, c: number, r: number, xt: number, mg: string[] = []): Card => ({
  id,
  v,
  c,
  r,
  xt,
  mg,
});
const CARTAS: Card[] = [
  G('s1', 1, 0, 0, 0),
  G('s2', 7, 1, 1, 32, []),
  G('s3', 12, 2, 2, 1 | 4, ['forca']),
  G('s4', 16, 3, 3, 2 | 16, ['mira', 'tocha']),
  G('s5', 20, 0, 4, 1 | 4, ['camaleao', 'gemeo', 'dragao']),
];

// v25: o pacote da Feira e o Espólio leem a tela (S); no sandbox, com cartas fixas
S.feira = { k: 'terr', cards: CARTAS, keep: ['s3'] };
S.espolio = { opts: CARTAS.slice(1, 4), boss: 1 };

function Sec({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="grid gap-3 border-t-2 border-line pt-4">
      <h2 className="m-0 text-title font-black">{title}</h2>
      {children}
    </section>
  );
}

const TOKENS = [
  'page',
  'page-ink',
  'page-ink-2',
  'page-line',
  'top',
  'table',
  'table-2',
  'table-frame',
  'back',
  'paper',
  'paper-2',
  'ink',
  'ink-2',
  'muted',
  'stamp',
  'good',
  'magic',
  'magic-paper',
  'chaos-paper',
  'item-paper',
  'boss-paper',
  'terr-0',
  'terr-1',
  'terr-2',
  'terr-3',
  'gold',
  'copper',
];

// #/sandbox: tudo que o jogo tem de visual, com os componentes de verdade
export function Sandbox() {
  return (
    <TooltipProvider>
      <div className="mx-auto grid max-w-[1200px] gap-6 px-safe py-6">
        <header className="grid gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="m-0 font-display text-5xl leading-none font-black">Sandbox</h1>
            <TemaMenu className={PAPER} />
            <span className="text-small text-page-ink-2">
              o fundo escolhido vale também para as cenas (recarregue)
            </span>
          </div>
          <nav className="flex flex-wrap gap-3 text-small font-bold underline">
            {[
              ['cartas', 'Cartas'],
              ['baralho', 'Baralho'],
              ['mesa', 'Mesa'],
              ['pecas', 'Peças'],
              ['tokens', 'Tokens'],
            ].map(([id, n]) => (
              <a
                key={id}
                href={`#/sandbox`}
                onClick={(e) => (e.preventDefault(), document.getElementById(id)?.scrollIntoView())}
              >
                {n}
              </a>
            ))}
          </nav>
        </header>

        <Sec id="cartas" title="Cartas">
          <p className="m-0 text-small">
            Goblin: número, raridade (losangos coloridos), slots de Magia (losangos no canto),
            retrato e características (rodapé). Passe o mouse para ver o balão.
          </p>
          {[56, 84, 120].map((w) => (
            <div
              key={w}
              className="flex flex-wrap items-end gap-3"
              style={{ ['--cw' as string]: `${w}px` }}
            >
              <span className="w-12 text-note">{w}px</span>
              {CARTAS.map((g) => (
                <GobCard key={g.id} g={g} />
              ))}
              <GobCard g={CARTAS[2]} sel />
              <GobCard g={CARTAS[3]} eff={21} />
              {/* roubado do rival (fica só até o fim da run) */}
              <GobCard g={{ ...CARTAS[1], id: 'roubado', tmp: 1 }} />
            </div>
          ))}
          <div className="flex flex-wrap items-end gap-3 [--cw:110px]">
            <MonsterCard m={{ v: 27, ts: [3], curse: 8 }} awake={false} />
            <MonsterCard m={{ v: 27, ts: [3], curse: 8 }} awake={false} peek />
            <MonsterCard m={{ v: 34, ts: [2, 0], curse: 0 }} awake target={44} />
            <MonsterCard m={{ v: 22, ts: [1], curse: 0 }} awake target={19} />
            <CardBack />
            {Object.keys(VERSOS).map((v) => (
              <CardBack key={v} verso={v} />
            ))}
            <ItemCard k="porrete:2" />
            <ItemCard k="luneta" />
            <ItemCard k="funda:1:3" />
            <ItemCard k="lenco:2" />
            <ItemCard k="dente" />
            <ItemCard k="peixeira" />
            <ItemCard k="peneira:2" />
            <ItemCard k="cartomante:1:2" />
            <ItemCard k="canga:3" />
            <ItemCard k="olhovidro" />
            <ItemCard k="sanfona" />
            <div
              data-sandbox-item-tip
              className="w-[260px] rounded-print border-2 border-line bg-paper text-small text-ink"
            >
              <ItemTip k="chapeu:2" why="Só com o monstro acordado, depois de jogar." />
            </div>
            <ChaosCard k="festa" />
            <ChaosCard k="precocerto" />
            <ChaosCard k="maoboba" />
            <MagicCard k="coringam" />
            <MagicCard k="papagaio" />
            <MagicCard k="coringa" />
            <MagicCard k="crescente" />
            <MagicCard k="tempestade" />
            <MagicCard k="pacto" />
            <MagicCard k="coroa" />
          </div>
          <p className="m-0 text-small">
            Raridades: {RAR.join(', ')}. Territórios: {COR.join(', ')}.
          </p>
        </Sec>

        <Sec id="baralho" title="Baralho">
          <p className="m-0 text-small">
            Carimbos (selo ao lado do número) e marcas de veterano (tracinhos embaixo do número).
          </p>
          <div className="flex flex-wrap items-end gap-3 [--cw:96px]">
            {CBK.map((k, i) => (
              <GobCard key={k} g={{ ...CARTAS[i % 5], id: 'cb' + k, cb: k, mk: i + 1 }} />
            ))}
          </div>
          <FeiraBalcao />
          <FeiraPack />
          <EspolioView />
          <div className="grid gap-2 text-ink">
            <ForjaFerramentas cs={[CARTAS[2]]} />
            <ForjaFerramentas cs={[CARTAS[1], CARTAS[2]]} />
          </div>
          <CapaPicker />
        </Sec>

        <Sec id="mesa" title="Mesa">
          <p className="m-0 text-small">
            Cada cena é uma run real do robô, com sorteio fixo, parada no momento. Desktop
            (1280×720) e celular (390×780).
          </p>
          {CENAS.map((c) => (
            <div key={c.id} className="grid gap-1.5">
              <b>{c.nome}</b>
              <div className="flex flex-wrap items-start gap-3">
                <iframe
                  title={c.nome + ' (desktop)'}
                  src={`#/cena/${c.id}`}
                  className="h-[360px] w-[640px] origin-top-left border-2 border-line bg-page"
                />
                <iframe
                  title={c.nome + ' (celular)'}
                  src={`#/cena/${c.id}`}
                  className="h-[780px] w-[390px] border-2 border-line bg-page"
                />
              </div>
            </div>
          ))}
        </Sec>

        <Sec id="pecas" title="Peças">
          <ContaNuvem />
          <AvisoDados />
          <NovoCard id="caos" solto />
          <div className="grid max-w-[520px] gap-3">
            <Maestria rei={0} xp={15} />
            {/* fim de run que abriu dois andares: a barra enche, carimba e recomeça */}
            <Maestria rei={1} xp={24} antes={8} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={STAMP}>
              Carimbo
            </button>
            <button type="button" className={INK}>
              Tinta
            </button>
            <button type="button" className={PAPER}>
              Papel
            </button>
            <button type="button" className={MAGIC}>
              Magia
            </button>
            <button type="button" className={INK} disabled>
              Desabilitado
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {Object.keys(ICONS).map((k) => (
              <span key={k} className="inline-flex items-center gap-1 text-note">
                <Icon name={k} className="size-6" />
                {k}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Coin /> ouro <Coin run /> cobre
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="size-16 border-2 border-line bg-paper p-1 [--pp:var(--color-paper)]"
              >
                <Xilo seed={'rei' + i} tr={[2, 16, 4, 32][i]} crown />
              </span>
            ))}
          </div>
        </Sec>

        <Sec id="tokens" title="Tokens">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2">
            {TOKENS.map((t) => (
              <div key={t} className="grid gap-1 text-note">
                <span
                  className="h-10 border-2 border-line"
                  style={{ background: `var(--color-${t})` }}
                />
                {t}
              </div>
            ))}
          </div>
        </Sec>
      </div>
    </TooltipProvider>
  );
}
