import { Popover } from 'radix-ui';
import { useState } from 'react';
import { A } from '../../game/actions.ts';
import { IT, icg } from '../../game/data/itens.ts';
import { bolsaCap } from '../../game/meta.ts';
import { R } from '../../game/state.ts';
import { Icon } from '../components/Icon.tsx';
import { whenIcon } from '../components/cards/TextCard.tsx';
import { ItemTip } from '../components/tips/ItemTip.tsx';
import { Tooltip } from '../components/tooltip/Tooltip.tsx';
import { BolsaLista } from './BolsaLista.tsx';
import { itemAgora, itemPorQue } from './view.ts';

// até quantos itens a Bolsa fica toda à vista na barra; passando disso, a barra mostra só
// atalhos do que dá para usar agora e o resto fica no painel do botão
const A_VISTA = 4;
const ATALHOS = 3;

// A Bolsa na barra de ações: o botão abre a Bolsa inteira (com o texto de cada item); do lado,
// os itens à vista (todos, se forem poucos; senão só os que dá para usar agora, e no celular
// nenhum: o selo "agora" do botão já avisa).
export function Bolsa() {
  const [aberta, setAberta] = useState(false);
  const n = R.items.length;
  const todos = R.items.map((_, i) => i);
  const agora = todos.filter((i) => itemAgora(R.items[i]));
  const muitos = n > A_VISTA;
  const vista = muitos ? agora.slice(0, ATALHOS) : todos;
  const fora = n - vista.length;
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <Popover.Root open={aberta} onOpenChange={setAberta}>
        <Popover.Trigger
          data-bolsa
          aria-label="Bolsa"
          className="inline-flex min-h-8 items-center gap-1.5 rounded-print border-2 border-page-line px-2 text-small font-bold text-page-ink data-[state=open]:bg-paper-2"
        >
          <Icon name="bag" /> <span className="max-sm:hidden">Bolsa</span> {n}/{bolsaCap()}
          {muitos && agora.length ? (
            <span className="rounded-print bg-stamp px-1 text-note text-on-stamp">
              {agora.length}
              <span className="max-sm:hidden"> agora</span>
            </span>
          ) : null}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            side="top"
            sideOffset={8}
            collisionPadding={8}
            className="z-modal max-h-[min(70dvh,560px)] w-[min(94vw,760px)] overflow-y-auto rounded-print border-2 border-line bg-paper p-3 text-ink"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <b className="inline-flex items-center gap-1.5 text-md">
                <Icon name="bag" /> Bolsa {n}/{bolsaCap()}
              </b>
              <Popover.Close className="rounded-print px-2 text-small font-bold text-ink-2">
                Fechar
              </Popover.Close>
            </div>
            <BolsaLista onUsar={() => setAberta(false)} />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {vista.map((i) => {
        const k = R.items[i],
          it = IT(k),
          ok = itemAgora(k);
        return (
          // aria-disabled (e não disabled) para o balão abrir mesmo quando não dá para usar
          <Tooltip key={i} content={() => <ItemTip k={k} why={itemPorQue(k)} />}>
            <button
              type="button"
              data-item={k}
              aria-disabled={!ok}
              onClick={ok ? () => A.item(String(i)) : undefined}
              className={`inline-flex min-h-8 items-center gap-1 print rounded-print border-2 border-line bg-item-paper px-2 text-small font-bold text-ink aria-disabled:opacity-45 ${it.rare ? 'outline-2 outline-stamp' : ''} ${muitos ? 'max-sm:hidden' : ''}`}
            >
              <Icon name={whenIcon(it.w)} />
              {it.n}
              {icg(k) ? <span className="font-normal">({icg(k)})</span> : null}
            </button>
          </Tooltip>
        );
      })}
      {muitos && fora ? (
        <button
          type="button"
          data-bolsa-mais
          className="min-h-8 rounded-print px-1.5 text-small font-bold text-page-ink-2 underline max-sm:hidden"
          onClick={() => setAberta(true)}
        >
          +{fora} na Bolsa
        </button>
      ) : null}
      {!n ? <span className="text-small text-page-ink-2">vazia</span> : null}
    </div>
  );
}
