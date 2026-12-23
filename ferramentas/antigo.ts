// Adaptador do robô para a versão antiga, de um arquivo só (legado/index.html), num jsdom.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import type { Adaptador, Escolha } from './robo.ts';

// a versão antiga, de um arquivo só, rodando num navegador de mentira
interface Antigo {
  __T: Record<string, unknown> & { A: Adaptador['A'] };
  Math: Math;
  Date: DateConstructor;
}
let html = '';
export function versaoAntiga(random: () => number, n = 0): Adaptador {
  html ||= readFileSync(new URL('../legado/index.html', import.meta.url), 'utf8');
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: `https://antigo${n}.test/` });
  const w = dom.window as unknown as Antigo & Window;
  w.Math.random = random;
  w.Date.now = () => 0;
  const T = w.__T;
  const get = <F>(k: string) => T[k] as F;
  return {
    A: T.A,
    R: () => T.R as Adaptador extends { R: () => infer X } ? X : never,
    S: () => T.S as ReturnType<Adaptador['S']>,
    M: () => T.M as ReturnType<Adaptador['M']>,
    evalBoth: get('evalBoth'),
    spyCost: get('spyCost'),
    maxPlay: get('maxPlay'),
    bolsaCap: get('bolsaCap'),
    deckLimit: get('deckLimit'),
    gorjMax: get('gorjMax'),
    gorjCost: get('gorjCost'),
    gorjVal: get('gorjVal'),
    ib: get('ib'),
    ilv: get('ilv'),
    itemW: (k) => get<(k: string) => { w: string }>('IT')(k).w,
    mkCard: get('mkCard'),
    KINGS: get('KINGS'),
    KSK: get('KSK'),
    TSK: get('TSK'),
    UPS: get('UPS'),
    CMK: get('CMK'),
    comboOk: (k, d) => get<Record<string, { ok: (d: unknown) => boolean }>>('COMBOS')[k].ok(d),
    escolhas: () =>
      [...w.document.querySelectorAll<HTMLElement>('.modal [data-a]')]
        .filter((x) => x.dataset.a !== 'close')
        .map((x) => ({ a: x.dataset.a!, v: x.dataset.v || '', el: x }) as Escolha),
    clicar: (e) => (e as Escolha & { el: HTMLElement }).el.click(),
  };
}
