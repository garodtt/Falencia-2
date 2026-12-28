import { A } from '../../game/actions.ts';
import { IT } from '../../game/data/itens.ts';
import { deckOf, slotsOf } from '../../game/cards.ts';
import { equipSlots } from '../../game/meta.ts';
import { cleanKit } from '../../game/missoes.ts';
import { M } from '../../game/state.ts';
import { BackHead } from '../components/BackHead.tsx';
import { CapaPicker } from '../components/CapaPicker.tsx';
import { ItemTip } from '../components/tips/ItemTip.tsx';
import { Tooltip } from '../components/tooltip/Tooltip.tsx';
import { Icon } from '../components/Icon.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { BOX, MAGIC, PAPER, STAMP, WRAP } from '../components/variants.ts';

// Preparar run: equipar Magias nos goblins com slot, predefinições e a Bolsa
export function Prepare() {
  const deck = deckOf().sort((a, b) => b.r - a.r || a.v - b.v);
  const np = 1 + M.up.presets;
  const withSlots = deck.filter((g) => slotsOf(g)).length;
  cleanKit();
  return (
    <div data-screen className={`${WRAP} grid gap-3`}>
      <BackHead title="Preparar run" />
      <p className="m-0 text-page-ink-2">
        Clique num goblin com slots (os losangos no canto) para equipar Magias do Livro. Quando a
        run acabar, todas voltam para o Livro.
        {withSlots
          ? ''
          : ' Nenhum goblin do baralho tem slot ainda: Escassos ou melhores vêm da Feira, do Espólio e dos pacotes dos chefes.'}
      </p>
      <CapaPicker />
      <div className={`${BOX} grid gap-2 p-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <b>Predefinições</b>
          <button
            type="button"
            className={`${PAPER} min-h-8 text-small`}
            onClick={() => A.clearEquip()}
          >
            Tirar todas
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          {Array.from({ length: np }, (_, i) => (
            <span key={i} className="flex gap-1">
              <button
                type="button"
                className={`${PAPER} min-h-8 text-small`}
                onClick={() => A.savePreset(String(i))}
              >
                Salvar {i + 1}
              </button>
              <button
                type="button"
                className={`${MAGIC} min-h-8 text-small`}
                disabled={!M.presets[i]}
                onClick={() => A.loadPreset(String(i))}
              >
                Carregar {i + 1}
              </button>
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5 [--cw:84px]">
        {deck.map((g) => (
          <GobCard
            key={g.id}
            g={g}
            mg={M.equip[g.id] || []}
            dim={withSlots > 0 && !slotsOf(g)}
            onClick={slotsOf(g) ? () => A.equipPick(g.id) : undefined}
          />
        ))}
      </div>
      <div className={`${BOX} grid gap-1.5 p-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <b className="flex items-center gap-2">
            <Icon name="bag" /> Equipáveis da run: {M.kit.length}/{equipSlots()}
          </b>
          <button
            type="button"
            className={`${PAPER} min-h-8 text-small`}
            onClick={() => A.go('arsenal')}
          >
            Trocar no Arsenal
          </button>
        </div>
        <span className="flex flex-wrap gap-1.5 text-small text-muted">
          {M.kit.length
            ? M.kit.map((k, i) => (
                <Tooltip key={i} content={() => <ItemTip k={k} />}>
                  <span
                    tabIndex={0}
                    className="print rounded-print border-2 border-line bg-item-paper px-1.5 font-bold text-ink"
                  >
                    {IT(k).n}
                  </span>
                </Tooltip>
              ))
            : 'Nenhum equipável escolhido.'}
        </span>
      </div>
      <p className="m-0">
        <button type="button" className={`${STAMP} px-7 text-xl`} onClick={() => A.start()}>
          <Icon name="swords" /> Começar run
        </button>
      </p>
    </div>
  );
}
