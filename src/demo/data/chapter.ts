// Mesin bab struktur baru (6 node). Satu spesifikasi bab → 6 "hari":
//   단계 1 새로운 단어   : 6 kata (kartu, 3 per halaman) · kuis kata 6 (3 pilihan) · susun kalimat 8 · foto situasi + 10 soal
//   단계 2 복습 및 응용  : +6 kata = 12 · kuis kata 12 · susun kalimat 16 · foto situasi + 20 soal
//   단계 3 상황극 대화   : percakapan 2 tokoh bergambar · 8 soal percakapan · tes kata 12
//   단계 4 문장 구성 연습: kalimat lama + 5 kalimat baru = 25 susun kalimat
//   단계 5 발음 연습     : ucapkan 15 kalimat, dinilai pengenalan suara
//   최종 테스트          : 20 soal acak (dengar, susun kepingan, pilihan ganda), maks. 3 salah
// Penulis materi cukup mengisi ChapterSpec; soal-soal dibuat otomatis (acak tetap per bab, jadi selalu sama).
import { L, type Build, type Card, type Char, type Choice, type Day, type Opt, type Scene, type Speaker, type StageNo, type Step } from './types';

/** Kata: [Korea, arti id, arti en, emoji/gambar] */
export type Wd = [ko: string, id: string, en: string, art: string];
/** Kalimat: [Korea, arti id, arti en] */
export type Sx = [ko: string, id: string, en: string];
export interface SceneSpec { title: L; bg: string; lines: Sx[] }

export interface ChapterSpec {
  /** dua tokoh utama bab ini */
  chars: [Char, Char];
  /** emoji tempat (untuk gambar sampul pelajaran) */
  scene: string;
  /** 6 kata tahap 1, 6 kata tahap 2 */
  words1: Wd[]; words2: Wd[];
  /** 8 kalimat tahap 1 (hanya memakai kata tahap 1), 8 kalimat tambahan tahap 2 */
  sent1: Sx[]; sent2: Sx[];
  /** foto situasi + kalimat (min. 4 kalimat) untuk tahap 1 dan tahap 2 */
  scene1: SceneSpec; scene2: SceneSpec;
  /** 단계 3: percakapan dua tokoh (gambar situasi bisa diganti file sendiri lewat bg) + soal (sisanya diisi otomatis sampai 8) */
  dialog: { title: L; bg: string; lines: [Speaker, string, string, string][]; qs: Choice[] };
  /** 5 kalimat baru tahap 4 */
  sent4: Sx[];
}

export const STAGE_NAME: Record<StageNo, { ko: string; m: L }> = {
  1: { ko: '단계 1 · 새로운 단어', m: L('Tahap 1 · Kata baru', 'Stage 1 · New words') },
  2: { ko: '단계 2 · 복습 및 응용', m: L('Tahap 2 · Ulang & terapkan', 'Stage 2 · Review & apply') },
  3: { ko: '단계 3 · 상황극 대화', m: L('Tahap 3 · Percakapan', 'Stage 3 · Role-play') },
  4: { ko: '단계 4 · 문장 구성 연습', m: L('Tahap 4 · Susun kalimat', 'Stage 4 · Sentence building') },
  5: { ko: '단계 5 · 발음 연습', m: L('Tahap 5 · Pengucapan', 'Stage 5 · Pronunciation') },
  6: { ko: '최종 테스트', m: L('Ujian akhir bab', 'Chapter final test') },
};

/** Jumlah soal per tahap (sesuai rencana kurikulum). */
export const STAGE_N = { quiz1: 6, build1: 8, scene1: 10, quiz2: 12, build2: 16, scene2: 20, dialogQ: 8, wordTest: 12, build4: 25, speak: 15 } as const;

// ---------------- alat bantu ----------------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mix<T>(a: T[], r: () => number): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/** Pilihan ganda dengan jawaban diacak posisinya. */
function choice(prompt: L, right: Opt, wrong: Opt[], r: () => number, o: Partial<Choice> = {}): Choice {
  const opts = mix([right, ...wrong], r);
  return { kind: 'choice', prompt, options: opts, answer: opts.indexOf(right), ...o };
}
/** k pengecoh berbeda dari daftar (tidak sama dengan jawaban). */
function pickOthers<T>(all: T[], not: T, k: number, r: () => number, same: (a: T, b: T) => boolean): T[] {
  const out: T[] = [];
  for (const x of mix(all, r)) { if (out.length >= k) break; if (same(x, not) || out.some((y) => same(x, y))) continue; out.push(x); }
  return out;
}

const toCard = ([ko, id, en, art]: Wd): Card => ({ kind: 'card', ko, m: L(id, en), art });
const cardPages = (ws: Wd[], title: L): Step[] => { const out: Step[] = []; for (let i = 0; i < ws.length; i += 3) out.push({ kind: 'cards', title, cards: ws.slice(i, i + 3).map(toCard) }); return out; };

/** Kuis kata: 3 pilihan. Jenis bergantian: arti · kata Korea · dengar. */
function wordQuiz(w: Wd, pool: Wd[], kind: number, r: () => number): Choice {
  const others = pickOthers(pool, w, 2, r, (a, b) => a[0] === b[0] || a[1] === b[1]);
  const [ko, id, en, art] = w;
  if (kind % 3 === 0) return choice(L(`Apa arti "${ko}"?`, `What does "${ko}" mean?`), { t: L(id, en), art }, others.map((x) => ({ t: L(x[1], x[2]), art: x[3] })), r, { ko, skill: 'vocab' });
  if (kind % 3 === 1) return choice(L(`Pilih kata Korea untuk "${id}"`, `Pick the Korean for "${en}"`), { t: ko }, others.map((x) => ({ t: x[0] })), r, { art, skill: 'vocab' });
  return choice(L('Dengar & pilih!', 'Listen & choose!'), { t: ko }, others.map((x) => ({ t: x[0] })), r, { audio: ko, skill: 'listen', grid: true });
}

/** Susun kalimat dari kepingan kata + 1 kepingan pengecoh. Ada tombol suara. */
function sentBuild(s: Sx, words: string[], r: () => number): Build {
  const ans = s[0].split(' ');
  const extra = mix(words.filter((w) => !ans.includes(w)), r)[0];
  return { kind: 'build', prompt: L('Susun kalimatnya', 'Build the sentence'), sub: L(s[1], s[2]), pieces: extra ? [...ans, extra] : ans, answer: ans, result: s[0], sep: ' ', listen: true };
}

/** Soal tentang foto situasi: dengar → arti, arti → kalimat, isi kata yang kosong. */
function sceneQs(lines: Sx[], words: Wd[], r: () => number): Choice[] {
  const qs: Choice[] = [];
  lines.forEach((s) => {
    const o = pickOthers(lines, s, 2, r, (a, b) => a[0] === b[0] || a[1] === b[1]);
    qs.push(choice(L('Dengar kalimatnya. Apa artinya?', 'Listen. What does it mean?'), { t: L(s[1], s[2]) }, o.map((x) => ({ t: L(x[1], x[2]) })), r, { audio: s[0], skill: 'listen' }));
    qs.push(choice(L(`Kalimat mana yang artinya "${s[1]}"?`, `Which sentence means "${s[2]}"?`), { t: s[0] }, o.map((x) => ({ t: x[0] })), r, { skill: 'sentence' }));
    const w = [...words].sort((a, b) => b[0].length - a[0].length).find((x) => s[0].includes(x[0]));
    if (w) {
      const ow = pickOthers(words, w, 2, r, (a, b) => a[0] === b[0] || s[0].includes(a[0]));
      if (ow.length === 2) qs.push(choice(L(`Isi yang kosong: "${s[1]}"`, `Fill in the blank: "${s[2]}"`), { t: w[0] }, ow.map((x) => ({ t: x[0] })), r, { ko: s[0].replace(w[0], '( )'), skill: 'vocab' }));
    }
  });
  return qs;
}
/** Ambil k soal: bergiliran dari tiap jenis supaya bervariasi. */
const takeMixed = (qs: Choice[], k: number, r: () => number) => mix(qs, r).slice(0, k);

const sceneStep = (sc: SceneSpec, chars: Char[]): Scene => ({ kind: 'scene', title: sc.title, bg: sc.bg, chars, lines: sc.lines.map(([ko, id, en]) => ({ ko, tr: L(id, en) })) });
const uniq = (xs: Sx[]) => xs.filter((x, i) => xs.findIndex((y) => y[0] === x[0]) === i);

// ---------------- bab → 6 hari ----------------
export function buildChapter(c: ChapterSpec, from: number): Day[] {
  const r = rng(from * 7919);
  const all = [...c.words1, ...c.words2];
  const words = (ss: Sx[]) => [...new Set(ss.flatMap((s) => s[0].split(' ')))];
  const dlg: Sx[] = c.dialog.lines.map(([, ko, id, en]) => [ko, id, en]);
  const sent16 = [...c.sent1, ...c.sent2];
  const sent25 = uniq([...sent16, ...c.sent4, ...dlg.filter((s) => s[0].split(' ').length >= 2), ...c.scene2.lines, ...c.scene1.lines]).slice(0, STAGE_N.build4);
  const sentWords = words(sent25);
  const meta = (stage: StageNo, goal: L, intro: L, cover: string): Omit<Day, 'steps'> => ({
    n: from + stage - 1, stage, title: STAGE_NAME[stage].m, ko: STAGE_NAME[stage].ko, chars: c.chars, scene: c.scene, cover, goal, intro,
  });

  // 단계 1
  const s1: Step[] = [
    ...cardPages(c.words1, L('Kata baru', 'New words')),
    ...c.words1.map((w, i) => wordQuiz(w, c.words1, i, r)),
    ...c.sent1.slice(0, STAGE_N.build1).map((s) => sentBuild(s, words(c.sent1), r)),
    sceneStep(c.scene1, c.chars),
    ...takeMixed(sceneQs(c.scene1.lines, c.words1, r), STAGE_N.scene1, r),
  ];
  // 단계 2
  const s2: Step[] = [
    ...cardPages(c.words2, L('Kata baru', 'New words')),
    ...mix(all, r).map((w, i) => wordQuiz(w, all, i, r)),
    ...mix(sent16, r).slice(0, STAGE_N.build2).map((s) => sentBuild(s, words(sent16), r)),
    sceneStep(c.scene2, c.chars),
    ...takeMixed([...takeMixed(sceneQs(c.scene2.lines, all, r), 12, r), ...takeMixed(sceneQs(c.scene1.lines, all, r), 8, r)], STAGE_N.scene2, r),
  ];
  // 단계 3
  const autoDlg = dlg.map((s) => { const o = pickOthers(dlg, s, 2, r, (a, b) => a[1] === b[1]); return choice(L('Dengar kalimat dari percakapan. Apa artinya?', 'Listen to a line from the talk. What does it mean?'), { t: L(s[1], s[2]) }, o.map((x) => ({ t: L(x[1], x[2]) })), r, { audio: s[0], skill: 'listen' }); });
  const dq = [...c.dialog.qs.map((q) => ({ ...q, ...mixAns(q, r) })), ...mix(autoDlg, r)].slice(0, STAGE_N.dialogQ);
  const s3: Step[] = [
    { kind: 'scene', title: c.dialog.title, bg: c.dialog.bg, dialog: true, chars: [...new Set(c.dialog.lines.map((l) => l[0]))].slice(0, 2), lines: c.dialog.lines.map(([who, ko, id, en]) => ({ who, ko, tr: L(id, en) })) },
    ...dq,
    { kind: 'info', title: L('Tes kata', 'Word test'), body: L(`Sekarang tes ${all.length} kata bab ini.`, `Now a test on this chapter’s ${all.length} words.`), art: '📝' },
    ...mix(all, r).map((w, i) => wordQuiz(w, all, i + 1, r)),
  ];
  // 단계 4
  const s4: Step[] = [
    { kind: 'scene', title: L('5 kalimat baru', '5 new sentences'), bg: c.scene2.bg, chars: c.chars, lines: c.sent4.map(([ko, id, en]) => ({ ko, tr: L(id, en) })) },
    ...mix(sent25, r).map((s) => sentBuild(s, sentWords, r)),
  ];
  // 단계 5
  const speakSet = uniq([...c.sent4, ...mix(sent25.filter((s) => !c.sent4.includes(s)), r)]).slice(0, STAGE_N.speak);
  const s5: Step[] = [
    { kind: 'info', title: L('Latihan pengucapan', 'Pronunciation practice'), body: L('Dengarkan contoh, lalu tekan 🎤 dan ucapkan kalimatnya. Perangkat akan menilai seberapa mirip ucapanmu.', 'Listen to the example, then tap 🎤 and say the sentence. Your device checks how close you are.'), art: '🎤' },
    ...speakSet.map(([ko, id, en]): Step => ({ kind: 'speak', ko, tr: L(id, en) })),
  ];
  // 최종 테스트: bank soal
  const bankChoices: Choice[] = [
    ...all.flatMap((w) => [0, 1, 2].map((k) => wordQuiz(w, all, k, r))),
    ...sceneQs([...c.scene1.lines, ...c.scene2.lines], all, r),
    ...c.dialog.qs.map((q) => ({ ...q, ...mixAns(q, r) })),
    ...sent25.map((s) => { const o = pickOthers(sent25, s, 2, r, (a, b) => a[1] === b[1]); return choice(L('Dengar kalimatnya. Apa artinya?', 'Listen. What does it mean?'), { t: L(s[1], s[2]) }, o.map((x) => ({ t: L(x[1], x[2]) })), r, { audio: s[0], skill: 'listen' }); }),
  ];
  const bankBuilds = sent25.map((s) => sentBuild(s, sentWords, r));

  return [
    { ...meta(1, L(`Kenali ${c.words1.length} kata baru dan buat kalimat pertama.`, `Meet ${c.words1.length} new words and build your first sentences.`), L('Kartu kata → kuis kata → susun kalimat → foto situasi.', 'Word cards → word quiz → build sentences → picture scene.'), 'words'), steps: s1 },
    { ...meta(2, L(`${all.length} kata: ulang 6 kata lama + 6 kata baru.`, `${all.length} words: review 6 + learn 6 more.`), L('Soalnya dua kali lipat. Kamu pasti bisa!', 'Twice as many questions. You’ve got this!'), 'sprout'), steps: s2 },
    { ...meta(3, L('Ikuti percakapan dua tokoh, lalu jawab soalnya.', 'Follow a two-person talk, then answer.'), L(`${STAGE_N.dialogQ} soal percakapan + tes ${all.length} kata.`, `${STAGE_N.dialogQ} talk questions + a ${all.length}-word test.`), 'chat'), steps: s3 },
    { ...meta(4, L(`Susun ${sent25.length} kalimat, termasuk 5 kalimat baru.`, `Build ${sent25.length} sentences, including 5 new ones.`), L('Sentuh kepingan kata sesuai urutan. Satu kepingan adalah pengecoh!', 'Tap the word blocks in order. One block is a decoy!'), 'write'), steps: s4 },
    { ...meta(5, L(`Ucapkan ${speakSet.length} kalimat dengan jelas.`, `Say ${speakSet.length} sentences clearly.`), L('Dengar → ucapkan → lihat nilainya.', 'Listen → speak → see your score.'), 'listen'), steps: s5 },
    { ...meta(6, L('20 soal acak dari seluruh bab. Maks. 3 salah untuk lanjut.', '20 random questions from the whole chapter. Max 3 mistakes to move on.'), L('Ujian akhir bab!', 'Chapter final test!'), 'trophy'), steps: [], bank: { choices: bankChoices, builds: bankBuilds } },
  ];
}

/** Acak posisi jawaban soal yang ditulis tangan (penulis biasanya menaruh jawaban di 0). */
function mixAns(q: Choice, r: () => number): Pick<Choice, 'options' | 'answer'> {
  const idx = mix(q.options.map((_, i) => i), r);
  return { options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
}
