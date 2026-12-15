// Pengacakan.
import type { Choice } from '../data/types';

export function shuffle<T>(a: T[], rnd: () => number = Math.random): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

/** Acak urutan pilihan dan sesuaikan nomor jawaban. */
export function shuffleChoice<Q extends Choice>(q: Q, rnd: () => number = Math.random): Q {
  const idx = shuffle(q.options.map((_, i) => i), rnd);
  return { ...q, options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
}
