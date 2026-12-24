import { A, spyCost, spyLeft } from '../../game/actions.ts';
import { ESPIADAS } from '../../game/data/base.ts';
import { discMax, ks } from '../../game/meta.ts';
import { evalBoth, maxPlay, minPlay } from '../../game/rules.ts';
import { M, R } from '../../game/state.ts';

const DICAS: Record<string, string[]> = {
  dormindo: [
    'O monstro dorme e vale de 10 a 40. Escolha goblins cuja soma chegue perto dele, para cima ou para baixo.',
    'Cartas que você não quer podem ir para o descarte antes de jogar: selecione e descarte.',
    'Itens com lua da Bolsa valem antes de jogar; os com sol, depois da revelação.',
  ],
  acordado: [
    'Agora o monstro acordou: veja a conta de cada lado. Quem chegar mais perto leva a rodada.',
    'Um goblin da mesma cor do monstro dá margem de ±1: chegar a 1 do valor conta como cravar.',
  ],
  fim: [
    'Cravar é acertar em cheio: você rouba 2 cartas do rival. Chegar mais perto elimina 1 dele.',
    'Esvazie a mão do rival para vencer a partida. Se a sua esvaziar, é falência.',
  ],
};

// o Escrivão ensina nas 3 primeiras partidas das 3 primeiras runs
function Dica() {
  if (M.runs > 2 || R.n > 3) return null;
  const l = DICAS[R.ph] || [];
  if (!l.length) return null;
  return (
    <p className="m-0 max-w-[60ch] border-l-4 border-stamp bg-paper px-3 py-1.5 text-left text-small text-ink">
      <b>Escrivão:</b> {l[(R.round - 1) % l.length]}
    </p>
  );
}

const chip =
  'inline-flex min-h-8 items-center gap-1.5 rounded-print border-[1.5px] border-line bg-paper px-2.5 text-small font-bold text-ink disabled:opacity-40';

// a faixa de recado do meio da mesa: o que fazer agora, quem está na frente, o resultado
export function Hint() {
  if (R.ph === 'dormindo') {
    const spy = R.rvUse.peek ? (
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-print border-2 border-line bg-paper px-2.5 py-1 text-small text-ink">
        <span>
          <b>{R.rv.n} espiou o monstro</b>: joga 1 goblin a menos e pode errar a conta por até 2.
        </span>
        {!R.use.peek && spyLeft() ? (
          <button type="button" className={chip} disabled={R.coins < 2} onClick={() => A.spyPeek()}>
            Espiar também · 2{' '}
            <span className="font-normal">
              ({spyLeft()} de {ESPIADAS})
            </span>
          </button>
        ) : null}
      </div>
    ) : !R.use.peek && R.chaos !== 'nevoa' ? (
      spyLeft() ? (
        <button
          type="button"
          data-spy
          className={chip}
          disabled={R.coins < spyCost()}
          onClick={() => A.spyPeek()}
          title={`Ver o valor do monstro antes de jogar. Só ${ESPIADAS} por partida, e a segunda sai mais cara.`}
        >
          Espiar o monstro por {spyCost()} cobres{' '}
          <span className="font-normal">
            ({spyLeft()} de {ESPIADAS})
          </span>
        </button>
      ) : (
        <span data-spy className="text-small text-ink-2">
          Você já espiou {ESPIADAS} vezes nesta partida.
        </span>
      )
    ) : null;
    return (
      <>
        {spy}
        {R.leit ? (
          <span>
            Leitura: o rival vai jogar <b>{R.leit.n}</b> goblin(s)
            {ks('ov_leit') >= 2 ? `, somando ${R.leit.lo} a ${R.leit.hi}` : ''}.
          </span>
        ) : null}
        <span>
          Jogue <b>{minPlay() === maxPlay() ? minPlay() : `${minPlay()} a ${maxPlay()}`}</b> goblin
          {maxPlay() > 1 ? 's' : ''}. Pode descartar até {discMax()} antes.
        </span>
        <Dica />
      </>
    );
  }
  if (R.ph === 'acordado') {
    const { me, rv } = evalBoth();
    return (
      <>
        <span>
          {me.dist < rv.dist ? (
            <>
              Você está <b>na frente</b>.
            </>
          ) : me.dist === rv.dist ? (
            <>
              Está <b>empatado</b>.
            </>
          ) : (
            <>
              Você está <b>atrás</b>.
            </>
          )}{' '}
          Use um item de sol da Bolsa ou resolva a rodada.
        </span>
        <Dica />
      </>
    );
  }
  const o = R.out!;
  const st =
    o.win === 'me'
      ? o.exact
        ? 'Cravou!'
        : 'Rodada sua'
      : o.win === 'rv'
        ? o.exact
          ? 'O rival cravou'
          : 'Rodada do rival'
        : 'Empate';
  const tone = o.win === 'me' ? 'text-good' : o.win === 'rv' ? 'text-stamp' : 'text-ink';
  return (
    <>
      <span
        data-result={o.win}
        className={`inline-block animate-stamp border-4 border-double border-current bg-paper/90 px-4 py-1 -rotate-7 font-display text-carimbo leading-none font-black tracking-wide uppercase max-sm:text-2xl ${tone}`}
      >
        {st}
      </span>
      <span>{o.txt}</span>
      <Dica />
    </>
  );
}
