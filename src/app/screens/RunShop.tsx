import { A } from '../../game/actions.ts';
import { LUNETAS } from '../../game/data/base.ts';
import { bolsaCap } from '../../game/meta.ts';
import { R } from '../../game/state.ts';
import { BolsaRun } from '../components/BolsaRun.tsx';
import { Coin } from '../components/Coin.tsx';
import { Icon } from '../components/Icon.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { ItemCard } from '../components/cards/TextCard.tsx';
import { BOX, H2, INK, WRAP } from '../components/variants.ts';

// Loja do caminho: itens descartáveis na prateleira e tirar goblin do baralho da run
export function RunShop() {
  const s = R.shop!;
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={H2}>Loja do caminho</h2>
        <span className="inline-flex items-center gap-1.5 font-bold">
          <Icon name="bag" /> {R.items.length}/{bolsaCap()} na Bolsa
        </span>
      </div>
      <p className="m-0 text-page-ink-2">
        Itens descartáveis: valem só nesta run. Os fortes ficam mais comuns conforme você avança.
      </p>
      <p data-lunetas className="m-0 text-small text-page-ink-2">
        {(R.lunetas || 0) < LUNETAS ? (
          <>
            A <b className="text-page-ink">Luneta</b> (espiar o monstro) só se compra aqui, uma por
            loja: {R.lunetas || 0} de {LUNETAS} compradas nesta run. Guarde para o momento crítico.
          </>
        ) : (
          <>Você já comprou as {LUNETAS} Lunetas desta run.</>
        )}
      </p>
      <div className="flex flex-wrap justify-center gap-6 rounded-print border-2 border-b-[14px] border-line border-b-table-frame bg-paper px-5 pt-5 text-ink [--cw:118px]">
        {s.its.length ? (
          s.its.map((x, i) => (
            <div
              key={i}
              className="-mb-2 grid justify-items-center gap-2 odd:-rotate-1 even:rotate-1"
            >
              <ItemCard k={x.k} />
              <button
                type="button"
                className={`${INK} relative z-1 min-h-9 text-md`}
                disabled={R.coins < x.p}
                onClick={() => A.buyIt(String(i))}
              >
                {x.free ? (
                  'Grátis'
                ) : (
                  <>
                    <Coin run className="size-4" />
                    {x.p}
                  </>
                )}
              </button>
            </div>
          ))
        ) : (
          <p className="pb-5 text-muted">Esgotado.</p>
        )}
      </div>
      <BolsaRun />
      <details className={`${BOX} p-4`}>
        <summary className="cursor-pointer">
          <b>Tirar um goblin do baralho da run</b> · {s.rem} cobres{' '}
          <span className="text-small text-muted">(ele fica fora até o fim da run)</span>
        </summary>
        <div className="mt-3 flex flex-wrap gap-2 [--cw:72px]">
          {R.deck
            .filter((g) => !g.out)
            .map((g) => (
              <GobCard key={g.uid} g={g} onClick={() => A.remove(g.uid)} />
            ))}
        </div>
      </details>
      <p className="m-0">
        <button type="button" className={`${INK} min-h-[52px] text-md`} onClick={() => A.toBet()}>
          Seguir para a partida {R.n}
        </button>
      </p>
    </div>
  );
}
