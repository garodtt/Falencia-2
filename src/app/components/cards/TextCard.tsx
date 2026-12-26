import type { CSSProperties } from 'react';
import { RAR } from '../../../game/data/base.ts';
import { CHAOS } from '../../../game/data/caos.ts';
import { IT, icg, itemTxt } from '../../../game/data/itens.ts';
import { MAG } from '../../../game/data/magias.ts';
import { Icon } from '../Icon.tsx';
import { CARD, rarOf } from './cardBase.ts';

// Carta de texto (item, Caos, Magia): chapéu com ícone, nome e o que faz.
function TextCard({
  paper,
  icon,
  kicker,
  title,
  text,
  ring,
  onClick,
  sel,
  id,
  className = '',
}: {
  paper: string;
  icon: string;
  kicker: string;
  title: string;
  text: string;
  ring?: string;
  onClick?: () => void;
  sel?: boolean;
  id?: string;
  className?: string;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      data-u={id}
      data-sel={sel ? 'true' : undefined}
      style={
        {
          background: paper,
          '--rc': ring || 'transparent',
          '--ring': ring ? '2px' : '0px',
        } as CSSProperties
      }
      className={`${CARD} flex flex-col gap-[3%] overflow-hidden border-2 border-ink p-[calc(var(--cw)*0.07)] text-left text-ink shadow-[0_0_0_var(--ring)_var(--rc)] ${onClick ? 'cursor-pointer' : ''} ${sel ? 'outline-3 outline-offset-2 outline-stamp' : ''} ${className}`}
    >
      <i className="flex items-center gap-1 text-[max(9px,calc(var(--cw)*0.085))] leading-tight font-bold text-ink-2 not-italic">
        <Icon name={icon} className="size-[1.2em]" />
        {kicker}
      </i>
      <b className="text-[max(11px,calc(var(--cw)*0.13))] leading-[1.05] font-black">{title}</b>
      <span className="text-[max(10px,calc(var(--cw)*0.095))] leading-[1.25]">{text}</span>
    </Tag>
  );
}

export const whenOf = (w: string) =>
  w === 'D'
    ? 'Monstro dormindo'
    : w === 'A'
      ? 'Monstro acordado'
      : w === 'R'
        ? 'Reação'
        : 'Antes da partida';
export const whenIcon = (w: string) =>
  w === 'D' ? 'moon' : w === 'A' ? 'sun' : w === 'R' ? 'alert' : 'flag';

// o selo do item: quando usa (ou Equipável), cargas, amaldiçoado e raridade
export function itemSelo(k: string) {
  const it = IT(k);
  const c = icg(k) || (it.cargas ? it.cargas[0] : 0);
  return [
    it.tipo === 'equip' ? 'Equipável' : whenOf(it.w),
    c ? `${c} cargas` : '',
    it.maldito ? 'amaldiçoado' : '',
    it.rare === 2 ? 'lendário' : it.rare ? 'raro' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

export function ItemCard({
  k,
  onClick,
  className,
}: {
  k: string;
  onClick?: () => void;
  className?: string;
}) {
  const it = IT(k);
  return (
    <TextCard
      paper="var(--color-item-paper)"
      icon={it.tipo === 'equip' ? 'bag' : whenIcon(it.w)}
      kicker={itemSelo(k)}
      title={it.n}
      text={itemTxt(k)}
      ring={
        it.rare === 2
          ? 'var(--color-gold)'
          : it.rare || it.maldito
            ? 'var(--color-stamp)'
            : undefined
      }
      onClick={onClick}
      className={className}
    />
  );
}

export function ChaosCard({
  k,
  text,
  className,
}: {
  k: string;
  text?: string;
  className?: string;
}) {
  return (
    <TextCard
      paper="var(--color-chaos-paper)"
      icon="bolt"
      kicker={'Caos · ' + CHAOS[k].f}
      title={CHAOS[k].n}
      text={text || CHAOS[k].t}
      className={className}
    />
  );
}

export function MagicCard({
  k,
  onClick,
  sel,
  id,
  className,
}: {
  k: string;
  onClick?: () => void;
  sel?: boolean;
  id?: string;
  className?: string;
}) {
  const m = MAG[k];
  return (
    <TextCard
      paper="var(--color-magic-paper)"
      icon="spark"
      kicker={'Magia · ' + RAR[m.r]}
      title={m.n}
      text={m.t}
      ring={rarOf(m.r)}
      onClick={onClick}
      sel={sel}
      id={id}
      className={className}
    />
  );
}
