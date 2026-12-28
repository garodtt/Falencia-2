// A régua de balanço: joga a campanha com os 3 jogadores simulados nos 4 reis e confere as metas.
//   npm run balanco            modo rápido (uns minutos): runs curtas, experiente só com 2 reis,
//                              6 sementes por jogador (2 no experiente)
//   npm run balanco -- --completo   30 runs para todos (bem mais demorado; para fechar versão)
// As metas ficam em METAS, logo abaixo. Mudou um número do jogo? Rode e compare.
import { spawn } from 'node:child_process';
import { KINGS } from '../src/game/data/reis.ts';

const completo = process.argv.includes('--completo');
type Perfil = 'iniciante' | 'medio' | 'experiente';
interface Res {
  rei: number;
  perfil: Perfil;
  vitorias: number[];
  pontos: number[];
  segundos: number;
}

const RUNS: Record<Perfil, number> = completo
  ? { iniciante: 30, medio: 30, experiente: 30 }
  : { iniciante: 10, medio: 10, experiente: 5 };
// v24: com as partidas curtas, uma semente só sorteia demais: cada jogador joga com várias
// sementes e a régua usa a média (o experiente, que é lento, com menos)
const SEMENTES: Record<Perfil, number> = completo
  ? { iniciante: 3, medio: 3, experiente: 1 }
  : { iniciante: 6, medio: 6, experiente: 2 };
const REIS: Record<Perfil, number[]> = {
  iniciante: [0, 1, 2, 3],
  medio: [0, 1, 2, 3],
  experiente: completo ? [0, 1, 2, 3] : [0, 2],
};

const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const bloco = (r: Res, a: number, b: number) => media(r.vitorias.slice(a - 1, b));

// cada meta olha os resultados e diz se passou, com o número que mediu
interface Meta {
  nome: string;
  so?: 'completo';
  conferir: (rs: Res[]) => { ok: boolean; mediu: string };
}
const de = (rs: Res[], p: Perfil) => rs.filter((r) => r.perfil === p);
const METAS: Meta[] = [
  {
    nome: 'Iniciante não empaca: média ≥ 2,5 vitórias nas runs 1–5, com cada rei',
    conferir: (rs) => {
      const v = de(rs, 'iniciante').map((r) => bloco(r, 1, 5));
      return { ok: v.every((x) => x >= 2.5), mediu: v.map((x) => x.toFixed(1)).join(' / ') };
    },
  },
  {
    nome: 'Reis equilibrados: no médio, o melhor rei faz no máximo 1,6× o pior (runs 1–10)',
    conferir: (rs) => {
      const v = de(rs, 'medio').map((r) => bloco(r, 1, 10));
      const q = Math.max(...v) / Math.max(0.1, Math.min(...v));
      return {
        ok: q <= 1.6,
        mediu: `${v.map((x) => x.toFixed(1)).join(' / ')} (${q.toFixed(2)}×)`,
      };
    },
  },
  {
    nome: 'Jogar melhor rende mais: experiente > médio > iniciante (runs 1–5, reis em comum)',
    conferir: (rs) => {
      const reis = REIS.experiente;
      const m = (p: Perfil) =>
        media(
          de(rs, p)
            .filter((r) => reis.includes(r.rei))
            .map((r) => bloco(r, 1, 5)),
        );
      const [i, md, e] = [m('iniciante'), m('medio'), m('experiente')];
      return {
        ok: e > md && md > i,
        mediu: `${i.toFixed(1)} < ${md.toFixed(1)} < ${e.toFixed(1)}`,
      };
    },
  },
  {
    nome: 'Progressão longa: no médio, média das runs 26–30 entre 12 e 25 vitórias',
    so: 'completo',
    conferir: (rs) => {
      const v = de(rs, 'medio').map((r) => bloco(r, 26, 30));
      return {
        ok: v.every((x) => x >= 12 && x <= 25),
        mediu: v.map((x) => x.toFixed(1)).join(' / '),
      };
    },
  },
  {
    nome: 'Chegar à 50 é difícil: o experiente não vence a jornada antes da run 30',
    so: 'completo',
    conferir: (rs) => {
      const cedo = de(rs, 'experiente').filter((r) => r.vitorias.slice(0, 29).some((v) => v >= 50));
      return {
        ok: !cedo.length,
        mediu: cedo.length ? `${cedo.length} rei(s) venceram cedo` : 'nenhum',
      };
    },
  },
];

function rodar(rei: number, perfil: Perfil, semente: number): Promise<Res> {
  return new Promise((ok, falha) => {
    const p = spawn(
      process.execPath,
      [
        'ferramentas/campanha.ts',
        String(rei),
        perfil,
        String(RUNS[perfil]),
        String(semente),
        '--json',
      ],
      { stdio: ['ignore', 'pipe', 'inherit'] },
    );
    let out = '';
    p.stdout.on('data', (d: Buffer) => (out += d.toString()));
    p.on('close', (c) =>
      c === 0 ? ok(JSON.parse(out.trim().split('\n').pop()!) as Res) : falha(c),
    );
  });
}

// dois de cada vez (a máquina costuma ter 2 núcleos); o experiente, que demora, vai primeiro
const tarefas: [number, Perfil, number][] = [];
for (const p of ['experiente', 'medio', 'iniciante'] as Perfil[])
  for (const k of REIS[p]) for (let s = 1; s <= SEMENTES[p]; s++) tarefas.push([k, p, s]);
const brutos: Res[] = [];
const t0 = Date.now();
async function trabalhador() {
  for (let t = tarefas.shift(); t; t = tarefas.shift()) {
    const r = await rodar(t[0], t[1], t[2]);
    brutos.push(r);
    process.stderr.write(
      `  ${KINGS[r.rei].nome}, ${r.perfil}, semente ${t[2]}: ${r.segundos.toFixed(0)}s\n`,
    );
  }
}
await Promise.all([trabalhador(), trabalhador()]);
// junta as sementes: a vitória de cada run é a média entre elas
const res: Res[] = [];
for (const p of ['iniciante', 'medio', 'experiente'] as Perfil[])
  for (const k of REIS[p]) {
    const rs = brutos.filter((r) => r.rei === k && r.perfil === p);
    const n = Math.min(...rs.map((r) => r.vitorias.length));
    const col = (f: (r: Res) => number[]) =>
      Array.from({ length: n }, (_, i) => media(rs.map((r) => f(r)[i])));
    res.push({
      rei: k,
      perfil: p,
      vitorias: col((r) => r.vitorias),
      pontos: col((r) => r.pontos),
      segundos: rs.reduce((a, r) => a + r.segundos, 0),
    });
  }

console.log(
  `\nBalanço ${completo ? 'completo' : 'rápido'} (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`,
);
console.log('Média de vitórias por bloco de 5 runs');
for (const p of ['iniciante', 'medio', 'experiente'] as Perfil[])
  for (const r of de(res, p).sort((a, b) => a.rei - b.rei)) {
    const bl: string[] = [];
    for (let i = 1; i <= r.vitorias.length; i += 5) bl.push(bloco(r, i, i + 4).toFixed(1));
    console.log(`  ${p.padEnd(10)} ${KINGS[r.rei].nome.padEnd(22)} ${bl.join('  ')}`);
  }
console.log('\nMetas');
for (const m of METAS) {
  if (m.so && !completo) {
    console.log(`  –  ${m.nome} (só no --completo)`);
    continue;
  }
  const { ok, mediu } = m.conferir(res);
  console.log(`  ${ok ? '✓' : '✗'}  ${m.nome}: ${mediu}`);
}
