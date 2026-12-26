import { useState } from 'react';
import { A } from '../../game/actions.ts';
import { desbloqueado } from '../../game/cards.ts';
import { FORJA } from '../../game/data/base.ts';
import { IK, ITEMS, ITENS_BASE } from '../../game/data/itens.ts';
import { equipSlots } from '../../game/meta.ts';
import { MIS, cleanKit } from '../../game/missoes.ts';
import { M } from '../../game/state.ts';
import { BackHead } from '../components/BackHead.tsx';
import { Icon } from '../components/Icon.tsx';
import { ItemCard } from '../components/cards/TextCard.tsx';
import { BOX, INK, MAGIC, PAPER, WRAP } from '../components/variants.ts';

type Filtro = 'todos' | 'bolsa' | 'equip' | 'maldito' | 'lendario' | 'falta';
const FILTROS: [Filtro, string][] = [
  ['todos', 'Todos'],
  ['bolsa', 'De usar'],
  ['equip', 'Equipáveis'],
  ['maldito', 'Amaldiçoados'],
  ['lendario', 'Lendários'],
  ['falta', 'Faltam'],
];
const passa = (k: string, f: Filtro) => {
  const it = ITEMS[k];
  if (f === 'bolsa') return it.tipo !== 'equip';
  if (f === 'equip') return it.tipo === 'equip';
  if (f === 'maldito') return !!it.maldito;
  if (f === 'lendario') return it.rare === 2;
  if (f === 'falta') return !desbloqueado(k);
  return true;
};

// como conseguir um item ainda bloqueado
function comoConseguir(k: string) {
  const m = MIS.find((x) => x.it === k);
  if (m) return `Missão: ${m.n} (${m.d})`;
  if (ITEMS[k].rare === 2) return 'Espólio de chefe complexo.';
  return 'Espólio de chefe: 35% nos chefes, sempre nos complexos.';
}

// Arsenal: a coleção de itens. Desbloquear faz o item aparecer nas lojas, baús e recompensas; os
// equipáveis escolhidos aqui começam a run nas vagas; a forja sobe o nível.
export function Arsenal() {
  cleanKit();
  const [f, setF] = useState<Filtro>('todos');
  const todos = IK.slice().sort(
    (a, b) =>
      Number(desbloqueado(b)) - Number(desbloqueado(a)) ||
      (ITEMS[a].rare || 0) - (ITEMS[b].rare || 0) ||
      ITEMS[a].n.localeCompare(ITEMS[b].n),
  );
  const tem = todos.filter(desbloqueado).length;
  const lista = todos.filter((k) => passa(k, f));
  const done = MIS.filter((m) => M.mis[m.id]).length;
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <BackHead title="Arsenal" />
      <p className="m-0 text-page-ink-2">
        A sua coleção de itens: {tem} de {todos.length} desbloqueados. Um item desbloqueado passa a
        aparecer nas lojas do caminho, nos baús e nas recompensas. Os equipáveis você escolhe aqui
        para começar a run. A forja faz o item aparecer num nível mais alto.
      </p>
      <div data-equip-kit className={`${BOX} grid gap-3 p-4`}>
        <b className="flex items-center gap-2">
          <Icon name="bag" /> Equipáveis da próxima run: {M.kit.length}/{equipSlots()}
        </b>
        <div className="flex flex-wrap gap-3 [--cw:112px]">
          {M.kit.length ? (
            M.kit.map((k) => (
              <div key={k} className="grid justify-items-center gap-1.5">
                <ItemCard k={(M.forja || {})[k] > 1 ? `${k}:${M.forja![k]}` : k} />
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
            <span className="text-small text-muted">
              Nenhum. Escolha um equipável desbloqueado abaixo.
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar itens">
        {FILTROS.map(([id, nome]) => (
          <button
            key={id}
            type="button"
            aria-pressed={f === id}
            className={`${f === id ? INK : PAPER} min-h-8 text-small`}
            onClick={() => setF(id)}
          >
            {nome}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3.5 [--cw:112px]">
        {lista.map((k) => {
          const ok = desbloqueado(k);
          const it = ITEMS[k];
          const l = (M.forja || {})[k] || 1;
          const max = it.lv?.length || 1;
          return (
            <div
              key={k}
              data-item-arsenal={k}
              data-bloqueado={ok ? undefined : ''}
              className="grid w-[136px] content-start justify-items-center gap-1.5"
            >
              <div className={ok ? '' : 'opacity-40 grayscale'}>
                <ItemCard k={l > 1 ? `${k}:${l}` : k} />
              </div>
              {ok ? (
                <>
                  <span className="text-note text-page-ink-2">
                    {ITENS_BASE.includes(k) ? 'Básico' : 'Desbloqueado'}
                    {max > 1 ? ` · Nv${l}` : ''}
                  </span>
                  {it.tipo === 'equip' ? (
                    <button
                      type="button"
                      className={`${INK} min-h-8 text-small`}
                      disabled={M.kit.includes(k) || M.kit.length >= equipSlots()}
                      onClick={() => A.kitAdd(k)}
                    >
                      {M.kit.includes(k) ? 'Na vaga' : 'Levar'}
                    </button>
                  ) : null}
                  {max > 1 && l < max ? (
                    <button
                      type="button"
                      className={`${MAGIC} min-h-8 text-note`}
                      disabled={M.ouro < FORJA[l]}
                      onClick={() => A.forja(k)}
                    >
                      Forjar Nv{l + 1} · {FORJA[l]} ouro
                    </button>
                  ) : null}
                </>
              ) : (
                <span className="text-center text-note text-page-ink-2">
                  <Icon name="lock" /> {comoConseguir(k)}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <h3 className="m-0 text-xl font-black">
        Missões ({done}/{MIS.length})
      </h3>
      <p className="m-0 text-small text-page-ink-2">
        Cada missão cumprida desbloqueia um item. Se ele já estava desbloqueado, ganha um nível de
        forja. Chefes também desbloqueiam: 35% de chance nos chefes e sempre nos complexos.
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
                {ITEMS[m.it].n}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
