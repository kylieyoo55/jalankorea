import { useSyncExternalStore } from 'react';
import { dstr, addDays, nextCard, type SrsCard } from './srs';
import { recordTag, type TagState } from './mastery';
import { NSTEP, getQuestion } from './data';
import type { Lang } from '../types';
import type { ExamRecord } from './exam';
import { emptyOnboard, type Onboard } from './onboarding';

export interface AppState {
  lang: Lang; step: number; cur: number;
  prog: Record<number, Record<string, boolean>>;
  xp: number; streak: number; last: string; days: Record<string, number>; sessions: Record<string, number>;
  srs: Record<string, SrsCard>; wrong: Record<string, number>; tags: TagState;
  exams: { d: string; score: number; ok: number; n: number }[];
  exh: ExamRecord[]; exn: number; seen: Record<string, 1>;
  placed: boolean; needHangul: boolean; hangulDone: boolean; hangulLesson: number;
  /** Kosakata per topik: jadwal ulang, kata yang sudah dikuasai, kata favorit. */
  words: Record<string, SrsCard>; known: Record<string, 1>; fav: Record<string, 1>;
  /** Tanggal mulai uji coba (YYYY-MM-DD). */
  trialStart: string;
  /** Langganan aktif sampai tanggal ini (diisi server setelah pembayaran). */
  paidUntil: string | null;
  /** Jawaban onboarding (S06–S12). */
  onboard: Onboard;
  /** Layar sambutan (S02) sudah dilewati. */
  welcomed: boolean;
  /** Bahasa aplikasi sudah dipilih pengguna (S00). */
  langChosen: boolean;
  /** Pengaturan suara (S32). */
  sfx: boolean; autoplay: boolean;
}
const KEY = 'jalanKorea1';
export const initialState = (): AppState => ({
  lang: 'id', step: 1, cur: 1, prog: {}, xp: 0, streak: 0, last: '', days: {}, sessions: {},
  srs: {}, wrong: {}, tags: {}, exams: [], exh: [], exn: 0, seen: {}, placed: false, needHangul: false, hangulDone: false, hangulLesson: 0,
  words: {}, known: {}, fav: {}, trialStart: dstr(), paidUntil: null,
  onboard: emptyOnboard(), welcomed: false, langChosen: false, sfx: true, autoplay: true,
});
function load(): AppState {
  try { const raw = localStorage.getItem(KEY); if (raw) { const v = JSON.parse(raw); return { ...initialState(), ...v, langChosen: v.langChosen ?? !!v.welcomed, onboard: { ...emptyOnboard(), ...(v.onboard ?? {}) } }; } } catch { /* abaikan */ }
  return initialState();
}
/** Jawaban latihan kosakata: XP, hari beruntun, jadwal ulang, dan tanda "sudah dikuasai". */
export function applyWord(s: AppState, wid: string, ok: boolean, today = new Date()): AppState {
  const t = dstr(today);
  const streak = s.last === t ? s.streak : s.last === addDays(-1, today) ? s.streak + 1 : 1;
  return {
    ...s, streak, last: t,
    xp: s.xp + (ok ? 10 : 0),
    days: { ...s.days, [t]: (s.days[t] ?? 0) + (ok ? 10 : 0) },
    words: { ...s.words, [wid]: nextCard(s.words[wid], ok, today) },
    known: ok ? { ...s.known, [wid]: 1 } : s.known,
  };
}
let state: AppState = load();
const listeners = new Set<() => void>();
function set(next: AppState) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* mode privat */ }
  listeners.forEach((l) => l());
}
export const getState = () => state;
export const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const resetState = (s: AppState = initialState()) => set(s);
export const useStore = () => useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => state, () => state);

/** Reducer murni: mudah diuji, tidak menyentuh localStorage. */
export function applyAnswer(s: AppState, qid: string, ok: boolean, today = new Date()): AppState {
  const q = getQuestion(qid);
  const t = dstr(today);
  let wrong = { ...s.wrong };
  if (!ok) wrong[qid] = 0;
  else if (wrong[qid] !== undefined) { wrong[qid] += 1; if (wrong[qid] >= 2) delete wrong[qid]; }
  const xp = s.xp + (ok ? 10 : 0);
  const days = { ...s.days, [t]: (s.days[t] ?? 0) + (ok ? 10 : 0) };
  const streak = s.last === t ? s.streak : s.last === addDays(-1, today) ? s.streak + 1 : 1;
  return {
    ...s, xp, days, streak, last: t, wrong,
    srs: { ...s.srs, [qid]: nextCard(s.srs[qid], ok, today) },
    tags: q ? recordTag(s.tags, q.tag, ok) : s.tags,
  };
}
export const actions = {
  answer: (qid: string, ok: boolean) => set(applyAnswer(state, qid, ok)),
  answerWord: (wid: string, ok: boolean) => set(applyWord(state, wid, ok)),
  toggleFav: (wid: string) => { const fav = { ...state.fav }; if (fav[wid]) delete fav[wid]; else fav[wid] = 1; set({ ...state, fav }); },
  setPaidUntil: (paidUntil: string | null) => set({ ...state, paidUntil }),
  setLang: (lang: Lang) => set({ ...state, lang }),
  chooseLang: (lang: Lang) => set({ ...state, lang, langChosen: true }),
  setWelcomed: () => set({ ...state, welcomed: true }),
  setPref: (p: Partial<Pick<AppState, 'sfx' | 'autoplay'>>) => set({ ...state, ...p }),
  setOnboard: (p: Partial<Onboard>) => set({ ...state, onboard: { ...state.onboard, ...p } }),
  /** Ulangi onboarding dari pengaturan: progres tetap, hanya titik mulai dan saran yang berubah. */
  redoOnboard: () => set({ ...state, onboard: { ...state.onboard, done: false } }),
  /** Selesai onboarding: buka langkah TOPIK awal dan tandai perlu Hangul. */
  completeOnboard: (step: number, needHangul: boolean) => set({
    ...state, onboard: { ...state.onboard, done: true, at: dstr() },
    step: Math.max(state.step, step), cur: Math.max(state.step, step),
    needHangul: needHangul && !state.hangulDone, placed: state.placed || state.onboard.placedStep !== null,
  }),
  markTask: (step: number, task: string) => set({ ...state, prog: { ...state.prog, [step]: { ...state.prog[step], [task]: true } } }),
  openStep: (cur: number) => set({ ...state, cur: Math.min(Math.max(1, cur), state.step) }),
  nextStep: () => {
    const done = Object.values(state.prog[state.cur] ?? {}).filter(Boolean).length;
    if (state.cur !== state.step || done < 9 || state.step >= NSTEP) return;
    const t = dstr();
    set({ ...state, step: state.step + 1, cur: state.step + 1, sessions: { ...state.sessions, [t]: (state.sessions[t] ?? 0) + 1 } });
  },
  finishPlacement: (start: number, needHangul: boolean) =>
    set({ ...state, placed: true, needHangul, hangulDone: !needHangul || state.hangulDone, step: Math.max(state.step, start), cur: Math.max(state.step, start) }),
  hangulProgress: (lesson: number, total: number) => set({ ...state, hangulLesson: lesson, hangulDone: lesson >= total, needHangul: lesson < total }),
  addExam: (e: AppState['exams'][number]) => set({ ...state, exams: [...state.exams, e].slice(-10) }),
  /** Simpan ujian lengkap (soal dan jawaban) agar hasilnya bisa dilihat dan ujiannya diulang. */
  saveExam: (r: Omit<ExamRecord, 'id'>) => {
    const seen = { ...state.seen }; r.qs.forEach((id) => { seen[id] = 1; });
    const id = state.exn + 1;
    set({ ...state, exn: id, seen, exh: [...state.exh, { ...r, id }].slice(-60), exams: [...state.exams, { d: r.d, score: r.score, ok: r.ok, n: r.n }].slice(-10) });
    return id;
  },
};
