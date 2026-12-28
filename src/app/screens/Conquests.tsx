import { Tabs } from 'radix-ui';
import { useState } from 'react';
import { A } from '../../game/actions.ts';
import { CHAOS, caosDoChefe } from '../../game/data/caos.ts';
import { CONQ, CONQ_CATS, VERSOS } from '../../game/data/conquistas.ts';
import { IT } from '../../game/data/itens.ts';
import { MAG, MK } from '../../game/data/magias.ts';
import { DICAS_ESCRIVAO, NOVOS } from '../../game/data/novos.ts';
import { BOSSB, BOSSC, ESTILOS, FINAL, RIV } from '../../game/data/rivais.ts';
import {
  aResgatar,
  comoLiberar,
  feita,
  nomeRec,
  pendentes,
  temaLiberado,
  valor,
  versoLiberado,
} from '../../game/conquistas.ts';
import { MIS } from '../../game/missoes.ts';
import { M } from '../../game/state.ts';
import type { RivalDef } from '../../game/types.ts';
import { TEMAS, aplicarTema } from '../tema.ts';
import type { Tema } from '../tema.ts';
import { BackHead } from '../components/BackHead.tsx';
import { Icon } from '../components/Icon.tsx';
import { CardBack } from '../components/cards/CardBack.tsx';
import { BOX, PAPER, STAMP, WRAP } from '../components/variants.ts';

const TAB =
  'rounded-t-print border-2 border-b-0 border-line bg-paper px-3 py-1.5 text-ink text-small font-bold data-[state=active]:bg-ink data-[state=active]:text-paper';
const CHIP =
  'rounded-print border-2 border-line px-2 py-0.5 text-note font-bold data-[on=true]:bg-ink data-[on=true]:text-paper';

// v21: Galeria de Conquistas: conquistas, bestiário, manual do Escrivão, recompensas e desbloqueios
export function Conquests() {
  const feitas = CONQ.filter((c) => feita(c.id)).length;
  return (
    <div data-screen className={`${WRAP} grid gap-3`}>
      <BackHead
        title="Galeria de Conquistas"
        right={
          <span className="text-small font-bold text-page-ink-2">
            {feitas} de {CONQ.length} conquistas
          </span>
        }
      />
      <Resgatar />
      <Tabs.Root defaultValue="conquistas" className="grid gap-3">
        <Tabs.List className="flex flex-wrap gap-1 border-b-2 border-page-line">
          {[
            ['conquistas', 'Conquistas'],
            ['bestiario', 'Bestiário'],
            ['manual', 'Manual do Escrivão'],
            ['recompensas', 'Temas e versos'],
            ['desbloqueios', 'Itens e Magias'],
          ].map(([id, n]) => (
            <Tabs.Trigger key={id} value={id} className={TAB}>
              {n}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content value="conquistas">
          <Lista />
        </Tabs.Content>
        <Tabs.Content value="bestiario">
          <Bestiario />
        </Tabs.Content>
        <Tabs.Content value="manual">
          <Manual />
        </Tabs.Content>
        <Tabs.Content value="recompensas">
          <Recompensas />
        </Tabs.Content>
        <Tabs.Content value="desbloqueios">
          <Desbloqueios />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

// v23.1: conquistas feitas com a recompensa esperando; cada uma tem o botão de resgatar
function Resgatar() {
  const ids = pendentes();
  if (!ids.length) return null;
  const cs = ids.map((id) => CONQ.find((c) => c.id === id)!).filter(Boolean);
  return (
    <section
      data-resgatar
      className="grid gap-3 rounded-print border-[3px] border-stamp bg-paper p-4 text-ink"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid gap-0.5">
          <h3 className="m-0 text-xl font-black">
            {cs.length === 1
              ? '1 recompensa para resgatar'
              : `${cs.length} recompensas para resgatar`}
          </h3>
          <span className="text-small text-ink-2">
            Cada conquista feita paga uma vez: ouro, uma Magia para o Livro, um item para o Arsenal,
            um tema de fundo ou um verso de carta.
          </span>
        </div>
        {cs.length > 1 ? (
          <button type="button" className={STAMP} onClick={() => A.resgatar('')}>
            Resgatar todas
          </button>
        ) : null}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2 p-0">
        {cs.map((c) => (
          <li
            key={c.id}
            data-conq-pend={c.id}
            className="grid gap-1.5 rounded-print border-2 border-line bg-paper-2 p-3"
          >
            <b className="text-body leading-tight">{c.n}</b>
            <span className="text-small text-ink-2">{c.t}</span>
            <button
              type="button"
              className={`${PAPER} justify-self-start text-small`}
              onClick={() => A.resgatar(c.id)}
            >
              Resgatar: {nomeRec(c)}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Lista() {
  const [cat, setCat] = useState('Todas');
  const [falta, setFalta] = useState(false);
  const cs = CONQ.filter((c) => (cat === 'Todas' || c.cat === cat) && (!falta || !feita(c.id)));
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-1.5">
        {['Todas', ...CONQ_CATS].map((c) => (
          <button
            key={c}
            type="button"
            data-on={cat === c}
            className={`${CHIP} text-page-ink`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
        <button
          type="button"
          data-on={falta}
          className={`${CHIP} text-page-ink`}
          onClick={() => setFalta(!falta)}
        >
          Só as que faltam
        </button>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2 p-0">
        {cs.map((c) => {
          const v = valor(c);
          const ok = feita(c.id);
          const pend = aResgatar(c.id);
          const rec = nomeRec(c);
          return (
            <li
              key={c.id}
              data-conq={c.id}
              data-feita={ok}
              className={`${BOX} grid gap-1 p-3 ${ok ? '' : 'opacity-80'}`}
            >
              <span className="flex items-center justify-between gap-2">
                <b className="text-body leading-tight">{c.n}</b>
                {pend ? (
                  <button
                    type="button"
                    className="rounded-print bg-stamp px-1.5 text-note font-black text-on-stamp"
                    onClick={() => A.resgatar(c.id)}
                  >
                    Resgatar
                  </button>
                ) : ok ? (
                  <span className="rounded-print bg-stamp px-1.5 text-note font-black text-paper">
                    Feita
                  </span>
                ) : (
                  <Icon name="lock" />
                )}
              </span>
              <span className="text-small">{c.t}</span>
              <span className="h-1.5 overflow-hidden rounded-print bg-paper-2">
                <span
                  className="block h-full bg-good"
                  style={{ width: `${Math.round((100 * v) / c.alvo)}%` }}
                />
              </span>
              <span className="flex justify-between text-note text-ink-2">
                <span>
                  {v} de {c.alvo}
                </span>
                <span>Recompensa: {rec}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// a partir de quando um rival comum aparece (pelo nível)
const desde = ['partida 1', 'partida 5', 'partida 10', 'partida 20'];

function Ficha({ r, tipo }: { r: RivalDef; tipo: string }) {
  const b = M.bst && M.bst[r.n];
  if (!b || !b.vezes)
    return (
      <li data-bestia="oculta" className={`${BOX} grid gap-1 p-3 opacity-70`}>
        <span className="flex items-center gap-2">
          <Icon name="lock" />
          <b>???</b>
        </span>
        <span className="text-small">
          {tipo === 'comum'
            ? `Rival de nível ${r.tier}: aparece a partir da ${desde[r.tier || 0]}.`
            : tipo === 'chefe'
              ? 'Chefe: aparece nas partidas 5, 15, 25, 35 e 45.'
              : tipo === 'complexo'
                ? 'Chefe complexo: aparece nas partidas 10, 20, 30 e 40.'
                : 'O chefe final, na partida 50.'}{' '}
          Enfrente para conhecer.
        </span>
      </li>
    );
  const caos = r.boss === 2 ? caosDoChefe(r.n) : [];
  return (
    <li data-bestia={r.n} className={`${BOX} grid gap-1 p-3`}>
      <b className="text-body leading-tight">{r.n}</b>
      {r.estilo && ESTILOS[r.estilo] ? (
        <span className="text-note text-ink-2">
          <b>{ESTILOS[r.estilo].n}:</b> {ESTILOS[r.estilo].t}
        </span>
      ) : null}
      <span className="text-small">{r.pow}</span>
      <span className="text-note">
        Goblins de {r.lo} a {r.hi}. Partidas: {b.vezes}; vitórias suas: {b.vit}.
      </span>
      {r.phases ? (
        <span className="text-note">
          Fases vistas: {b.fases.length} de {r.phases.length}
          {b.fases.length ? ` (${b.fases.join(', ')})` : ''}.
        </span>
      ) : null}
      <span className="text-note">
        Itens que você viu ele usar:{' '}
        {b.itens.length ? b.itens.map((k) => IT(k).n).join(', ') : 'nenhum ainda'}.
      </span>
      {caos.length ? (
        <span className="text-note">
          Caos próprios: {b.caos.length} de {caos.length}
          {b.caos.length ? ` (${b.caos.map((k) => CHAOS[k].n).join(', ')})` : ''}.
        </span>
      ) : null}
    </li>
  );
}

function Bestiario() {
  const grade = 'm-0 grid list-none grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-2 p-0';
  const sec = (t: string, l: RivalDef[], tipo: string) => (
    <section className="grid gap-2">
      <h3 className="m-0 text-md font-black text-page-ink">
        {t} ({l.filter((r) => M.bst && M.bst[r.n] && M.bst[r.n].vezes).length} de {l.length})
      </h3>
      <ul className={grade}>
        {l.map((r) => (
          <Ficha key={r.n} r={r} tipo={tipo} />
        ))}
      </ul>
    </section>
  );
  return (
    <div className="grid gap-4">
      <p className="m-0 text-small text-page-ink-2">
        O bestiário vai se completando jogando: cada partida anota o que o rival mostrou (itens,
        fases e Caos próprios).
      </p>
      {sec(
        'Rivais',
        RIV.slice().sort((a, b) => (a.tier || 0) - (b.tier || 0)),
        'comum',
      )}
      {sec('Chefes', BOSSB, 'chefe')}
      {sec('Chefes complexos', BOSSC, 'complexo')}
      {sec('Chefe final', [FINAL], 'final')}
    </div>
  );
}

function Manual() {
  const visto = (id: string) => !!(M.vistos && M.vistos[id]);
  return (
    <div className="grid gap-3">
      <p className="m-0 text-small text-page-ink-2">
        As notas do Escrivão ficam guardadas aqui. As que ainda não apareceram abrem na primeira vez
        que a coisa acontecer.
      </p>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2 p-0">
        {DICAS_ESCRIVAO.map(([t, txt]) => (
          <li key={t} className={`${BOX} grid gap-1 p-3`}>
            <b>{t}</b>
            <span className="text-small">{txt}</span>
          </li>
        ))}
        {Object.entries(NOVOS).map(([id, n]) => (
          <li
            key={id}
            data-nota={id}
            className={`${BOX} grid gap-1 p-3 ${visto(id) ? '' : 'opacity-60'}`}
          >
            <span className="flex items-center gap-2">
              {visto(id) ? null : <Icon name="lock" />}
              <b>{n.t}</b>
            </span>
            <span className="text-small">
              {visto(id) ? n.txt : 'Aparece na primeira vez que acontecer.'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Recompensas() {
  return (
    <div className="grid gap-4">
      <section className="grid gap-2">
        <h3 className="m-0 text-md font-black text-page-ink">Temas de fundo</h3>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {TEMAS.map(([id, nome]) => (
            <li key={id} className={`${BOX} grid w-[200px] gap-1 p-3`}>
              <b>{nome}</b>
              {temaLiberado(id) ? (
                <button
                  type="button"
                  className={`${PAPER} justify-self-start text-small`}
                  onClick={() => aplicarTema(id as Tema, true)}
                >
                  Usar
                </button>
              ) : (
                <span className="flex gap-1 text-note">
                  <Icon name="lock" /> {comoLiberar('tema', id)}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-2">
        <h3 className="m-0 text-md font-black text-page-ink">Versos de carta</h3>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0 [--cw:84px]">
          {Object.entries(VERSOS).map(([id, nome]) => (
            <li key={id} data-verso={id} className="grid w-[150px] justify-items-start gap-1">
              <CardBack verso={id} className={versoLiberado(id) ? '' : 'opacity-40'} />
              <b className="text-small text-page-ink">{nome}</b>
              {versoLiberado(id) ? (
                <button
                  type="button"
                  className={`${PAPER} text-small`}
                  disabled={(M.verso || 'f') === id}
                  onClick={() => A.verso(id)}
                >
                  {(M.verso || 'f') === id ? 'Em uso' : 'Usar'}
                </button>
              ) : (
                <span className="text-note text-page-ink-2">{comoLiberar('verso', id)}</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Desbloqueios() {
  const desafios = MK.filter((k) => MAG[k].d);
  return (
    <div className="grid gap-4">
      <section className="grid gap-2">
        <h3 className="m-0 text-md font-black text-page-ink">Missões do Arsenal</h3>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2 p-0">
          {MIS.map((m) => (
            <li key={m.id} className={`${BOX} grid gap-1 p-3 ${M.mis[m.id] ? '' : 'opacity-80'}`}>
              <b>
                {m.n} {M.mis[m.id] ? '(feita)' : ''}
              </b>
              <span className="text-small">{m.d}</span>
              <span className="text-note text-ink-2">Libera: {IT(m.it).n}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-2">
        <h3 className="m-0 text-md font-black text-page-ink">Magias de desafio</h3>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2 p-0">
          {desafios.map((k) => (
            <li key={k} className={`${BOX} grid gap-1 p-3 ${M.unl[k] ? '' : 'opacity-80'}`}>
              <b>
                {MAG[k].n} {M.unl[k] ? '(liberada)' : ''}
              </b>
              <span className="text-small">Como liberar: {MAG[k].d}.</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
