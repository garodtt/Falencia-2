// o pacote fechado (clique para rasgar)
export function Foil({
  label,
  onClick,
  torn,
}: {
  label: string;
  onClick?: () => void;
  torn?: boolean;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={onClick ? 'Rasgar o pacote' : undefined}
      className={`relative h-[210px] w-[150px] print rounded-print border-2 border-page-line bg-ink text-paper ${torn ? 'opacity-0 transition-opacity duration-500' : 'hover:-rotate-2'} transition-transform`}
    >
      <span className="absolute inset-x-0 top-0 h-9 border-b-2 border-dashed border-paper bg-ink-2" />
      <span className="absolute inset-[44px_12px_12px] grid place-items-center content-center gap-1 rounded-print border-2 border-dashed border-paper font-display text-2xl font-black">
        FALÊNCIA
        <small className="px-2 text-center font-ui text-note font-bold">{label}</small>
      </span>
    </Tag>
  );
}
