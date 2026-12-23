// Paridade com a versão antiga: o mesmo robô, com o mesmo sorteio, joga no motor novo e na
// versão de um arquivo só (legado/index.html, num jsdom). As rodadas têm que sair idênticas,
// texto por texto. Se este teste falhar sem você ter mudado regra, é bug no motor novo.
// Mudou uma regra DE PROPÓSITO? A versão antiga deixa de ser a referência: apague este teste
// (o gabarito do motor.test.ts passa a ser a referência) e anote no docs/PROTOTIPO.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comparar } from '../ferramentas/paridade.ts';
import type { Opcoes } from '../ferramentas/robo.ts';

const casos: [Opcoes, number][] = [
  [{ K: 0, CFG: 'rei', N: 1, MAXN: 25 }, 3],
  [{ K: 1, CFG: 'terr', N: 1, MAXN: 25 }, 10],
  [{ K: 2, CFG: 'none', N: 2, MAXN: 25 }, 17],
  [{ K: 3, CFG: 'rei', N: 1, MAXN: 25 }, 24],
  // uma run inteira até o Rei Falido (partida 50), com tudo comprado
  [{ K: 0, CFG: 'tudoA', N: 1, MAXN: 55 }, 4],
];

for (const [o, seed] of casos)
  void test(`mesmas partidas da versão antiga: rei ${o.K}, ${o.CFG}, semente ${seed}`, () => {
    const { novo, velho } = comparar(o, seed);
    assert.ok(novo.trace.length > 10, 'o robô jogou');
    const i = novo.trace.findIndex((l, j) => l !== velho.trace[j]);
    assert.equal(
      i,
      -1,
      `diferença na linha ${i}:\n novo:   ${novo.trace[i]}\n antigo: ${velho.trace[i]}`,
    );
    assert.equal(novo.trace.length, velho.trace.length);
    assert.deepEqual(novo.runs, velho.runs);
  });
