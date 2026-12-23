import { A } from '../../game/actions.ts';
import { FORJA } from '../../game/data/base.ts';
import { ITEMS, IT, ib, ilv } from '../../game/data/itens.ts';
import { bolsaCap } from '../../game/meta.ts';
import { MIS, cleanKit, kitCount } from '../../game/missoes.ts';
import { M } from '../../game/state.ts';
import { BackHead } from '../components/BackHead.tsx';
import { Icon } from '../components/Icon.tsx';
import { ItemCard } from '../components/cards/TextCard.tsx';
import { BOX, INK, MAGIC, PAPER, WRAP } from '../components/variants.ts';

// Arsenal: itens permanentes, a Bolsa da próxima run, forja e missões
export function Arsenal() {
  cleanKit();
  const groups: Record<string, number> = {};
  M.ars!.forEach((k) => (groups[k] = (groups[k] || 0) + 1));
  const keys = Object.keys(groups).sort((a, b) => IT(a).n.localeCompare(IT(b).n));
  const done = MIS.filter((m) => M.mis[m.id]).length;
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <BackHead title="Arsenal" />
      <p className="m-0 text-page-ink-2">
        Seus itens permanentes. Escolha quais vão na Bolsa da próxima run. Um item gasto na run
        volta para o Arsenal quando a run acaba. Itens achados durante a run (lojas, vitórias,
        eventos) são descartáveis e somem no fim.
      </p>
      <div className={`${BOX} grid gap-3 p-4`}>
        <b className="flex items-center gap-2">
          <Icon name="bag" /> Bolsa da próxima run: {M.kit.length}/{bolsaCap()}
        </b>
        <div className="flex flex-wrap gap-3 [--cw:112px]">
          {M.kit.length ? (
            M.kit.map((k, i) => (
              <div key={i} className="grid justify-items-center gap-1.5">
                <ItemCard k={k} />
                <button
                  type="button"
                  className={`${PAPER} min-h-8 text-small`}
                  onClick={() => A.kitDel(k)}
                >
                  Tirar
                </button>
              </div>
            ))
          ) : (
            <span className="text-small text-muted">Vazia. Escolha itens abaixo.</span>
          )}
        </div>
      </div>
      <h3 className="m-0 text-xl font-black">Itens no Arsenal ({M.ars!.length})</h3>
      <div className="flex flex-wrap gap-3.5 [--cw:112px]">
        {keys.map((k) => {
          const l = ilv(k),
            b = ib(k);
          const free = groups[k] - kitCount(k);
          return (
            <div key={k} className="grid justify-items-center gap-1.5">
              <ItemCard k={k} />
              <span className="text-small text-page-ink-2">
                {groups[k]}× · {free} livre(s)
              </span>
              <button
                type="button"
                className={`${INK} min-h-8 text-small`}
                disabled={!(free > 0 && M.kit.length < bolsaCap())}
                onClick={() => A.kitAdd(k)}
              >
                Levar
              </button>
              {ITEMS[b].lv && l < 3 ? (
                <button
                  type="button"
                  className={`${MAGIC} min-h-8 text-note`}
                  disabled={M.ouro < FORJA[l]}
                  onClick={() => A.forja(k)}
                >
                  Forjar Nv{l + 1} · {FORJA[l]} ouro
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      <h3 className="m-0 text-xl font-black">
        Missões ({done}/{MIS.length})
      </h3>
      <p className="m-0 text-small text-page-ink-2">
        Cada missão cumprida dá um item permanente. Chefes também podem deixar itens: 35% de chance
        nos chefes e item garantido nos chefes complexos.
      </p>
      <div className="grid border-t-2 border-page-line">
        {MIS.slice()
          .sort((a, b) => (M.mis[a.id] ? 1 : 0) - (M.mis[b.id] ? 1 : 0))
          .map((m) => (
            <div
              key={m.id}
              className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 border-b-[1.5px] border-page-line py-2"
            >
              <span
                className={`grid size-6 place-items-center rounded-print font-black text-paper inset-ring-2 inset-ring-page-line ${M.mis[m.id] ? 'bg-good' : ''}`}
              >
                {M.mis[m.id] ? '✓' : ''}
              </span>
              <div className="grid">
                <b className="text-md">{m.n}</b>
                <span className="text-small text-page-ink-2">{m.d}</span>
              </div>
              <span
                className={`rounded-print px-2 py-0.5 text-note font-bold whitespace-nowrap inset-ring-[1.5px] ${ITEMS[m.it].rare ? 'text-stamp inset-ring-stamp' : 'inset-ring-page-line'}`}
              >
                {IT(m.it).n}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
