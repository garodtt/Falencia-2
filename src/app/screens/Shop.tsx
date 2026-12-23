import { Tabs } from 'radix-ui';
import { A } from '../../game/actions.ts';
import { KSK, TSK, UPS } from '../../game/data/arvores.ts';
import { COR } from '../../game/data/base.ts';
import { KINGS } from '../../game/data/reis.ts';
import { CMK, COMBOS, cmbActive, cmbSlots } from '../../game/combos.ts';
import { M, S } from '../../game/state.ts';
import { KingPicker } from '../components/KingPicker.tsx';
import { SkillTree } from '../components/SkillTree.tsx';
import { BackHead } from '../components/BackHead.tsx';
import { INK, PAPER, WRAP } from '../components/variants.ts';

function Reis() {
  const i = S.kingPick;
  const own = M.reis.includes(i);
  return (
    <div className="grid justify-items-center gap-3">
      <KingPicker
        off={(j) => !M.reis.includes(j)}
        tag={(j) =>
          M.reis.includes(j) ? (
            <b className={M.rei === j ? 'text-good' : ''}>{M.rei === j ? 'Jogando' : 'Comprado'}</b>
          ) : (
            <b>60 ouro</b>
          )
        }
      />
      {own ? (
        M.rei === i ? (
          <span className="font-bold text-good">Você está jogando com este rei</span>
        ) : (
          <button type="button" className={INK} onClick={() => A.escolherRei(String(i))}>
            Jogar com {KINGS[i].nome}
          </button>
        )
      ) : (
        <button
          type="button"
          className={INK}
          disabled={M.ouro < 60}
          onClick={() => A.buyKing(String(i))}
        >
          Comprar {KINGS[i].nome} · 60 ouro
        </button>
      )}
    </div>
  );
}

function Combos() {
  const act = cmbActive();
  return (
    <div className="grid gap-3">
      <p className="m-0 text-small text-page-ink-2">
        Compre combos e escolha até <b>{cmbSlots()}</b> para levar. Um combo só funciona se o
        baralho cumprir a condição; alguns não combinam entre si (Pesos-pesados e Miudeza, Exército
        Puro e Quatro Reinos).
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
        {CMK.map((k) => {
          const c = COMBOS[k];
          const own = M.cmb[k],
            eq = M.cmbEq.includes(k);
          return (
            <div
              key={k}
              className="grid content-start gap-1.5 rounded-print border-2 border-line bg-paper p-3.5 text-ink"
            >
              <b>
                {c.n}
                {eq ? (act[k] ? ' · ativo' : ' · sem condição') : ''}
              </b>
              <span className="text-small">
                <b>Condição:</b> {c.c}
              </span>
              <span className="text-small">
                <b>Efeito:</b> {c.t}
              </span>
              {own ? (
                <button
                  type="button"
                  className={`${eq ? PAPER : INK} min-h-9 text-small`}
                  onClick={() => A.eqCmb(k)}
                >
                  {eq ? 'Tirar' : 'Levar'}
                </button>
              ) : (
                <button
                  type="button"
                  className={`${INK} min-h-9 text-small`}
                  disabled={M.ouro < c.p}
                  onClick={() => A.buyCmb(k)}
                >
                  Comprar · {c.p} ouro
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Barraca do Reino (loja do início): reis, árvore do rei, do território, do Reino e combos
export function Shop() {
  const k = KINGS[M.rei!];
  const T: [typeof S.shopTab, string][] = [
    ['reis', 'Reis e rainhas'],
    ['rei', 'Árvore do rei'],
    ['terr', 'Território ' + COR[k.cor]],
    ['reino', 'Árvore do Reino'],
    ['combos', 'Combos'],
  ];
  const terr = Object.keys(TSK).filter((x) => TSK[x].c === k.cor);
  return (
    <div data-screen className={`${WRAP} grid gap-3`}>
      <BackHead title="Barraca do Reino" />
      <p className="m-0 text-small text-page-ink-2">
        Aqui você compra reis, habilidades e combos com ouro. Goblins, Magias e pacotes só caem
        durante a run.
      </p>
      <Tabs.Root value={S.shopTab} onValueChange={(v) => A.shopTab(v)} className="grid gap-3">
        <Tabs.List className="flex flex-wrap gap-1 border-b-2 border-page-line">
          {T.map(([id, n]) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="rounded-t-print border-2 border-b-0 border-line bg-paper px-3 py-1.5 text-ink text-small font-bold data-[state=active]:bg-ink data-[state=active]:text-paper"
            >
              {n}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content value="reis">
          <Reis />
        </Tabs.Content>
        <Tabs.Content value="rei" className="grid gap-2">
          <p className="m-0 text-small text-page-ink-2">
            <b>{k.hab}</b> (base): {k.txt}
          </p>
          <SkillTree
            ids={Object.keys(KSK).filter((x) => KSK[x].k === M.rei)}
            opt={{
              tierName: (t) =>
                t === 3
                  ? 'Final · escolha 1 de 2'
                  : t === 2
                    ? 'Nível 2 · pede o ramo de cima no Nv2'
                    : 'Nível 1',
            }}
          />
        </Tabs.Content>
        <Tabs.Content value="terr" className="grid gap-2">
          <p className="m-0 text-small text-page-ink-2">
            Valem quando você joga com um rei do território {COR[k.cor]}.
          </p>
          <SkillTree
            ids={terr}
            opt={{
              cols: 4,
              tier: (id) => (TSK[id].cap ? 2 : 1),
              col: (id) => (TSK[id].cap ? (TSK[id].col === 1 ? 1 : 2) : TSK[id].col!),
              reqs: (id) =>
                TSK[id].cap ? terr.filter((x) => !TSK[x].cap).map((x) => x + ':2') : [],
              tierName: (t) =>
                t === 2
                  ? 'Final · escolha 1 de 2 · pede 2 trilhas no Nv2'
                  : 'Trilhas · 3 níveis cada',
            }}
          />
        </Tabs.Content>
        <Tabs.Content value="reino" className="grid gap-2">
          <p className="m-0 text-small text-page-ink-2">
            Melhorias gerais que valem para qualquer rei.
          </p>
          <SkillTree
            ids={Object.keys(UPS)}
            opt={{ tierName: (t) => (t === 4 ? 'Final · escolha 1 de 2' : 'Nível ' + t) }}
          />
        </Tabs.Content>
        <Tabs.Content value="combos">
          <Combos />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
