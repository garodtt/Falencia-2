import { COR, TRN } from '../../../game/data/base.ts';
import type { Monster } from '../../../game/types.ts';
import { Xilo } from '../Xilo.tsx';
import { CARD, paperOf } from './cardBase.ts';

// O monstro: xilogravura clara sobre tinta. Dormindo, mostra só "vale de 10 a 40" (ou o valor, se
// você espiou). Acordado, o valor grande; `target` diferente do valor mostra o alvo com Caos e itens.
export function MonsterCard({
  m,
  awake,
  peek,
  target,
  className = '',
}: {
  m: Monster;
  awake: boolean;
  peek?: boolean;
  target?: number;
  className?: string;
}) {
  const mod = target != null ? target - m.v : 0;
  return (
    <div
      data-card="monstro"
      data-awake={awake ? 'true' : 'false'}
      aria-label={awake ? `Monstro ${m.v}${mod ? `, alvo ${target}` : ''}` : 'Monstro dormindo'}
      className={`${CARD} border-2 border-ink bg-ink text-paper-2 shadow-[inset_0_0_0_3px_var(--color-ink),inset_0_0_0_4.5px_var(--color-paper-2)] [--pp:var(--color-ink)] ${className}`}
    >
      <span className="absolute top-[5%] left-[7%] z-2 flex gap-[3px]">
        {m.ts.map((t) => (
          <i
            key={t}
            title={COR[t]}
            style={{ background: paperOf(t) }}
            className="block size-[max(9px,calc(var(--cw)*0.1))] ring-1 ring-paper-2"
          />
        ))}
      </span>
      {(awake || peek) && m.curse ? (
        <span className="absolute top-[14%] right-0 left-0 z-2 text-center text-[max(9px,calc(var(--cw)*0.09))] font-black text-terr-0">
          {TRN[m.curse]} = 0
        </span>
      ) : null}
      <span className="absolute top-[18%] right-[12%] bottom-[28%] left-[12%]">
        <Xilo seed={'mon' + m.v} mon sleep={!awake} />
      </span>
      {awake ? (
        <>
          {mod ? (
            <span className="absolute right-0 bottom-[33%] left-0 text-center text-[max(10px,calc(var(--cw)*0.1))] font-black text-terr-3">
              {mod > 0 ? '+' : ''}
              {mod} = {target}
            </span>
          ) : null}
          <span className="absolute right-0 bottom-[6%] left-0 text-center font-display text-[calc(var(--cw)*0.36)] leading-none font-black">
            {m.v}
          </span>
        </>
      ) : (
        <span className="absolute right-0 bottom-[8%] left-0 px-1 text-center text-[max(9px,calc(var(--cw)*0.095))] leading-tight font-bold">
          {peek ? `Espiado: ${m.v}` : 'vale de 10 a 40'}
        </span>
      )}
    </div>
  );
}
