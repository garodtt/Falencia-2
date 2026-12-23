import { GLOSS } from '../../game/data/glossario.ts';

export function Glossario() {
  return (
    <dl className="m-0 grid gap-1.5 text-small">
      {GLOSS.map(([a, b]) => (
        <div key={a}>
          <dt className="inline font-bold">{a}: </dt>
          <dd className="m-0 inline">{b}</dd>
        </div>
      ))}
    </dl>
  );
}
