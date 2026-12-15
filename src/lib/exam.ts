import { QUESTIONS, shuffle } from './data';
import type { Question } from '../types';

export interface ExamRecord { id: number; d: string; score: number; ok: number; n: number; qs: string[]; picks: (number | null)[] }

export function examPools(step: number): { reading: Question[]; listening: Question[] } {
  const pool = QUESTIONS.filter((q) => q.step <= step);
  return { reading: pool.filter((q) => q.section === 'READING'), listening: pool.filter((q) => q.section === 'LISTENING') };
}
const unseen = (a: Question[], seen: Record<string, 1>) => a.filter((q) => !seen[q.id]);
/** Soal yang belum pernah keluar didahulukan; kalau kurang, baru dilengkapi soal lama. */
export function pickFresh(a: Question[], n: number, seen: Record<string, 1>, rnd: () => number = Math.random): Question[] {
  return [...shuffle(unseen(a, seen), rnd), ...shuffle(a.filter((q) => seen[q.id]), rnd)].slice(0, n);
}
export function newExam(step: number, seen: Record<string, 1>, rnd: () => number = Math.random): Question[] {
  const p = examPools(step);
  return shuffle([...pickFresh(p.reading, 20, seen, rnd), ...pickFresh(p.listening, 20, seen, rnd)], rnd);
}
export function freshCount(step: number, seen: Record<string, 1>): number {
  const p = examPools(step);
  return Math.min(Math.floor(unseen(p.listening, seen).length / 20), Math.floor(unseen(p.reading, seen).length / 20));
}
export function byCategory(qs: Question[], picks: (number | null)[]): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  qs.forEach((q, i) => { const c = q.category === 'bacaan' || q.type === 'R' ? 'bacaan' : q.category; const e = out[c] ?? [0, 0]; out[c] = [e[0] + (picks[i] === q.correct ? 1 : 0), e[1] + 1]; });
  return out;
}
