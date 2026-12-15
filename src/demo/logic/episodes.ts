// Soal roleplay dari episode Situasi Nyata 300 yang sudah selesai (ikut masuk ujian harian).
import { EPISODES } from '../data/situations';
import { shuffleChoice } from '../state/random';
import type { TestQ } from './test';

export function episodeQs(done: Record<number, true>, day: number): TestQ[] {
  return EPISODES.filter((e) => done[e.no]).flatMap((e) => e.play.map((q, k) => ({ ...shuffleChoice(q), key: `ep:${e.no}-${k}`, day })));
}
