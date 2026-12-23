import { RAR } from '../../game/data/base.ts';
import { MAG, MK } from '../../game/data/magias.ts';
import { M } from '../../game/state.ts';
import { BackHead } from '../components/BackHead.tsx';
import { Icon } from '../components/Icon.tsx';
import { MagicCard } from '../components/cards/TextCard.tsx';
import { rarOf } from '../components/cards/cardBase.ts';
import { WRAP } from '../components/variants.ts';

// Livro de Magias: o álbum, por raridade
export function Gallery() {
  const tot = MK.filter((k) => M.gal[k]).length;
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <BackHead
        title="Livro de Magias"
        right={
          <span className="font-black">
            {tot} <small className="font-medium">de {MK.length}</small>
          </span>
        }
      />
      <p className="m-0 text-page-ink-2">
        Seu álbum. Magias caem nos pacotes durante a run; as de desafio só começam a cair depois de
        liberadas.
      </p>
      {[0, 1, 2, 3, 4].map((r) => {
        const ks = MK.filter((k) => MAG[k].r === r);
        return (
          <section key={r} className="grid gap-2.5">
            <h3 className="m-0 text-xl font-black" style={{ color: rarOf(r) }}>
              {RAR[r]}{' '}
              <span className="text-small text-page-ink-2">
                {ks.filter((k) => M.gal[k]).length}/{ks.length}
              </span>
            </h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-3.5 [--cw:112px]">
              {ks.map((k) => {
                const m = MAG[k];
                const have = M.gal[k] || 0;
                const locked = m.d && !M.unl[k];
                return (
                  <div key={k} className="relative grid justify-items-center gap-1.5">
                    {have ? (
                      <>
                        <MagicCard k={k} />
                        {have > 1 ? (
                          <span className="absolute top-1 right-3 rounded-print bg-stamp px-1.5 text-small font-bold text-on-stamp">
                            ×{have}
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <>
                        <div className="grid h-(--ch) w-(--cw) place-items-center rounded-print border-2 border-dashed border-page-line text-2xl text-page-ink-2">
                          {locked ? <Icon name="alert" /> : '?'}
                        </div>
                        <span className="text-center text-note text-page-ink-2">
                          {locked ? 'Desafio: ' + m.d : 'Ainda não descoberta'}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
