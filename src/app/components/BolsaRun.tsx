import { A } from '../../game/actions.ts';
import { bolsaCap } from '../../game/meta.ts';
import { R } from '../../game/state.ts';
import { Icon } from './Icon.tsx';
import { ItemCard } from './cards/TextCard.tsx';
import { PAPER } from './variants.ts';

// A Bolsa da run fora da mesa: os itens que você carrega, cada um com o botão de descartar,
// para abrir vaga e trocar por outro.
export function BolsaRun() {
  const cap = bolsaCap();
  const full = R.items.length >= cap;
  return (
    <section data-bolsa className="grid gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <b className="inline-flex items-center gap-1.5 text-md">
          <Icon name="bag" /> Sua Bolsa · {R.items.length}/{cap}
        </b>
        <span className="text-small text-page-ink-2">
          {full
            ? 'Cheia: descarte um item para comprar ou ganhar outro.'
            : 'Descartar joga o item fora de vez.'}
        </span>
      </div>
      {R.items.length ? (
        <div className="flex flex-wrap gap-4 [--cw:96px]">
          {R.items.map((k, i) => (
            <div key={i} className="grid justify-items-center gap-1.5">
              <ItemCard k={k} />
              <button
                type="button"
                data-drop={i}
                className={`${PAPER} min-h-8 text-small`}
                onClick={() => A.dropIt(String(i))}
              >
                Descartar
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="m-0 text-small text-page-ink-2">Vazia.</p>
      )}
    </section>
  );
}
