// Daftar Tryout dan cara menyusun soalnya.
// EPS-TOPIK & TOPIK I: diambil dari bank soal aplikasi (src/data/questions.json, 1.020 soal buatan sendiri).
// Tiap set memakai soal yang berbeda (diacak dengan angka tetap, jadi set 1 selalu sama).
// TOPIK II: mini tryout buatan sendiri (topik2-mini.ts).
import { L } from '../types';
import type { MockKind, MockQ, MockSpec } from './types';

export * from './types';

const sets = (kind: MockKind, count: number, title: (n: number) => L, sections: MockSpec['sections']): MockSpec[] =>
  Array.from({ length: count }, (_, i) => ({ id: `${kind}-${i + 1}`, kind, n: i + 1, title: title(i + 1), sections }));

export const MOCKS: MockSpec[] = [
  ...sets('eps', 5, (n) => L(`EPS-TOPIK Tryout ${n}`, `EPS-TOPIK Mock ${n}`), [
    { sec: 'R', name: L('Membaca', 'Reading'), count: 20, min: 25 },
    { sec: 'L', name: L('Mendengar', 'Listening'), count: 20, min: 25 },
  ]),
  ...sets('topik1', 5, (n) => L(`TOPIK I Tryout ${n}`, `TOPIK I Mock ${n}`), [
    { sec: 'L', name: L('Mendengar', 'Listening'), count: 30, min: 40 },
    { sec: 'R', name: L('Membaca', 'Reading'), count: 40, min: 60 },
  ]),
  ...sets('topik2', 1, () => L('Mini Tryout TOPIK II', 'TOPIK II Mini Mock'), [
    { sec: 'L', name: L('Mendengar', 'Listening'), count: 10, min: 15 },
    { sec: 'R', name: L('Membaca', 'Reading'), count: 10, min: 20 },
  ]),
];
export const mockById = (id: string) => MOCKS.find((m) => m.id === id);

export const KIND_NAME: Record<MockKind, L> = {
  eps: L('EPS-TOPIK', 'EPS-TOPIK'),
  topik1: L('TOPIK I', 'TOPIK I'),
  topik2: L('TOPIK II', 'TOPIK II'),
};
export const KIND_INFO: Record<MockKind, L> = {
  eps: L('40 soal · 50 menit · 200 poin · target ≥110', '40 questions · 50 min · 200 points · target ≥110'),
  topik1: L('70 soal · 100 menit · 200 poin · level 1 ≥80, level 2 ≥140', '70 questions · 100 min · 200 points · level 1 ≥80, level 2 ≥140'),
  topik2: L('20 soal · 35 menit · perkiraan level 3–6 (tanpa menulis)', '20 questions · 35 min · estimated level 3–6 (no writing)'),
};

// ---------------- Nilai ----------------
export function score(kind: MockKind, correct: number, total: number): number {
  if (kind === 'eps') return correct * 5;
  return Math.round((correct / total) * 200);
}
/** Label hasil: lulus / level. */
export function grade(kind: MockKind, sc: number): { ok: boolean; label: L } {
  if (kind === 'eps') return sc >= 110 ? { ok: true, label: L('Lulus target (≥110)', 'Target reached (≥110)') } : { ok: false, label: L('Belum mencapai target 110', 'Below the 110 target') };
  if (kind === 'topik1') return sc >= 140 ? { ok: true, label: L('Level 2 (2급)', 'Level 2 (2급)') } : sc >= 80 ? { ok: true, label: L('Level 1 (1급)', 'Level 1 (1급)') } : { ok: false, label: L('Belum level 1 (<80)', 'Below level 1 (<80)') };
  const p = sc / 200;
  const lv = p >= 0.77 ? 6 : p >= 0.63 ? 5 : p >= 0.5 ? 4 : p >= 0.4 ? 3 : 0;
  return lv ? { ok: true, label: L(`Perkiraan level ${lv} (${lv}급)`, `Estimated level ${lv} (${lv}급)`) } : { ok: false, label: L('Belum level 3', 'Below level 3') };
}

// ---------------- Susun soal ----------------
interface BankQ { id: string; section: 'READING' | 'LISTENING'; type: 'V' | 'G' | 'R' | 'L'; prompt: string; passage: string | null; audioText: string | null; options: { no: number; text: string }[]; correct: number; explanation?: { id?: string; en?: string } }

/** Acak tetap (angka benih sama → urutan sama). */
function seeded(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffled<T>(a: T[], rnd: () => number): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

/** Teks Indonesia → L(id, en) memakai peta terjemahan (questions.en.json). Teks Korea saja tetap apa adanya. */
type EnMap = Record<string, string>;
function trans(en: EnMap, t: string): string | L {
  const hit = en[t];
  if (hit) return L(t, hit);
  let m = t.match(/^Apa arti "(.+)"\?$/);
  if (m) return L(t, `What does "${m[1]}" mean?`);
  m = t.match(/^Bagaimana bahasa Korea untuk "(.+)"\?$/);
  if (m) return L(t, `How do you say "${en[m[1]] ?? m[1]}" in Korean?`);
  return t;
}

const toQ = (en: EnMap) => (b: BankQ): MockQ => ({
  id: b.id, sec: b.section === 'LISTENING' ? 'L' : 'R', prompt: trans(en, b.prompt),
  passage: b.section === 'LISTENING' ? undefined : b.passage ?? undefined,
  audio: b.section === 'LISTENING' ? b.audioText ?? b.passage ?? undefined : undefined,
  options: b.options.map((o) => trans(en, o.text)), answer: b.correct - 1,
  explain: b.explanation?.id ? (b.explanation.en ? L(b.explanation.id, b.explanation.en) : trans(en, b.explanation.id)) : undefined,
});

/** Soal untuk satu Tryout (dimuat saat dibutuhkan). */
export async function loadMock(spec: MockSpec): Promise<MockQ[]> {
  if (spec.kind === 'topik2') return (await import('./topik2-mini')).TOPIK2_MINI;
  const [bankMod, enMod] = await Promise.all([import('../../../data/questions.json'), import('../../../data/questions.en.json')]);
  const bank = bankMod.default as unknown as BankQ[]; const en = enMod.default as unknown as EnMap;
  const rnd = seeded(spec.kind === 'eps' ? 1101 : 2202);
  const by = (t: BankQ['type']) => shuffled(bank.filter((b) => b.type === t), rnd);
  const V = by('V'), G = by('G'), R = by('R'), Lq = by('L');
  const k = spec.n - 1;
  const take = (a: BankQ[], per: number) => a.slice(k * per, k * per + per);
  if (spec.kind === 'eps') return [...take(V, 7), ...take(G, 6), ...take(R, 7), ...take(Lq, 20)].map(toQ(en));
  return [...take(Lq, 30), ...take(V, 14), ...take(G, 12), ...take(R, 14)].map(toQ(en));
}
