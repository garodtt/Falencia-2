// Game feel: cartas que deslizam de um lugar a outro (FLIP), tremor e clarão no resultado,
// moedas voando até o contador e os sons (WebAudio, gerados na hora). Só mede e anima: quem
// desenha as moedas e o clarão é a FxLayer, com o estado da store.
import { M, R, S } from '../game/state.ts';
import { useUi } from './store.ts';

const reduced = () => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
};
const canAnimate = () =>
  typeof document !== 'undefined' && typeof document.body.animate === 'function' && !reduced();

export type Snap = Map<string, DOMRect>;
// posição de toda carta na tela antes de redesenhar
export function fxSnap(): Snap {
  const m: Snap = new Map();
  if (!canAnimate()) return m;
  document.querySelectorAll<HTMLElement>('[data-u]').forEach((e) => {
    const r = e.getBoundingClientRect();
    if (r.width) m.set(e.dataset.u!, r);
  });
  return m;
}

const last = { scr: '', ph: '', coins: -1, ouro: -1 };
const EASE = 'cubic-bezier(.34,1.56,.64,1)';
let fid = 0;

// depois de redesenhar: anima o que mudou desde o fxSnap
export function fxAfter(prev: Snap) {
  const ok = canAnimate();
  const same = last.scr === S.scr;
  if (ok && same && prev.size) {
    let k = 0;
    document.querySelectorAll<HTMLElement>('[data-u]').forEach((e) => {
      const r0 = prev.get(e.dataset.u!);
      const r = e.getBoundingClientRect();
      if (!r.width) return;
      if (r0) {
        const dx = r0.left - r.left,
          dy = r0.top - r.top;
        if (Math.abs(dx) + Math.abs(dy) > 24)
          e.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], {
            duration: 440,
            easing: 'cubic-bezier(.2,.9,.3,1.12)',
          });
      } else if (S.scr === 'mesa' && e.closest('[data-hand]'))
        e.animate(
          [
            { translate: '0 170px', opacity: 0 },
            { translate: '0 0', opacity: 1 },
          ],
          {
            duration: 380,
            delay: k++ * 45,
            easing: 'cubic-bezier(.2,.9,.3,1.1)',
            fill: 'backwards',
          },
        );
    });
  }
  if (ok && S.scr === 'mesa' && R && same) {
    const felt = document.querySelector<HTMLElement>('[data-felt]');
    if (last.ph === 'dormindo' && R.ph === 'acordado') sfx('reveal');
    if (last.ph !== 'fim' && R.ph === 'fim' && R.out) {
      const o = R.out;
      if (o.win === 'me') {
        shake(felt, o.exact ? 9 : 4, o.exact ? 1 : 0);
        useUi.setState({ flash: { id: ++fid, tone: o.exact ? 'gold' : 'good' } });
        sfx(o.exact ? 'crava' : 'win');
      } else if (o.win === 'rv') {
        shake(felt, o.exact ? 6 : 2, 0);
        useUi.setState({ flash: { id: ++fid, tone: 'bad' } });
        sfx('lose');
      } else sfx('tie');
    }
  }
  if (ok && R && last.coins >= 0 && R.coins > last.coins)
    flyCoins(R.coins - last.coins, '[data-pill=cobre]', document.querySelector('[data-msg]'), true);
  if (ok && last.ouro >= 0 && M.ouro > last.ouro)
    flyCoins(
      Math.ceil((M.ouro - last.ouro) / 10),
      '[data-pill=ouro]',
      document.querySelector('[data-bill]'),
      false,
    );
  if (ok && !same) {
    const w = document.querySelector<HTMLElement>('[data-screen]');
    if (w)
      w.animate(
        [
          { opacity: 0, translate: '0 8px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 220, easing: 'ease-out' },
      );
  }
  last.scr = S.scr;
  last.ph = R ? R.ph : '';
  last.coins = R ? R.coins : -1;
  last.ouro = M.ouro;
}

function shake(el: HTMLElement | null, px: number, rot: number) {
  if (!el) return;
  const k: Keyframe[] = [];
  for (let i = 0; i < 7; i++) {
    const a = px * (1 - i / 7);
    k.push({
      translate: `${(Math.random() * 2 - 1) * a}px ${(Math.random() * 2 - 1) * a}px`,
      rotate: `${(Math.random() * 2 - 1) * rot}deg`,
    });
  }
  k.push({ translate: '0 0', rotate: '0deg' });
  el.animate(k, { duration: px > 6 ? 500 : 300, easing: 'ease-out' });
}

function flyCoins(n: number, sel: string, from: Element | null, run: boolean) {
  const to = document.querySelector(sel);
  if (!to) return;
  const tr = to.getBoundingClientRect();
  const fr = from
    ? from.getBoundingClientRect()
    : new DOMRect(innerWidth / 2 - 20, innerHeight / 2, 40, 40);
  const add = Array.from({ length: Math.min(n, 8) }, (_, i) => ({
    id: ++fid,
    x0: fr.left + fr.width / 2 + (Math.random() * 60 - 30),
    y0: fr.top + fr.height / 2 + (Math.random() * 30 - 15),
    x1: tr.left + 14,
    y1: tr.top + tr.height / 2 - 9,
    delay: i * 70,
    run,
  }));
  useUi.setState((s) => ({ coins: [...s.coins, ...add] }));
}
// a última moeda chegou: o contador pula
export function coinLanded(run: boolean) {
  const to = document.querySelector<HTMLElement>(run ? '[data-pill=cobre]' : '[data-pill=ouro]');
  to?.animate([{ scale: '1.18' }, { scale: '1' }], { duration: 260, easing: EASE });
  sfx('coin');
}

// ---------- som ----------

let AC: AudioContext | null = null;
export function sfx(t: string) {
  if (M.som === false) return;
  try {
    const C = window.AudioContext;
    if (!C) return;
    AC = AC || new C();
    if (AC.state === 'suspended') void AC.resume();
    const ac = AC;
    const now = ac.currentTime,
      out = ac.createGain();
    out.gain.value = 0.12;
    out.connect(ac.destination);
    const tone = (f: number, at: number, d: number, type: OscillatorType = 'triangle', v = 1) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, now + at);
      g.gain.setValueAtTime(0, now + at);
      g.gain.linearRampToValueAtTime(v, now + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + at + d);
      o.connect(g);
      g.connect(out);
      o.start(now + at);
      o.stop(now + at + d + 0.02);
    };
    const N = { C: 523, D: 587, E: 659, F: 698, G: 784, C2: 1047 };
    const S: Record<string, () => void> = {
      tick: () => tone(900, 0, 0.05, 'square', 0.35),
      play: () => {
        tone(260, 0, 0.12, 'sawtooth', 0.25);
        tone(180, 0.04, 0.14, 'sawtooth', 0.2);
      },
      reveal: () => {
        tone(196, 0, 0.5, 'sine', 1);
        tone(294, 0.02, 0.45, 'sine', 0.5);
      },
      win: () => [N.C, N.E, N.G].forEach((f, i) => tone(f, i * 0.07, 0.2)),
      crava: () => {
        [N.C, N.D, N.E, N.F, N.G, N.C2].forEach((f, i) => tone(f, i * 0.06, 0.22, 'square', 0.5));
        tone(98, 0, 0.4, 'sine', 1);
      },
      lose: () => {
        tone(330, 0, 0.18, 'sawtooth', 0.3);
        tone(247, 0.12, 0.3, 'sawtooth', 0.3);
      },
      tie: () => tone(440, 0, 0.15, 'sine', 0.6),
      coin: () => {
        tone(1320, 0, 0.08, 'square', 0.3);
        tone(1760, 0.06, 0.12, 'square', 0.3);
      },
      pack: () => [392, 494, 587, 784].forEach((f, i) => tone(f, i * 0.05, 0.16, 'triangle', 0.6)),
    };
    S[t]?.();
  } catch {}
}
