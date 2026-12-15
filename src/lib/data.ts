import questions from '../data/questions.json';
import vocab from '../data/vocab.json';
import hangul from '../data/hangul.json';
import curriculum from '../data/curriculum.json';
import type { Question, Vocab, Week } from '../types';

export const VOCAB = vocab as unknown as Vocab[];

/** Soal "dengar kata, pilih artinya" dibuat otomatis dari kosakata. Deterministik: urutan dan pilihan selalu sama. */
export function buildAutoListening(words: Vocab[]): Question[] {
  const n = words.length; const out: Question[] = [];
  const tagFor = (s: number) => (s <= 20 ? 'LIST_IMG_MATCH' : s <= 45 ? 'LIST_QA_RESPONSE' : s <= 65 ? 'LIST_NEXT_ACTION' : 'LIST_WORK_ORDER');
  words.forEach((w, i) => {
    const picked: Vocab[] = []; const seen = new Set([w.meaningId]);
    for (let k = 0; k < 300 && picked.length < 3; k++) { const c = words[(i * 7 + 3 + k * 13) % n]; if (!seen.has(c.meaningId) && c.theme === w.theme) { seen.add(c.meaningId); picked.push(c); } }
    for (let k = 0; k < 600 && picked.length < 3; k++) { const c = words[(i * 5 + 11 + k * 11) % n]; if (!seen.has(c.meaningId)) { seen.add(c.meaningId); picked.push(c); } }
    const pos = i % 4; const all = picked.slice(); all.splice(pos, 0, w);
    out.push({
      id: 'gl' + String(i + 1).padStart(4, '0'), section: 'LISTENING', category: 'dengar', type: 'A', targetLevel: 1, step: w.step, tag: tagFor(w.step),
      prompt: 'Dengarkan kata ini. Apa artinya?', passage: null, audioText: w.ko,
      options: all.map((v, j) => ({ no: j + 1, text: v.meaningId, textEn: v.meaningEn ?? v.meaningId })), correct: pos + 1,
      explanation: { id: `${w.ko} = ${w.meaningId}`, en: `${w.ko} = ${w.meaningEn ?? w.meaningId}` },
    });
  });
  return out;
}
export const QUESTIONS: Question[] = [...(questions as unknown as Question[]), ...buildAutoListening(VOCAB)];
export const WEEKS = curriculum as unknown as Week[];
export interface HangulItem { big: string; q: string; r: string; say: string }
export interface HangulLesson { t: string; ko: string; tip: string; it: HangulItem[] }
export const HANGUL = hangul as unknown as HangulLesson[];

export const NSTEP = 84;
export const SESSIONS_PER_WEEK = 12; // 2 jam per hari, 6 hari per minggu
export const weekOf = (step: number) => Math.ceil(step / SESSIONS_PER_WEEK);

const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
export const getQuestion = (id: string) => byId.get(id);

export function stepQuestions(step: number, type?: Question['type']): Question[] {
  return QUESTIONS.filter((q) => q.step === step && (!type || q.type === type));
}
export function stepVocab(step: number): Vocab[] { return VOCAB.filter((w) => w.step === step); }
export const unlocked = (q: Question, step: number) => q.step <= step;

export function shuffle<T>(a: T[], rnd: () => number = Math.random): T[] {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
