import { IT, itemTxt } from '../../../game/data/itens.ts';
import { Icon } from '../Icon.tsx';
import { whenIcon, whenOf } from '../cards/TextCard.tsx';

// o balão de um item: nome, quando usa e o que faz por extenso (com o nível); `why` diz por que
// não dá para usar agora
export function ItemTip({ k, why }: { k: string; why?: string }) {
  const it = IT(k);
  return (
    <div data-item-tip className="grid gap-1 p-3">
      <b className="text-md font-black">{it.n}</b>
      <span className="inline-flex items-center gap-1 text-note font-bold text-ink-2">
        <Icon name={whenIcon(it.w)} />
        {whenOf(it.w)}
        {it.rare ? ' · raro' : ''}
      </span>
      <span>{itemTxt(k)}</span>
      {why ? <span className="text-note text-ink-2">{why}</span> : null}
    </div>
  );
}
