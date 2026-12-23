import { A } from '../../game/actions.ts';
import { S } from '../../game/state.ts';
import { Foil } from '../components/Foil.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { BOX, H2, INK, WRAP } from '../components/variants.ts';

// os 4 pacotes iniciais (5 goblins Básicos cada)
export function Starter() {
  const st = S.starter!;
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <ol className="m-0 flex list-none flex-wrap gap-2 p-0 text-small font-bold">
        {['Escolha o rei', `Abra os pacotes (${st.i + 1}/4)`, 'Jogue'].map((s, i) => (
          <li
            key={s}
            className={`rounded-print border-[1.5px] px-2.5 py-1 ${i === 1 ? 'border-page-ink bg-page-ink text-page' : 'border-page-line text-page-ink-2'}`}
          >
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      <h2 className={H2}>Pacote inicial {st.i + 1} de 4</h2>
      <p className="m-0 text-page-ink-2">
        Seus goblins iniciais: todos Básicos, números de 1 a 20 (um de cada), com cores variadas
        para conhecer os territórios. Repare no rodapé de cada carta: são as características do
        goblin.
      </p>
      <div className={`${BOX} grid min-h-[260px] place-items-center p-5`}>
        {st.open ? (
          <div className="flex flex-wrap justify-center gap-3 [--cw:110px]">
            {st.packs[st.i].map((g) => (
              <GobCard key={g.id} g={g} />
            ))}
          </div>
        ) : (
          <Foil
            label={`Pacote inicial ${st.i + 1}/4 · clique para rasgar`}
            onClick={() => A.openStarter()}
          />
        )}
      </div>
      <p className="m-0">
        {st.open ? (
          <button type="button" className={INK} onClick={() => A.nextStarter()}>
            {st.i < 3 ? 'Guardar e abrir o próximo' : 'Guardar na Mochila'}
          </button>
        ) : (
          <button type="button" className={INK} onClick={() => A.openStarter()}>
            Abrir pacote
          </button>
        )}
      </p>
    </div>
  );
}
