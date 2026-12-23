import { M } from '../../game/state.ts';
import { Folheto } from '../components/Folheto.tsx';

// os folhetos das runs que terminaram, do mais novo para o mais velho
export function Estante() {
  const L = (M.cordeis || []).slice().reverse();
  if (!L.length)
    return <p className="m-0">Cada run que termina vira um folheto aqui. Ainda não há nenhum.</p>;
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3.5">
      {L.map((c, i) => (
        <Folheto key={i} cor={c.c}>
          <h4 className="m-0 mb-2 text-md leading-tight font-black">{c.t}</h4>
          {c.v.map((x, j) => (
            <p key={j} className="m-0 italic">
              {x}
            </p>
          ))}
        </Folheto>
      ))}
    </div>
  );
}
