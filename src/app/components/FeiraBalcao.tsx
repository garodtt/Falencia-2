import { A } from '../../game/actions.ts';
import { feiraCabe } from '../../game/baralho.ts';
import { COR, RAR, TRAITS, TRN } from '../../game/data/base.ts';
import { FEIRA, FEIRA_CARTAS, FEIRA_FICA, FK } from '../../game/data/baralho.ts';
import { mochCap, mochUsed } from '../../game/meta.ts';
import { M } from '../../game/state.ts';
import { paperOf } from './cards/cardBase.ts';
import { INK, PAPER } from './variants.ts';

// v25: Feira (aba da Barraca do Reino): pacotes de goblins comprados com ouro
export function FeiraBalcao() {
  const cabe = feiraCabe();
  return (
    <div className="grid gap-3">
      <p className="m-0 text-small text-page-ink-2">
        Cada pacote traz {FEIRA_CARTAS} goblins e você fica com {FEIRA_FICA}. Eles vão para a
        Mochila ({mochUsed()}/{mochCap()}).
        {cabe ? '' : ` A Mochila precisa de ${FEIRA_FICA} vagas: sacrifique ou funda na Forja.`}
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
        {FK.map((k) => {
          const f = FEIRA[k];
          const off = !cabe || M.ouro < f.p;
          return (
            <div
              key={k}
              data-pacote={k}
              className="grid content-start gap-1.5 rounded-print border-2 border-line bg-paper p-3.5 text-ink"
            >
              <b>
                {f.n} · {f.p} ouro
              </b>
              <span className="text-small">{f.t}</span>
              <span className="text-note text-muted">
                {RAR.map((r, i) => (f.rar[i] ? `${r} ${f.rar[i]}%` : ''))
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              {f.escolhe === 'cor' ? (
                <span className="flex flex-wrap gap-1.5">
                  {COR.map((c, i) => (
                    <button
                      key={c}
                      type="button"
                      className={`${PAPER} print min-h-8 text-small`}
                      style={{ background: paperOf(i) }}
                      disabled={off}
                      onClick={() => A.feira(`${k}:${i}`)}
                    >
                      {c}
                    </button>
                  ))}
                </span>
              ) : f.escolhe === 'trait' ? (
                <span className="flex flex-wrap gap-1.5">
                  {TRAITS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`${PAPER} min-h-8 text-small`}
                      disabled={off}
                      onClick={() => A.feira(`${k}:${t}`)}
                    >
                      {TRN[t]}
                    </button>
                  ))}
                </span>
              ) : (
                <button
                  type="button"
                  className={`${INK} min-h-9 text-small`}
                  disabled={off}
                  onClick={() => A.feira(k)}
                >
                  Comprar · {f.p} ouro
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
