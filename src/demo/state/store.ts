// Status aplikasi: disimpan di perangkat (localStorage) dan, bila login, juga di Supabase (lihat sync.ts).
import { useSyncExternalStore } from 'react';
import { LAST_DAY, START_DAY, isLastOfWeek, type Level, type Track } from '../data/catalog';
import type { Card, Char, L } from '../data/types';
import type { TestQ } from '../logic/test';
import { deviceLang, type Lang } from './text';

export const PASS = 17;
export const TEST_N = 20;

export interface WrongItem { key: string; prompt: L; ko?: string; audio?: string; correct: string | L; day: number }
export interface TestRec { best: number; passed: boolean; tries: number }
/** Kemajuan satu jalur belajar. */
export interface TrackProg {
  /** hari mulai (Level 2 = 16, Level 3 = 173) */
  start: number;
  /** hari tertinggi yang terbuka */
  unlocked: number;
  lessonDone: Record<number, true>;
  tests: Record<number, TestRec>;
  /** posisi terakhir pelajaran yang belum selesai */
  resume: Record<number, number>;
  /** jumlah [benar, salah] pelajaran yang belum selesai (supaya nilai tetap ada saat dilanjutkan) */
  marks?: Record<number, [number, number]>;
}
/** Pelajaran gagal bila salah ≥ 30% dari soal yang dijawab. */
export const LESSON_MAX_WRONG = 0.3;
export const lessonPassed = (ok: number, bad: number) => ok + bad === 0 || bad / (ok + bad) < LESSON_MAX_WRONG;
export interface MockRec { first: number; best: number; tries: number; wrong: string[]; /** nilai terakhir */ last?: number; /** riwayat nilai */ hist?: { d: string; sc: number }[] }

export interface DemoState {
  lang: Lang; langChosen: boolean;
  auth: 'guest' | 'google' | 'email' | null; email?: string;
  name: string; avatar: Char; onboarded: boolean;
  track: Track; level: Level; daily: 15 | 30 | 60;
  prog: Partial<Record<Track, TrackProg>>;
  xp: number; streak: number; last: string; mins: Record<string, number>;
  words: Record<string, { m: L; art: string; day: number }>;
  fav: Record<string, 1>;
  wrong: Record<string, WrongItem>;
  /** episode Situasi Nyata 300 yang selesai */
  episodes: Record<number, true>;
  mocks: Record<string, MockRec>;
  sfx: boolean;
  /** layar belajar yang sedang terbuka (pelajaran/ujian). Bila aplikasi ditutup di tengah jalan, dibuka lagi otomatis. */
  active?: { r: 'lesson' | 'test'; n: number; skip?: boolean };
  /** ujian yang belum selesai: soal + jawaban sejauh ini, supaya bisa dilanjutkan */
  testRun?: { track: Track; n: number; skip: boolean; qs: TestQ[]; picks: number[] };
  /** waktu simpan terakhir (ms), untuk sinkron dengan server */
  savedAt: number;
}

const KEY = 'jalanDemo2';
const OLD_KEY = 'jalanDemo1';
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };

export const newProg = (level: Level): TrackProg => ({ start: START_DAY[level], unlocked: START_DAY[level], lessonDone: {}, tests: {}, resume: {} });
export const initial = (): DemoState => ({
  lang: deviceLang(), langChosen: false, auth: null, name: '', avatar: 'tiger', onboarded: false,
  track: 'eps', level: 1, daily: 30, prog: {},
  xp: 0, streak: 0, last: '', mins: {}, words: {}, fav: {}, wrong: {}, episodes: {}, mocks: {}, sfx: true, savedAt: 0,
});

/** Baca dari perangkat. Data demo lama (7 hari) dipindahkan: profil dan kata tetap, kemajuan mulai baru. */
function load(): DemoState {
  try {
    if (typeof localStorage === 'undefined') return initial();
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial(), ...JSON.parse(raw) };
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const o = JSON.parse(old);
      const keep = ['lang', 'langChosen', 'auth', 'email', 'name', 'avatar', 'xp', 'streak', 'last', 'mins', 'words', 'fav', 'sfx', 'daily'];
      return { ...initial(), ...Object.fromEntries(keep.filter((k) => k in o).map((k) => [k, o[k]])) };
    }
  } catch { /* abaikan */ }
  return initial();
}

let state: DemoState = load();
const subs = new Set<() => void>();
function emit() { subs.forEach((f) => f()); }
function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* abaikan */ } }

export function set(p: Partial<DemoState>) {
  state = { ...state, ...p, savedAt: Date.now() };
  persist(); emit();
}
/** Ganti seluruh status (dipakai saat memuat dari server). */
export function replace(next: DemoState) { state = { ...initial(), ...next }; persist(); emit(); }

export const useDemo = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => state, () => state);
export const getDemo = () => state;
export const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };

/** Kemajuan jalur yang sedang dipakai. */
export const progOf = (s: DemoState, track: Track = s.track): TrackProg => s.prog[track] ?? newProg(s.level);
const setProg = (p: Partial<TrackProg>) => set({ prog: { ...state.prog, [state.track]: { ...progOf(state), ...p } } });

/** Hari beruntun: dihitung sekali per hari saat ada kegiatan belajar. */
function touch(): Partial<DemoState> {
  const t = today();
  if (state.last === t) return {};
  return { last: t, streak: state.last === yesterday() ? state.streak + 1 : 1 };
}

export const act = {
  set,
  chooseLang: (lang: Lang) => set({ lang, langChosen: true }),
  /** Pilih jalur & tingkat di awal. Kemajuan jalur lama tetap disimpan. */
  startTrack: (track: Track, level: Level) => set({ track, level, prog: { ...state.prog, [track]: state.prog[track] ?? newProg(level) } }),
  /** Ganti tingkat awal jalur ini: hari mulai pindah, hari yang sudah terbuka tetap terbuka. */
  setLevel: (level: Level) => { const p = progOf(state); const start = START_DAY[level]; set({ level, prog: { ...state.prog, [state.track]: { ...p, start, unlocked: Math.max(p.unlocked, start) } } }); },
  xp: (n: number) => set({ xp: state.xp + n, ...touch() }),
  minutes: (m: number) => { const t = today(); set({ mins: { ...state.mins, [t]: (state.mins[t] ?? 0) + m } }); },
  learn: (c: Card, day: number) => { if (!state.words[c.ko] && !c.gram) set({ words: { ...state.words, [c.ko]: { m: c.m, art: c.art, day } } }); },
  fav: (ko: string) => { const f = { ...state.fav }; if (f[ko]) delete f[ko]; else f[ko] = 1; set({ fav: f }); },
  setActive: (a: DemoState['active']) => { const c = state.active; if (c?.r === a?.r && c?.n === a?.n && !!c?.skip === !!a?.skip) return; set({ active: a }); },
  saveTestRun: (t: DemoState['testRun']) => set({ testRun: t }),
  saveResume: (day: number, i: number) => setProg({ resume: { ...progOf(state).resume, [day]: i } }),
  /** Catat satu jawaban pelajaran (benar/salah). */
  mark: (day: number, ok: boolean) => { const m = progOf(state).marks ?? {}; const [a, b] = m[day] ?? [0, 0]; setProg({ marks: { ...m, [day]: ok ? [a + 1, b] : [a, b + 1] } }); },
  /** Pelajaran gagal (salah ≥ 30%): mulai ulang dari awal, node berikutnya tetap terkunci. */
  lessonFailed: (day: number) => { const p = progOf(state); const r = { ...p.resume }; delete r[day]; const m = { ...(p.marks ?? {}) }; delete m[day]; setProg({ resume: r, marks: m }); set({ ...touch() }); },
  finishLesson: (day: number) => {
    const p = progOf(state); const r = { ...p.resume }; delete r[day]; const m = { ...(p.marks ?? {}) }; delete m[day];
    set({ prog: { ...state.prog, [state.track]: { ...p, lessonDone: { ...p.lessonDone, [day]: true }, resume: r, marks: m } }, ...touch() });
  },
  /** Tahap 1–5 bab struktur baru selesai: tandai lulus dan buka node berikutnya (tanpa ujian harian). */
  stageDone: (day: number) => {
    const p = progOf(state); const r = { ...p.resume }; delete r[day]; const prev = p.tests[day]; const m = { ...(p.marks ?? {}) }; delete m[day];
    set({ prog: { ...state.prog, [state.track]: { ...p, lessonDone: { ...p.lessonDone, [day]: true }, resume: r, marks: m, tests: { ...p.tests, [day]: { best: prev?.best ?? 0, passed: true, tries: (prev?.tries ?? 0) + 1 } }, unlocked: Math.min(LAST_DAY, Math.max(p.unlocked, day + 1)) } }, ...touch() });
  },
  wrong: (w: WrongItem) => set({ wrong: { ...state.wrong, [w.key]: w } }),
  fixWrong: (key: string) => { if (!state.wrong[key]) return; const w = { ...state.wrong }; delete w[key]; set({ wrong: w }); },
  /** Hasil ujian harian. Lulus (≥17) membuka hari berikutnya. */
  testResult: (day: number, score: number) => {
    const p = progOf(state); const prev = p.tests[day]; const ok = score >= PASS;
    set({
      prog: { ...state.prog, [state.track]: { ...p, tests: { ...p.tests, [day]: { best: Math.max(score, prev?.best ?? 0), passed: ok || !!prev?.passed, tries: (prev?.tries ?? 0) + 1 } }, unlocked: ok ? Math.min(LAST_DAY, Math.max(p.unlocked, day + 1)) : p.unlocked } },
      ...touch(),
    });
  },
  /** Hasil tes lompat ke Hari n (hari pertama bab). Lulus = Hari n terbuka. */
  jumpTo: (n: number, score: number) => {
    const p = progOf(state);
    if (score >= PASS) set({ prog: { ...state.prog, [state.track]: { ...p, unlocked: Math.min(LAST_DAY, Math.max(p.unlocked, n)) } }, ...touch() });
    else set({ ...touch() });
  },
  episodeDone: (no: number) => set({ episodes: { ...state.episodes, [no]: true }, ...touch() }),
  mockResult: (id: string, sc: number, wrong: string[]) => {
    const prev = state.mocks[id];
    set({ mocks: { ...state.mocks, [id]: { first: prev?.first ?? sc, best: Math.max(sc, prev?.best ?? 0), tries: (prev?.tries ?? 0) + 1, wrong, last: sc, hist: [...(prev?.hist ?? []), { d: today(), sc }].slice(-30) } }, ...touch() });
  },
  /** Soal Tryout yang salah sudah dijawab benar saat latihan → keluarkan dari daftar salah. */
  mockFixWrong: (qid: string) => {
    const m = { ...state.mocks }; let ch = false;
    for (const [k, r] of Object.entries(m)) if (r.wrong.includes(qid)) { m[k] = { ...r, wrong: r.wrong.filter((x) => x !== qid) }; ch = true; }
    if (ch) set({ mocks: m });
  },
  /** Hapus kemajuan belajar (profil & bahasa tetap). */
  reset: () => { const keep = { lang: state.lang, langChosen: true, auth: state.auth, email: state.email, name: state.name, avatar: state.avatar }; state = { ...initial(), ...keep }; set({}); },
};

// ---------------- Status hari ----------------
export type DayStatus = 'soon' | 'locked' | 'current' | 'done' | 'skipped';
/** soon = materi belum ada; skipped = dilewati karena tingkat awal (tetap bisa dibuka). */
export function dayStatus(s: DemoState, n: number, hasContent: boolean): DayStatus {
  const p = progOf(s);
  if (!hasContent) return 'soon';
  if (p.tests[n]?.passed) return 'done';
  if (n < p.start) return 'skipped';
  if (n > p.unlocked) return 'locked';
  return 'current';
}
/** Ujian hari ini mencakup satu minggu penuh? (hari terakhir minggu = ujian bab) */
export const isChapterTest = (track: Track, n: number) => isLastOfWeek(track, n);
