import { COR, RAR, TRA, TRN } from '../../../game/data/base.ts';
import { MAG } from '../../../game/data/magias.ts';
import { CARIMBOS } from '../../../game/data/baralho.ts';
import { slotsOf, slotsUsados, traitList, traits } from '../../../game/cards.ts';
import type { Card } from '../../../game/types.ts';
import { Icon, TRAIT_ICON } from '../Icon.tsx';
import { Xilo } from '../Xilo.tsx';
import { Tooltip } from '../tooltip/Tooltip.tsx';
import { GobTip } from '../tips/GobTip.tsx';
import { CARD, gobVars } from './cardBase.ts';

// A carta de goblin: um folheto de cordel na cor do território.
//   número e raridade (losangos coloridos) no canto de cima
//   slots de Magia em coluna embaixo do número (vazio = papel, cheio = roxo)
//   retrato em xilogravura · características no rodapé (ícone + abreviação)
// Tudo que importa fica na metade esquerda: na mão em leque é a parte que aparece.
// `mg` substitui as Magias da carta (tela de preparar run); `eff` mostra quanto ela valeu.
export function GobCard({
  g,
  mg,
  eff,
  sel,
  dim,
  mini,
  onClick,
  className = '',
  tip = true,
}: {
  g: Card;
  mg?: string[];
  eff?: number | null;
  sel?: boolean;
  dim?: boolean;
  mini?: boolean;
  onClick?: () => void;
  className?: string;
  tip?: boolean;
}) {
  const mags = mg || g.mg || [];
  const ns = slotsOf(g);
  const usados = slotsUsados(mags);
  const trs = traitList(g);
  const label = `${g.v} ${COR[g.c]}, ${RAR[g.r]}. ${trs.map((t) => TRN[t]).join(', ') || 'sem características'}.${ns ? ` ${mags.length} de ${ns} slots de Magia.` : ''}${g.cb && CARIMBOS[g.cb] ? ` Carimbo de ${CARIMBOS[g.cb].n}.` : ''}`;
  const Tag = onClick ? 'button' : 'div';
  const card = (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      data-u={g.uid || g.id}
      data-card="gob"
      data-sel={sel ? 'true' : undefined}
      aria-label={label}
      aria-pressed={onClick && sel != null ? sel : undefined}
      style={gobVars(g.c, g.r)}
      className={`${CARD} @container block border-0 bg-(--pp) p-0 text-left text-ink frame-print ${onClick ? 'cursor-pointer' : ''} ${sel ? 'outline-3 outline-offset-2 outline-stamp' : ''} ${dim ? 'opacity-45' : ''} ${className}`}
    >
      {mini ? (
        <span className="grid h-full place-items-center font-display text-[calc(var(--cw)*0.5)] leading-none font-black">
          {g.v}
        </span>
      ) : (
        <>
          <span className="absolute top-[3%] left-[8%] z-2 flex items-baseline gap-[2px]">
            <span className="font-display text-[calc(var(--cw)*0.33)] leading-none font-black tracking-tight">
              {g.v}
            </span>
            {g.r ? (
              <span
                className="text-[max(7px,calc(var(--cw)*0.09))] leading-none tracking-[1px] text-(--rc)"
                aria-hidden="true"
              >
                {'◆'.repeat(g.r)}
              </span>
            ) : null}
            {g.cb && CARIMBOS[g.cb] ? (
              // v25: carimbo (Couro, Ouro, Ferro, Vidro): selo redondo ao lado do número
              <span
                data-carimbo={g.cb}
                className={`ml-[2px] self-center rounded-full border-[1.5px] border-ink px-[2px] text-[max(7px,calc(var(--cw)*0.085))] leading-tight font-black ${SELO[g.cb]}`}
              >
                {CARIMBOS[g.cb].ab}
              </span>
            ) : null}
          </span>
          {g.mk ? (
            // v25: marcas de veterano (cravadas com ele jogado), embaixo do número
            <span
              data-marcas={g.mk}
              className="absolute top-[22%] left-[8%] z-2 text-[max(7px,calc(var(--cw)*0.08))] leading-none font-black tracking-[1px]"
              aria-hidden="true"
            >
              {'ı'.repeat(Math.min(g.mk, 6))}
              {g.mk > 6 ? '+' : ''}
            </span>
          ) : null}
          {ns ? (
            <span className="absolute top-[30%] left-[9%] z-2 flex h-[34%] flex-col flex-wrap content-start gap-[max(2px,calc(var(--cw)*0.04))]">
              {Array.from({ length: ns }, (_, i) => (
                <i
                  key={i}
                  data-slot={i < usados ? 'on' : 'off'}
                  className={`block size-[max(7px,calc(var(--cw)*0.115))] rotate-45 border-[1.5px] border-ink ${i < usados ? 'bg-magic' : 'bg-paper'}`}
                />
              ))}
            </span>
          ) : null}
          <span className="absolute top-[19%] right-[4%] bottom-[29%] left-[28%] [--pp:var(--color-paper)]">
            <Xilo seed={g.id || g.uid || g.v} tr={traits(g)} />
          </span>
          <span className="absolute right-[4%] bottom-[4%] left-[6%] z-2 flex flex-wrap items-end justify-start gap-x-[max(2px,calc(var(--cw)*0.035))] gap-y-px">
            {trs.map((t) => (
              <span
                key={t}
                data-trait={TRA[t]}
                className="flex min-w-[1.9em] flex-col items-center text-[max(9px,calc(var(--cw)*0.115))] leading-[1.05] font-bold"
              >
                <Icon name={TRAIT_ICON[t]} className="size-[1.25em]" stroke={2.4} />
                <span className="@max-[44px]:hidden">{TRA[t]}</span>
              </span>
            ))}
          </span>
          {g.tmp ? (
            <>
              {/* roubado do rival: filete vermelho na borda esquerda (aparece na mão em leque) e o
                  carimbo no canto */}
              <span
                data-roubado
                className="absolute inset-y-0 left-0 z-3 w-[max(3px,calc(var(--cw)*0.05))] bg-stamp"
              />
              <span className="absolute top-[4%] right-[4%] z-3 rotate-6 bg-stamp px-[3px] text-[max(7px,calc(var(--cw)*0.085))] leading-tight font-black text-on-stamp uppercase">
                roubado
              </span>
            </>
          ) : null}
          {eff != null && eff !== g.v ? (
            <span className="absolute right-[5%] bottom-[26%] z-3 min-w-[42%] -rotate-6 bg-ink px-1 text-center text-[calc(var(--cw)*0.2)] leading-[1.1] font-black text-paper">
              {eff}
            </span>
          ) : null}
        </>
      )}
    </Tag>
  );
  if (!tip || mini) return card;
  return <Tooltip content={() => <GobTip g={g} mg={mags} />}>{card}</Tooltip>;
}

// cor do selo de cada carimbo (dentro da carta, que é impressa)
const SELO: Record<string, string> = {
  couro: 'bg-copper',
  ouro: 'bg-gold',
  ferro: 'bg-ink text-paper',
  vidro: 'bg-paper',
};

// nomes das Magias de uma carta (para textos fora da carta)
export const magNames = (mg: string[]) => mg.map((m) => MAG[m].n).join(', ');
