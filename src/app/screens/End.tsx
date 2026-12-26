import { A } from '../../game/actions.ts';
import { MAG } from '../../game/data/magias.ts';
import { KINGS, isQueen } from '../../game/data/reis.ts';
import { M, R } from '../../game/state.ts';
import { Folheto } from '../components/Folheto.tsx';
import { Xilo } from '../components/Xilo.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { BOX, KICKER, PAPER, STAMP, WRAP } from '../components/variants.ts';

// fim da run: o folheto de cordel com os versos, a conta do ouro e os goblins novos
export function End() {
  const kg = KINGS[M.rei!];
  const pn = R.pendingNew || [];
  const moch = M.cards.filter((g) => !M.deck.includes(g.id));
  const gp = R.goldParts;
  const verso = R.verso || { t: '', v: [] };
  const lines: [number, string][] = gp
    ? (
        [
          [gp.v, 'Conquista do Trono'],
          [gp.c, `Cobres que sobraram (${R.coins} ÷ 4, até 100)`],
          [gp.d, 'Bônus da Dente-de-Ouro'],
          [gp.w, `Vitórias (${R.wins} × 6)`],
          [gp.b, `Chefes (${R.bosses} × 20)`],
          [gp.h || 0, 'Habilidades das árvores'],
        ] as [number, string][]
      ).filter((x) => x[0])
    : [];
  return (
    <div data-screen className={`${WRAP} grid justify-items-center gap-5`}>
      <Folheto cor={kg.cor} tilt className="grid w-full max-w-[520px] gap-1 px-7 py-6">
        <p className={KICKER}>{R.victory ? 'Jornada concluída' : 'Fim da run'}</p>
        <h2 className="mt-1 mb-2 font-display text-[clamp(26px,4vw,36px)] leading-[1.05] font-black text-balance">
          {verso.t}
        </h2>
        <div className="my-1.5 size-[140px] justify-self-center">
          <Xilo seed={'rei' + M.rei} tr={kg.tr} crown mood={R.victory ? 'smug' : 'sad'} />
        </div>
        {verso.v.map((x, i) => (
          <p key={i} className="m-0 text-xl leading-[1.45] italic">
            {x}
          </p>
        ))}
        <div data-bill className="mt-3.5 grid gap-0.5 text-body font-bold">
          {lines.map(([v, t]) => (
            <div key={t} className="flex justify-between">
              <span>{t}</span>
              <b>+{v}</b>
            </div>
          ))}
          {gp && gp.m ? (
            <div className="flex justify-between">
              <span>Bônus do Tesouro</span>
              <b>+{gp.m}%</b>
            </div>
          ) : null}
          <div className="flex justify-between border-t-2 border-ink pt-1 text-md">
            <span>Ouro ganho</span>
            <b>{R.gain}</b>
          </div>
        </div>
        {R.unlocked.length ? (
          <p className="m-0 text-small">
            Magias liberadas por desafio: <b>{R.unlocked.map((k) => MAG[k].n).join(', ')}</b>.
          </p>
        ) : null}
        <p className="m-0 text-small">
          Este folheto foi guardado na estante. As Magias voltaram para o Livro e os itens usados,
          para o Arsenal.
        </p>
        {R.victory ? null : (
          <div className="absolute top-[40%] right-4 -rotate-[14deg] border-[5px] border-double border-stamp px-4 py-1 font-display text-4xl font-black tracking-widest text-stamp uppercase">
            {isQueen(kg) ? 'Falida' : 'Falido'}
          </div>
        )}
      </Folheto>
      {pn.length ? (
        <div className={`${BOX} grid w-full gap-3 p-4`}>
          <h3 className="m-0 text-xl font-black">
            Mochila cheia: {pn.length} goblin(s) novo(s) esperando
          </h3>
          <div className="flex flex-wrap items-start gap-4 [--cw:100px]">
            <GobCard g={pn[0]} />
            <div className="grid flex-1 gap-2">
              <p className="m-0 text-small">
                Para ficar com ele, sacrifique um goblin da Mochila (clique abaixo), ou descarte o
                novo.
              </p>
              <button
                type="button"
                className={`${PAPER} justify-self-start`}
                onClick={() => A.newDrop()}
              >
                Descartar o novo
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 [--cw:64px]">
            {moch.map((g) => (
              <GobCard key={g.id} g={g} onClick={() => A.newSac(g.id)} />
            ))}
          </div>
        </div>
      ) : (
        <button type="button" className={`${STAMP} px-8 text-xl`} onClick={() => A.home()}>
          Voltar ao balcão
        </button>
      )}
    </div>
  );
}
