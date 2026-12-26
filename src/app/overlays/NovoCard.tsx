import { A } from '../../game/actions.ts';
import { NOVOS } from '../../game/data/novos.ts';
import { S } from '../../game/state.ts';
import { PAPER } from '../components/variants.ts';

// v21: cartão "Novo!" da primeira vez de cada coisa (não trava o jogo; fica guardado no manual)
// (`id` e `solto` servem ao sandbox: mostra um cartão parado, fora do canto da tela)
export function NovoCard({ id, solto }: { id?: string; solto?: boolean }) {
  const k = id || S.novo;
  const n = k ? NOVOS[k] : null;
  if (!n) return null;
  return (
    <aside
      data-novo={k}
      role="status"
      className={`print grid w-[min(360px,calc(100vw-32px))] gap-2 rounded-print border-2 border-ink bg-paper p-4 text-ink frame-print ${solto ? '' : 'fixed right-4 bottom-4 z-toast'}`}
    >
      <span className="justify-self-start rounded-print bg-stamp px-2 py-0.5 font-display text-small font-black text-paper">
        Novo!
      </span>
      <b className="text-md leading-tight">{n.t}</b>
      <p className="m-0 text-small leading-snug">{n.txt}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={`${PAPER} px-4`} onClick={() => A.fecharNovo()}>
          Entendi
        </button>
        <span className="text-note text-ink-2">Fica guardado no manual do Escrivão.</span>
      </div>
    </aside>
  );
}
