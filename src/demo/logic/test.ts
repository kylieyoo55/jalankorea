// Menyusun ujian harian 20 soal.
// - Hari biasa: 10 soal dari hari ini + 10 dari hari-hari sebelumnya (minggu ini & minggu lalu).
// - Hari pertama tanpa materi sebelumnya: 20 soal dari hari ini.
// - Hari terakhir minggu (ujian bab) dan tes lompat: 20 soal acak dari SEMUA hari yang sudah dipelajari
//   (buildMixTest), minimal 4 soal mendengar.
// - Bila ada episode Situasi Nyata 300 yang selesai, 2 soal roleplay ikut masuk.
// - Ujian akhir bab struktur baru (hari dengan `bank`): buildFinalTest — dengar, susun kepingan, pilihan ganda.
import { L, type Build, type Card, type Choice, type Day, type Radio, type Step } from '../data/types';
import { TEST_N } from '../state/store';
import { shuffle, shuffleChoice } from '../state/random';

/** Soal ujian. build = soal susun kepingan (options[0] = kalimat jawaban; pilihan -1 = salah). */
export type TestQ = Choice & { key: string; day: number; build?: Build; lines?: Radio['lines'] };

const isJamo = (s: string) => /^[ㄱ-ㅣ\s]+$/.test(s);
/** Semua kartu kata dari langkah-langkah (termasuk halaman kartu). */
export const stepCards = (steps: Step[]): Card[] => steps.flatMap((s) => (s.kind === 'card' ? [s] : s.kind === 'cards' ? s.cards : []));
const cardsOf = (days: Day[]) => days.flatMap((d) => stepCards(d.steps).map((c) => ({ c, day: d.n })));
const W = /^(mean|listen|ko):/;

/** Soal dari satu kartu: arti, dengar, atau kata Korea. Pengecoh dari kartu sejenis. */
function fromCard(c: Card, day: number, type: 'mean' | 'listen' | 'ko', pool: { c: Card }[], rnd: () => number): TestQ | null {
  if (c.gram && type !== 'mean') return null;
  const same = pool.map((p) => p.c).filter((x) => x.ko !== c.ko && isJamo(x.ko) === isJamo(c.ko) && !!x.gram === !!c.gram && x.m.id !== c.m.id);
  // pengecoh unik: tidak ada dua pilihan dengan kata atau arti yang sama
  const ds: Card[] = []; const seen = new Set([c.ko, c.m.id]);
  for (const x of shuffle(same, rnd)) { if (ds.length >= 3) break; if (seen.has(x.ko) || seen.has(x.m.id)) continue; seen.add(x.ko); seen.add(x.m.id); ds.push(x); }
  if (ds.length < 2) return null;
  const all = [c, ...ds];
  const key = `${type}:${c.ko}`;
  if (type === 'mean') return shuffleChoice({ kind: 'choice', key, day, skill: c.gram ? 'sentence' : 'vocab', prompt: L(`Apa arti "${c.ko}"?`, `What does "${c.ko}" mean?`), ko: c.ko, options: all.map((x) => ({ t: x.m, art: c.gram ? undefined : x.art })), answer: 0 }, rnd);
  if (type === 'listen') return shuffleChoice({ kind: 'choice', key, day, skill: 'listen', prompt: L('Dengar & pilih!', 'Listen & choose!'), audio: c.say ?? c.ko, options: all.map((x) => ({ t: x.ko })), answer: 0 }, rnd);
  return shuffleChoice({ kind: 'choice', key, day, skill: 'vocab', prompt: L(`Pilih kata Korea untuk "${c.m.id}"`, `Pick the Korean for "${c.m.en}"`), art: c.art, options: all.map((x) => ({ t: x.ko })), answer: 0 }, rnd);
}

function questionsOfDay(d: Day, pool: { c: Card }[], rnd: () => number): TestQ[] {
  const qs: TestQ[] = [];
  d.steps.forEach((s, i) => {
    for (const c of stepCards([s])) (['mean', 'listen', 'ko'] as const).forEach((tp) => { const q = fromCard(c, d.n, tp, pool, rnd); if (q) qs.push(q); });
    if (s.kind === 'choice') qs.push({ ...shuffleChoice(s, rnd), key: `c${d.n}-${i}`, day: d.n });
    if (s.kind === 'radio') s.qs.forEach((q, k) => qs.push({ ...shuffleChoice({ ...q, skill: 'listen', audio: s.lines.map((l) => l.ko).join(' ') }, rnd), lines: s.lines, key: `r${d.n}-${i}-${k}`, day: d.n }));
  });
  return qs;
}

/** Ambil k soal: tiap kata hanya sekali (kecuali kekurangan soal). */
function picker(rnd: () => number) {
  const used = new Set<string>();
  const pick = (list: TestQ[], k: number, strict = true) => {
    const out: TestQ[] = [];
    for (const q of shuffle(list, rnd)) {
      if (out.length >= k) break;
      const base = q.key.replace(W, '');
      if (used.has(q.key) || (strict && used.has('w:' + base))) continue;
      used.add(q.key); if (W.test(q.key)) used.add('w:' + base); out.push(q);
    }
    return out;
  };
  return pick;
}

/** 20 soal acak dari semua hari di pool (minimal 4 soal mendengar). */
export function buildMixTest(pool: Day[], extra: TestQ[] = [], rnd: () => number = Math.random): TestQ[] {
  const cards = cardsOf(pool);
  const all = pool.flatMap((d) => questionsOfDay(d, cards, rnd));
  const pick = picker(rnd);
  let qs: TestQ[] = [...pick(extra, Math.min(2, extra.length))];
  qs = [...qs, ...pick(all.filter((q) => q.skill === 'listen'), 4)];
  qs = [...qs, ...pick(all, TEST_N - qs.length)];
  if (qs.length < TEST_N) qs = [...qs, ...pick(all, TEST_N - qs.length, false)];
  return shuffle(qs, rnd).slice(0, TEST_N);
}

/** Soal susun kepingan sebagai soal ujian. */
export const buildQ = (b: Build, key: string, day: number): TestQ => ({ kind: 'choice', prompt: b.prompt, options: [{ t: b.result }], answer: 0, skill: 'sentence', build: b, key, day });

/** Ujian akhir bab (struktur baru): 20 soal acak = 6 dengar + 6 susun kepingan + 8 pilihan ganda lain. */
export function buildFinalTest(day: Day, rnd: () => number = Math.random): TestQ[] {
  const bank = day.bank!;
  const ch: TestQ[] = bank.choices.map((q, i) => ({ ...shuffleChoice(q, rnd), key: `f${day.n}-c${i}`, day: day.n }));
  const bd: TestQ[] = bank.builds.map((b, i) => buildQ(b, `f${day.n}-b${i}`, day.n));
  const listen = shuffle(ch.filter((q) => q.skill === 'listen'), rnd).slice(0, 6);
  const blocks = shuffle(bd, rnd).slice(0, 6);
  const rest = shuffle(ch.filter((q) => !listen.includes(q)), rnd).slice(0, TEST_N - listen.length - blocks.length);
  return shuffle([...listen, ...blocks, ...rest], rnd);
}

export function buildTest(day: Day, pool: Day[], chapterTest: boolean, extra: TestQ[] = [], rnd: () => number = Math.random): TestQ[] {
  const earlier = pool.filter((d) => d.n < day.n);
  const cards = cardsOf([...earlier, day]);
  const cur = questionsOfDay(day, cards, rnd);
  const prev = earlier.flatMap((d) => questionsOfDay(d, cards, rnd));
  const pick = picker(rnd);
  let qs: TestQ[] = [...pick(extra, Math.min(2, extra.length))];
  if (chapterTest) {
    const all = [...cur, ...prev];
    qs = [...qs, ...pick(all.filter((q) => q.skill === 'listen'), 4), ...pick(cur, 6)];
    qs = [...qs, ...pick(all, TEST_N - qs.length)];
  } else if (!earlier.length) {
    qs = [...qs, ...pick(cur, TEST_N - qs.length)];
  } else {
    qs = [...qs, ...pick(cur, 10)];
    qs = [...qs, ...pick(prev, TEST_N - qs.length)];
    qs = [...qs, ...pick(cur, TEST_N - qs.length)];
  }
  if (qs.length < TEST_N) qs = [...qs, ...pick([...cur, ...prev], TEST_N - qs.length, false)];
  return shuffle(qs, rnd).slice(0, TEST_N);
}
