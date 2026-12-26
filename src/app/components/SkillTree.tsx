import { A } from '../../game/actions.ts';
import {
  NODE,
  exBy,
  lvOf,
  maxOf,
  priceOf,
  refundOf,
  reqName,
  reqOk,
  reqPass,
  sellBlock,
  tierPts,
  treePts,
  xpPede,
  xpRei,
} from '../../game/meta.ts';
import { KSK } from '../../game/data/arvores.ts';
import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { M, S } from '../../game/state.ts';
import { INK, PAPER } from './variants.ts';

// estado de um nó: comprado, parcial, disponível, bloqueado (pelo par final) ou trancado
function nodeObj(id: string) {
  const n = NODE(id);
  const cur = lvOf(id),
    max = maxOf(id);
  const blocked = exBy(id);
  const open = reqOk(id) && !blocked;
  return {
    own: cur >= max,
    cur,
    max,
    blocked,
    open,
    canUp: open && cur < max,
    price: cur < max ? priceOf(id) : 0,
    reqTxt: [
      tierPts(id) ? `${tierPts(id)} pontos nesta árvore (você tem ${treePts(id) - cur})` : '',
      xpPede(id) ? `maestria ${xpPede(id)} (você tem ${xpRei(KSK[id].k!)})` : '',
      n.req ? n.req.map(reqName).join(' e ') : '',
      n.reqAny ? n.reqAny.map(reqName).join(' ou ') : '',
    ]
      .filter(Boolean)
      .join(' · '),
  };
}

export interface TreeOpts {
  cols?: number;
  tier?: (id: string) => number;
  col?: (id: string) => number;
  reqs?: (id: string) => string[];
  tierName?: (t: number) => string;
  ramos?: string[]; // v22: nome de cada coluna (ramo)
}

// nome do andar: quantos pontos ele pede e se é o final
function andar(ids: string[], t: number) {
  const um = ids.find((id) => (NODE(id).tier || 1) === t);
  const pts = um ? tierPts(um) : 0;
  const xp = um ? xpPede(um) : 0;
  const fim = ids.filter((id) => (NODE(id).tier || 1) === t).every((id) => NODE(id).ex);
  return (
    (fim ? 'Final · escolha 1 de 2' : `Andar ${t}`) +
    (pts ? ` · pede ${pts} pontos aqui` : '') +
    (xp ? ` · pede maestria ${xp}` : '')
  );
}

// v22: cor de cada ramo (papel dos territórios, com print)
const RAMO_BG = ['bg-terr-0', 'bg-terr-1', 'bg-terr-2', 'bg-terr-3'];

// A árvore: nós em linhas por nível, ligados por curvas (verde = requisito cumprido; tracejado =
// final, escolha 1 de 2). Ao lado, o detalhe do nó escolhido com o botão de comprar.
export function SkillTree({ ids, opt = {} }: { ids: string[]; opt?: TreeOpts }) {
  const nodes = ids.map((id) => {
    const n = NODE(id);
    return {
      id,
      n,
      o: nodeObj(id),
      tier: opt.tier ? opt.tier(id) : n.tier!,
      col: opt.col ? opt.col(id) : n.col!,
      x: 0,
      y: 0,
    };
  });
  // só as colunas usadas (a árvore de território usa 2): elas se espalham pela largura toda
  const usadas = [...new Set(nodes.map((x) => x.col))].sort((a, b) => a - b);
  nodes.forEach((x) => (x.col = usadas.indexOf(x.col)));
  const cols = opt.cols || usadas.length;
  const tiers = [...new Set(nodes.map((x) => x.tier))].sort((a, b) => a - b);
  const RH = 150,
    TOP = 30;
  const H = TOP + tiers.length * RH;
  const maxRow = Math.max(...tiers.map((t) => nodes.filter((x) => x.tier === t).length));
  const cell: Record<string, typeof nodes> = {};
  nodes.forEach((x) => {
    const k = x.tier + ':' + x.col;
    (cell[k] = cell[k] || []).push(x);
  });
  nodes.forEach((x) => {
    const g = cell[x.tier + ':' + x.col];
    const j = g.indexOf(x);
    x.x = ((x.col + (j + 0.5) / g.length) / cols) * 100;
    x.y = TOP + tiers.indexOf(x.tier) * RH + 8;
  });
  tiers.forEach((t) => {
    const row = nodes.filter((x) => x.tier === t);
    if (row.every((x) => x.n.ex)) row.forEach((x, i) => (x.x = ((i + 1) / (row.length + 1)) * 100));
  });
  const by: Record<string, (typeof nodes)[number]> = {};
  nodes.forEach((x) => (by[x.id] = x));
  const links: {
    a: (typeof nodes)[number];
    b: (typeof nodes)[number];
    ok: boolean;
    dash: boolean;
  }[] = [];
  nodes.forEach((x) => {
    const reqs = opt.reqs ? opt.reqs(x.id) : [...(x.n.req || []), ...(x.n.reqAny || [])];
    reqs.forEach((r) => {
      const p = by[String(r).split(':')[0]];
      if (p) links.push({ a: p, b: x, ok: reqPass(String(r)), dash: !!x.n.reqAny });
    });
  });
  const sel = S.treeSel && by[S.treeSel] ? S.treeSel : null;
  const spent = ids.some((id) => lvOf(id) > 0);
  // v22: aproximar e arrastar (só da tela)
  const [zoom, setZoom] = useState(1);
  const vp = useRef<HTMLDivElement>(null);
  const arr = useRef<{ x: number; y: number; l: number; t: number; mov: boolean } | null>(null);
  const baixo = (e: PointerEvent<HTMLDivElement>) => {
    if (!vp.current || e.button !== 0) return;
    arr.current = {
      x: e.clientX,
      y: e.clientY,
      l: vp.current.scrollLeft,
      t: vp.current.scrollTop,
      mov: false,
    };
  };
  const mexe = (e: PointerEvent<HTMLDivElement>) => {
    const a = arr.current;
    if (!a || !vp.current) return;
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    if (!a.mov && Math.abs(dx) + Math.abs(dy) < 6) return;
    a.mov = true;
    vp.current.scrollLeft = a.l - dx;
    vp.current.scrollTop = a.t - dy;
  };
  const solta = () => {
    arr.current = null;
  };
  const W = Math.max(cols * 170, maxRow * 112);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_280px] items-start gap-3.5 narrow:grid-cols-1">
      <div className="grid gap-2">
        {spent ? (
          <div className="flex flex-wrap items-center justify-end gap-2 text-small text-page-ink-2">
            <span>Quer testar outro caminho? Os pontos voltam com o ouro todo.</span>
            <button
              type="button"
              data-sell-tree
              className={`${PAPER} text-small`}
              onClick={() => A.sellTree(ids.join(','))}
            >
              Devolver todos os pontos
            </button>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2 text-small text-page-ink-2">
          <span>Arraste para andar pela árvore.</span>
          <button
            type="button"
            className={`${PAPER} min-h-8 px-2 text-small`}
            aria-label="Afastar"
            onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}
          >
            −
          </button>
          <span data-zoom>{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className={`${PAPER} min-h-8 px-2 text-small`}
            aria-label="Aproximar"
            onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
          >
            +
          </button>
          <button
            type="button"
            className={`${PAPER} min-h-8 px-2 text-small`}
            onClick={() => setZoom(1)}
          >
            Tamanho normal
          </button>
        </div>
        <div
          ref={vp}
          data-arvore
          onPointerDown={baixo}
          onPointerMove={mexe}
          onPointerUp={solta}
          onPointerLeave={solta}
          onClickCapture={(e) => {
            if (arr.current && arr.current.mov) e.stopPropagation();
          }}
          className="max-h-[78vh] cursor-grab touch-pan-y overflow-auto rounded-print border-2 border-line bg-paper text-ink select-none active:cursor-grabbing"
        >
          <div style={{ width: `max(100%, ${W * zoom}px)`, height: (H + 50) * zoom }}>
            <div
              className="relative origin-top-left"
              style={{
                height: H + 50,
                width: `max(${100 / zoom}%, ${W}px)`,
                transform: `scale(${zoom})`,
              }}
            >
              {opt.ramos ? (
                <div className="absolute inset-x-0 top-0 bottom-0 flex">
                  {usadas.map((c) => (
                    <div
                      key={c}
                      data-ramo={opt.ramos![c] || ''}
                      className={`print flex-1 border-r border-line/40 ${RAMO_BG[c % 4]} opacity-35`}
                    >
                      <span className="sr-only">{opt.ramos![c]}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {opt.ramos ? (
                <div className="absolute inset-x-0 top-0 z-1 flex">
                  {usadas.map((c) => (
                    <span
                      key={c}
                      className="flex-1 text-center font-display text-small font-black tracking-wide text-ink"
                    >
                      {opt.ramos![c] || ''}
                    </span>
                  ))}
                </div>
              ) : null}
              <svg
                viewBox={`0 0 1000 ${H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                {links.map((l, i) => (
                  <path
                    key={i}
                    d={`M${l.a.x * 10} ${l.a.y + 34} C${l.a.x * 10} ${(l.a.y + l.b.y) / 2 + 34},${l.b.x * 10} ${(l.a.y + l.b.y) / 2 + 34},${l.b.x * 10} ${l.b.y + 30}`}
                    fill="none"
                    className={l.ok ? 'stroke-good' : 'stroke-muted'}
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray={l.dash ? '6 5' : undefined}
                    opacity={l.ok ? 0.9 : 0.6}
                  />
                ))}
              </svg>
              {tiers.map((t, i) => (
                <span
                  key={t}
                  className="absolute left-2 z-1 rounded-print bg-paper px-1 text-note font-bold text-ink-2"
                  style={{ top: TOP + i * RH - 24 }}
                >
                  {opt.tierName ? opt.tierName(t) : andar(ids, t)}
                </span>
              ))}
              {nodes.map((x) => {
                const o = x.o;
                const st = o.own
                  ? 'own'
                  : o.blocked
                    ? 'ex'
                    : o.cur > 0
                      ? 'part'
                      : o.open
                        ? 'open'
                        : 'lock';
                const ini =
                  x.n.n
                    .split(/\s+/)
                    .filter((w) => w.length > 2)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase() || x.n.n[0];
                return (
                  <button
                    key={x.id}
                    type="button"
                    data-node={x.id}
                    data-state={st}
                    title={x.n.n}
                    onClick={() => A.treeSel(x.id)}
                    className={`absolute grid w-[120px] -translate-x-1/2 justify-items-center gap-1 text-center ${st === 'ex' || st === 'lock' ? 'opacity-55' : ''}`}
                    style={{ left: `${x.x}%`, top: x.y }}
                  >
                    <span
                      className={`grid size-[52px] place-items-center rounded-full border-2 text-lg font-black ${
                        st === 'own'
                          ? 'border-line bg-ink text-paper'
                          : st === 'part'
                            ? 'print border-line bg-done'
                            : st === 'open'
                              ? 'border-stamp bg-paper text-stamp'
                              : 'border-line bg-paper'
                      } ${sel === x.id ? 'outline-3 outline-offset-2 outline-stamp' : ''} ${x.n.chave ? 'ring-3 ring-stamp' : ''}`}
                    >
                      {o.own ? '✓' : ini}
                    </span>
                    <span className="text-note leading-tight font-bold">{x.n.n}</span>
                    {o.max > 1 ? (
                      <span className="flex gap-0.5">
                        {Array.from({ length: o.max }, (_, i) => (
                          <i
                            key={i}
                            className={`block h-1 w-3 ${i < o.cur ? 'bg-ink' : 'bg-ink/20'}`}
                          />
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <NodeSide id={sel} ids={ids} />
    </div>
  );
}

function NodeSide({ id, ids }: { id: string | null; ids: string[] }) {
  const box = 'grid gap-2 rounded-print border-2 border-line bg-paper p-4 text-ink';
  const montado = ids.filter((x) => lvOf(x) > 0);
  if (!id)
    return (
      <div className={box}>
        {montado.length ? (
          <div data-montado className="grid gap-1">
            <b>Montado nesta árvore</b>
            {montado.map((x) => {
              const n = NODE(x);
              const l = lvOf(x);
              return (
                <span key={x} className="text-small">
                  <b>
                    {n.n}
                    {maxOf(x) > 1 ? ` (Nv${l})` : ''}:
                  </b>{' '}
                  {(n.lv || [n.t || ''])[l - 1]}
                </span>
              );
            })}
          </div>
        ) : null}
        <b>Escolha uma habilidade</b>
        <span className="text-small text-muted">
          Clique num nó da árvore para ver o que ele faz em cada nível, o que ele exige e quanto
          custa.
        </span>
        <span className="text-small text-muted">
          Cheio: comprado · Contorno vermelho: disponível · Apagado: bloqueado · Anel vermelho:
          habilidade-chave (forte, com um custo).
        </span>
      </div>
    );
  const n = NODE(id);
  const o = nodeObj(id);
  const lv = n.lv || [n.t || ''];
  return (
    <div className={box}>
      <b className="text-xl font-black">{n.n}</b>
      <span className="text-small text-muted">
        {n.chave ? 'Habilidade-chave · ' : ''}
        {n.tp || 'Melhoria'}
        {o.max > 1 ? ` · ${o.max} níveis` : ''}
      </span>
      {lv.map((x, i) => (
        <span
          key={i}
          className={`rounded-print px-2 py-1 text-small ${i < o.cur ? 'print bg-done' : 'bg-paper-2'}`}
        >
          {o.max > 1 ? <b>{i < o.cur ? '✓' : 'Nv' + (i + 1)} </b> : null}
          {x}
        </span>
      ))}
      {o.blocked ? (
        <span className="text-small text-stamp">Bloqueada: você escolheu {NODE(o.blocked).n}.</span>
      ) : !o.open && !o.own ? (
        <span className="text-small text-ink-2">Requer {o.reqTxt}.</span>
      ) : null}
      {n.ex ? (
        <span className="text-small text-muted">
          Final: escolher esta bloqueia a outra opção para sempre.
        </span>
      ) : null}
      {o.canUp ? (
        <button
          type="button"
          className={INK}
          disabled={M.ouro < o.price}
          onClick={() => A.buyNode(id)}
        >
          {o.cur ? 'Subir para Nv' + (o.cur + 1) : 'Comprar'} · {o.price} ouro
        </button>
      ) : o.own ? (
        <span className="font-bold text-good">Completa</span>
      ) : null}
      {o.cur ? <Sell id={id} cur={o.cur} max={o.max} /> : null}
    </div>
  );
}

// devolver o último nível comprado (o ouro volta inteiro); se não der, diz o porquê
function Sell({ id, cur, max }: { id: string; cur: number; max: number }) {
  const why = sellBlock(id);
  return (
    <>
      <button
        type="button"
        data-sell={id}
        className={PAPER}
        disabled={!!why}
        onClick={() => A.sellNode(id)}
      >
        {max > 1 ? `Devolver o Nv${cur}` : 'Devolver'} · +{refundOf(id)} ouro
      </button>
      {why ? <span className="text-small text-ink-2">{why}</span> : null}
    </>
  );
}
