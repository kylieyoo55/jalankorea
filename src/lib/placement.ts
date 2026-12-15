import { QUESTIONS } from './data';
import type { Question } from '../types';

// Tes penempatan: 5 soal membaca Hangul, lalu 5 pita langkah (4 soal tiap pita).
export const BANDS: [number, number][] = [[1, 10], [11, 25], [26, 45], [46, 65], [66, 84]];
export interface SimpleQ { q: string; o: string[]; a: number }
export const HANGUL_CHECK: SimpleQ[] = [
  { q: 'Bunyi «가» adalah...', o: ['ga', 'na', 'ma', 'ba'], a: 0 },
  { q: 'Bunyi «마» adalah...', o: ['sa', 'ma', 'ha', 'ra'], a: 1 },
  { q: 'Bunyi «한» adalah...', o: ['han', 'hak', 'hal', 'ham'], a: 0 },
  { q: 'Bunyi «사» adalah...', o: ['ta', 'ra', 'sa', 'pa'], a: 2 },
  { q: 'Bunyi «물» adalah...', o: ['mul', 'mur', 'mun', 'mup'], a: 0 },
];
export function pickBand(band: number, rnd: () => number = Math.random): Question[] {
  const [lo, hi] = BANDS[band];
  return (['V', 'G', 'R', 'L'] as const).map((t) => {
    const pool = QUESTIONS.filter((q) => q.type === t && q.step >= lo && q.step <= hi);
    return pool[Math.floor(rnd() * pool.length)];
  }).filter(Boolean);
}
/** hasil per unit: unit 0 = Hangul (butuh >=4/5), lalu pita (butuh >=3/4). */
export function placementResult(hangulOk: number, bandOk: number[]): { start: number; needHangul: boolean } {
  if (hangulOk < 4) return { start: 1, needHangul: true };
  for (let i = 0; i < BANDS.length; i++) {
    if (bandOk[i] === undefined || bandOk[i] < 3) return { start: BANDS[i][0], needHangul: false };
  }
  return { start: BANDS[BANDS.length - 1][0], needHangul: false };
}
