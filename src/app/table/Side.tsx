import type { ReactNode } from 'react';
import { A, gorjCost, gorjMax, gorjVal } from '../../game/actions.ts';
import { KSK, TSK, UPS } from '../../game/data/arvores.ts';
import { CHAOS } from '../../game/data/caos.ts';
import { KINGS } from '../../game/data/reis.ts';
import { chT } from '../../game/match.ts';
import { ks, tl, usesLeft, usesMax } from '../../game/meta.ts';
import { IT } from '../../game/data/itens.ts';
import { ESTILOS } from '../../game/data/rivais.ts';
import { rivalEspia } from '../../game/rival.ts';
import { discTotal } from '../../game/rules.ts';
import { M, R } from '../../game/state.ts';
import { Icon } from '../components/Icon.tsx';
import { ItemTip } from '../components/tips/ItemTip.tsx';
import { Tooltip } from '../components/tooltip/Tooltip.tsx';
import { PAPER } from '../components/variants.ts';

const BOXK = 'grid gap-1.5 rounded-print border-2 border-line p-3 text-ink';
const tag = 'rounded-print px-1.5 py-px text-note font-bold';
const chip =
  'inline-flex min-h-8 items-center gap-1.5 rounded-print border-[1.5px] border-line bg-paper px-2 text-small font-bold text-ink disabled:opacity-40';

function Stat({ icon, label, v }: { icon: string; label?: string; v: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 text-small text-ink-2" title={label}>
      <Icon name={icon} />
      {label ? <span className="max-sm:hidden">{label}</span> : null}
      <b className="text-ink">{v}</b>
    </span>
  );
}

const ACTIVE_T = ['a_lupa', 'a_mapa', 'g_brot'];

// o que a habilidade faz no nível que você tem (os níveis de cima só dizem o que muda)
function NoTip({ id }: { id: string }) {
  const n = KSK[id] || TSK[id] || UPS[id];
  const L = Math.max(1, ks(id) || tl(id) || M.up[id] || 1);
  const lv = n.lv || [];
  return (
    <div className="grid max-w-[300px] gap-1 text-small">
      <b>
        {n.n}
        {lv.length > 1 ? ` · nível ${L}` : ''}
      </b>
      {/* os nós das árvores novas (v22) têm o texto inteiro de cada nível */}
      <span>{(n.ef ? lv[L - 1] : lv[0]) || n.t}</span>
      {!n.ef && L > 1 && lv[L - 1] ? (
        <span>
          <b>Nível {L}:</b> {lv[L - 1]}
        </span>
      ) : null}
    </div>
  );
}

// habilidades do rei: Gorjeta (Dente-de-Ouro), passivas e ativas com usos
function Skills() {
  const k = KINGS[M.rei!];
  const act = [
    ...Object.keys(KSK).filter((x) => KSK[x].act && ks(x)),
    ...ACTIVE_T.filter((x) => tl(x)),
    // v22: ativas novas do território e do Reino
    ...Object.keys(TSK).filter((x) => TSK[x].ef && TSK[x].act && !ACTIVE_T.includes(x) && tl(x)),
    ...Object.keys(UPS).filter((x) => UPS[x].act && M.up[x]),
  ];
  const pas: [string, string][] = [
    ...Object.keys(KSK)
      .filter((x) => !KSK[x].act && ks(x))
      .map((x): [string, string] => [x, KSK[x].n + (KSK[x].max ? ' Nv' + ks(x) : '')]),
    ...Object.keys(TSK)
      .filter((x) => tl(x) && !ACTIVE_T.includes(x) && !TSK[x].act)
      .map((x): [string, string] => [x, TSK[x].n + ' Nv' + tl(x)]),
  ];
  return (
    <>
      {M.rei === 3 ? (
        <div className="flex flex-wrap gap-1.5">
          {[1, -1].map((sg) => (
            <button
              key={sg}
              type="button"
              className={chip}
              disabled={
                !(R.ph === 'acordado' && (R.gorj || 0) < gorjMax() && R.coins >= gorjCost())
              }
              onClick={() => A.gorjeta(String(sg))}
            >
              <Icon name="sun" />
              Gorjeta {sg > 0 ? '+' : '−'}
              {gorjVal()} · {gorjCost()} cobre{gorjCost() > 1 ? 's' : ''}
            </button>
          ))}
        </div>
      ) : null}
      {pas.length ? (
        <details className="text-small">
          <summary className="cursor-pointer">
            <b>{k.hab}</b> + {pas.length} passiva{pas.length > 1 ? 's' : ''}
          </summary>
          {/* passe o mouse (ou toque) para ler o que cada uma faz */}
          <ul className="m-0 mt-1 flex list-none flex-wrap gap-1 p-0">
            {pas.map(([id, nome]) => (
              <li key={id}>
                <Tooltip content={() => <NoTip id={id} />}>
                  <span
                    data-passiva={id}
                    tabIndex={0}
                    className="inline-block cursor-help rounded-print border border-line px-1.5 py-0.5"
                  >
                    {nome}
                  </span>
                </Tooltip>
              </li>
            ))}
          </ul>
        </details>
      ) : (
        <span className="text-small">
          <b>{k.hab}</b>
        </span>
      )}
      {act.length ? (
        <div className="flex flex-wrap gap-1.5">
          {act.map((x) => (
            <Tooltip key={x} content={() => <NoTip id={x} />}>
              {/* o span segura o balão mesmo com o botão desligado */}
              <span data-ativa={x} className="inline-flex">
                <button
                  type="button"
                  className={chip}
                  disabled={!(R.ph === 'dormindo' && usesLeft(x) > 0)}
                  onClick={() => A.skill(x)}
                >
                  <Icon name="spark" />
                  {(KSK[x] || TSK[x] || UPS[x]).n} {usesLeft(x)}/{usesMax(x)}
                </button>
              </span>
            </Tooltip>
          ))}
        </div>
      ) : null}
    </>
  );
}

// a coluna da esquerda (embaixo da mesa no celular): rival, Caos, você, histórico
export function Side() {
  const rv = R.rv;
  const k = KINGS[M.rei!];
  const tags = [
    rv.boss ? (rv.final ? 'Chefe final' : 'Chefe') : '',
    R.stun ? 'atordoado' : '',
    rivalEspia() ? 'espia o monstro' : '',
    rv.boss && rv.phase ? rv.phases![rv.phase - 1].n : '',
  ].filter(Boolean);
  return (
    <aside className="grid content-start gap-3">
      <div className={`${BOXK} ${rv.boss ? 'print bg-boss-paper' : 'bg-paper'}`}>
        <span className="text-small font-bold text-ink-2">
          {rv.par ? 'Dupla de rivais: vale quem chegar mais perto' : 'Rival'}
        </span>
        <span className="text-2xl leading-tight font-black">{rv.n}</span>
        {rv.estilo && ESTILOS[rv.estilo] ? (
          <span data-estilo={rv.estilo} className="text-small text-ink-2">
            <b>{ESTILOS[rv.estilo].n}:</b> {ESTILOS[rv.estilo].t}
          </span>
        ) : null}
        {tags.length || R.head || (R.cocoon && R.cocoon.length) ? (
          <div className="flex flex-wrap gap-1">
            {tags.map((t) => (
              <span key={t} className={`${tag} bg-stamp text-on-stamp`}>
                {t}
              </span>
            ))}
            {R.head ? (
              <span className={`${tag} inset-ring-[1.5px] inset-ring-ink`}>Cabeça: {R.head}</span>
            ) : null}
            {R.cocoon && R.cocoon.length ? (
              <span className={`${tag} inset-ring-[1.5px] inset-ring-ink`}>
                {R.cocoon.length} no casulo
              </span>
            ) : null}
          </div>
        ) : null}
        <span className="text-small">
          {R.silenced ? (
            <>
              <s>{rv.pow}</s> (Mordaça)
            </>
          ) : (
            rv.pow
          )}
        </span>
        <div className="flex flex-wrap gap-3">
          <Stat icon="cards" label="Mão" v={rv.hand.length} />
          {rv.pile ? <Stat icon="deck" label="Monte" v={rv.pile.length} /> : null}
          <Stat icon="grave" label="Cemitério" v={rv.grave.length} />
          <Stat icon="bag" label="Itens" v={rv.items.length} />
        </div>
        {R.rvVi && rv.items.length ? (
          <span data-rv-itens className="text-small">
            Itens (Lanterna): {rv.items.map((k) => IT(k).n).join(', ')}
          </span>
        ) : null}
      </div>
      {rv.par ? (
        <div data-parceiro className={`${BOXK} bg-paper`}>
          <span className="text-small font-bold text-ink-2">Parceiro</span>
          <span className="text-xl leading-tight font-black">{rv.par.n}</span>
          {rv.par.estilo && ESTILOS[rv.par.estilo] ? (
            <span className="text-small text-ink-2">
              <b>{ESTILOS[rv.par.estilo].n}:</b> {ESTILOS[rv.par.estilo].t}
            </span>
          ) : null}
          <span className="text-small">{rv.par.pow}</span>
          <div className="flex flex-wrap gap-3">
            <Stat icon="cards" label="Mão" v={rv.par.hand.length} />
            <Stat icon="grave" label="Cemitério" v={rv.par.grave.length} />
            <Stat icon="bag" label="Itens" v={rv.par.items.length} />
          </div>
        </div>
      ) : null}
      <div className={`${BOXK} ${R.chaos ? 'print bg-chaos-paper' : 'bg-paper'}`}>
        <span className="flex items-center gap-1 text-small font-bold text-ink-2">
          <Icon name="bolt" /> Caos da rodada
        </span>
        <span className="text-xl leading-tight font-black">
          {R.chaos ? CHAOS[R.chaos].n : 'Nenhum'}
        </span>
        <span className="text-small">
          {R.chaos ? chT(R.chaos) : 'A primeira rodada é sempre limpa.'}
        </span>
        {R.chaos2 ? (
          <span data-caos2 className="text-small">
            <b>E também {CHAOS[R.chaos2].n}:</b> {chT(R.chaos2)}
          </span>
        ) : null}
        {R.chaos && CHAOS[R.chaos].chefe ? (
          <span className="text-note text-ink-2">Caos próprio de {CHAOS[R.chaos].chefe}.</span>
        ) : null}
        {R.next ? (
          <span className="text-small text-ink-2">
            Próximo: <b>{CHAOS[R.next].n}</b>
          </span>
        ) : null}
      </div>
      <div className={`${BOXK} bg-paper`}>
        <span className="text-small font-bold text-ink-2">Você, {k.nome}</span>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <Stat icon="cards" label="Mão" v={R.hand.length} />
          <Stat icon="list" label="Monte" v={R.pile.length} />
          <Stat icon="grave" label="Cemitério" v={R.grave.length} />
          <Stat
            icon="rotate"
            label="Descartes"
            v={`${Math.max(0, discTotal() - R.discUsed)}/${discTotal()}`}
          />
        </div>
        {R.equip.length ? (
          <div data-equipados className="flex flex-wrap items-center gap-1.5">
            <span className="text-small font-bold text-ink-2">Equipados</span>
            {R.equip.map((k, i) => (
              <Tooltip key={i} content={() => <ItemTip k={k} />}>
                <span
                  tabIndex={0}
                  data-equip={k}
                  className={`inline-flex min-h-7 items-center print rounded-print border-2 border-dashed border-line bg-paper px-1.5 text-note font-bold text-ink ${IT(k).rare === 2 ? 'outline-2 outline-gold' : IT(k).maldito ? 'outline-2 outline-stamp' : ''}`}
                >
                  {IT(k).n}
                </span>
              </Tooltip>
            ))}
          </div>
        ) : null}
        <Skills />
      </div>
      <details className={`${BOXK} bg-paper text-small`}>
        <summary className="cursor-pointer font-bold">Histórico da partida</summary>
        {R.log.slice(0, 10).map((l, i) => (
          <span key={i} className="block border-t border-paper-2 pt-1 text-ink-2">
            {l}
          </span>
        ))}
      </details>
      <button
        type="button"
        className={`${PAPER} justify-self-start text-small`}
        onClick={() => A.quit()}
      >
        Desistir da run
      </button>
    </aside>
  );
}
