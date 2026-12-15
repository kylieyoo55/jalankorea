import { QUESTIONS } from './data';
import type { Question } from '../types';

export const TAG_NAMES: Record<string, { id: string; en: string }> = {
  VOCAB_BASIC_NUM: { id: 'Kosakata dasar, angka, waktu', en: 'Basic vocabulary, numbers, time' },
  VOCAB_PLACE_DIR: { id: 'Kosakata tempat dan arah', en: 'Places and directions' },
  VOCAB_ACT_STATE: { id: 'Kata kerja dan sifat', en: 'Verbs and adjectives' },
  VOCAB_WORK_TOOL: { id: 'Alat dan mesin kerja', en: 'Work tools and machines' },
  VOCAB_SAFETY_GEAR: { id: 'Keselamatan kerja', en: 'Workplace safety' },
  VOCAB_LABOR_LAW: { id: 'Gaji dan kontrak kerja', en: 'Pay and work contracts' },
  GRAM_PARTICLE_01: { id: 'Partikel dasar', en: 'Basic particles' },
  GRAM_TENSE_NEG: { id: 'Waktu dan kalimat negatif', en: 'Tense and negatives' },
  GRAM_RULE_01: { id: 'Kewajiban dan larangan', en: 'Obligation and prohibition' },
  GRAM_CONNECT_01: { id: 'Sebab dan syarat', en: 'Reason and condition' },
  LIST_IMG_MATCH: { id: 'Mendengar: gambar dan rambu', en: 'Listening: pictures and signs' },
  LIST_QA_RESPONSE: { id: 'Mendengar: tanya jawab', en: 'Listening: question and answer' },
  LIST_NEXT_ACTION: { id: 'Mendengar: tindakan berikut', en: 'Listening: next action' },
  LIST_WORK_ORDER: { id: 'Mendengar: perintah kerja', en: 'Listening: work orders' },
  READ_SIGN_NOTICE: { id: 'Membaca: rambu dan pengumuman', en: 'Reading: signs and notices' },
  READ_CLOZE_SHORT: { id: 'Membaca: isi bagian kosong', en: 'Reading: fill in the blank' },
  READ_DETAIL_INFO: { id: 'Membaca: isi teks pendek', en: 'Reading: short texts' },
};

export interface TagStat { a: number; o: number; r: number[] } // r = 20 jawaban terakhir (1/0)
export type TagState = Record<string, TagStat>;

export function recordTag(state: TagState, tag: string, ok: boolean): TagState {
  const e = state[tag] ?? { a: 0, o: 0, r: [] };
  const r = [...e.r, ok ? 1 : 0].slice(-20);
  return { ...state, [tag]: { a: e.a + 1, o: e.o + (ok ? 1 : 0), r } };
}
export function mastery(state: TagState, tag: string): number | null {
  const e = state[tag];
  if (!e || !e.r.length) return null;
  return Math.round((e.r.reduce((s, x) => s + x, 0) / e.r.length) * 100);
}
export function levelEstimate(state: TagState) {
  const vals = Object.keys(TAG_NAMES).map((t) => mastery(state, t)).filter((x): x is number => x !== null);
  if (vals.length < 3) return null;
  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  const label = avg < 40 ? 'Persiapan Level 1' : avg < 60 ? 'Level 1 hampir siap' : avg < 75 ? 'Level 2 siap' : avg < 90 ? 'Level 3 siap' : 'Level 4 mahir';
  return { avg, label, topics: vals.length, score200: Math.round(avg * 2) }; // perkiraan kasar, bukan nilai resmi
}
export function weakTags(state: TagState): { tag: string; pct: number }[] {
  return Object.keys(TAG_NAMES)
    .map((tag) => ({ tag, pct: mastery(state, tag), a: state[tag]?.a ?? 0 }))
    .filter((x): x is { tag: string; pct: number; a: number } => x.pct !== null && x.a >= 3 && x.pct < 70)
    .sort((a, b) => a.pct - b.pct)
    .map(({ tag, pct }) => ({ tag, pct }));
}
export function clinicQuestions(state: TagState, step: number, limit = 15, rnd: () => number = Math.random): Question[] {
  const tags = new Set(weakTags(state).slice(0, 5).map((x) => x.tag));
  const pool = QUESTIONS.filter((q) => q.step <= step && tags.has(q.tag));
  return pool.map((q) => [rnd(), q] as const).sort((a, b) => a[0] - b[0]).slice(0, limit).map((x) => x[1]);
}
