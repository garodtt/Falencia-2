import { A } from '../../game/actions.ts';
import { IT, icg, itemTxt } from '../../game/data/itens.ts';
import { R } from '../../game/state.ts';
import { Icon } from '../components/Icon.tsx';
import { whenIcon } from '../components/cards/TextCard.tsx';
import { itemAgora } from './view.ts';

// a ordem dos grupos da Bolsa: o que dá para usar agora vem primeiro
const GRUPOS: [string, (k: string) => boolean][] = [
  ['Dá para usar agora', itemAgora],
  ['Antes de jogar (monstro dormindo)', (k) => IT(k).w === 'D'],
  ['Depois de jogar (monstro acordado)', (k) => IT(k).w === 'A'],
  ['Antes da partida (na aposta)', (k) => IT(k).w === 'P'],
  ['Equipáveis guardados (só valem equipados)', (k) => IT(k).tipo === 'equip'],
  ['Agem sozinhos', () => true],
];

// A Bolsa inteira, com o texto de cada item à vista, separada pelo momento de usar.
// Na mesa ela abre no botão da Bolsa; `onUsar` fecha o painel antes de usar o item.
export function BolsaLista({ onUsar }: { onUsar?: () => void }) {
  const resta = R.items.map((_, i) => i);
  const grupos = GRUPOS.map(([nome, f]) => {
    const is = resta.filter((i) => f(R.items[i]));
    for (const i of is) resta.splice(resta.indexOf(i), 1);
    return [nome, is] as const;
  }).filter(([, is]) => is.length);
  if (!grupos.length) return <p className="text-small text-ink-2">A Bolsa está vazia.</p>;
  return (
    <div data-bolsa-lista className="grid gap-3">
      {grupos.map(([nome, is]) => (
        <section key={nome} className="grid gap-1.5">
          <h3 className="text-small font-bold text-ink-2">
            {nome} ({is.length})
          </h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-1.5">
            {is.map((i) => {
              const k = R.items[i],
                it = IT(k),
                ok = itemAgora(k);
              return (
                <button
                  key={i}
                  type="button"
                  data-item={k}
                  aria-disabled={!ok}
                  onClick={
                    ok
                      ? () => {
                          onUsar?.();
                          A.item(String(i));
                        }
                      : undefined
                  }
                  className={`grid content-start gap-0.5 print rounded-print border-2 border-line bg-item-paper px-2 py-1.5 text-left text-ink aria-disabled:cursor-default aria-disabled:opacity-60 ${it.rare === 2 ? 'outline-2 outline-gold' : it.rare || it.maldito ? 'outline-2 outline-stamp' : ''}`}
                >
                  <span className="inline-flex items-center gap-1 text-small font-bold">
                    <Icon name={whenIcon(it.w)} />
                    {it.n}
                    {icg(k) ? <span className="font-normal">({icg(k)})</span> : null}
                  </span>
                  <span className="text-note leading-snug">{itemTxt(k)}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
