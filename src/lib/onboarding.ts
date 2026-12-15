import { HANGUL, NSTEP } from './data';
import { TOPICS, units, currentUnit, knownCount } from './topics';
import type { AppState } from './store';

// Onboarding (S06–S12): tujuan, jadwal ujian, level, cara mulai, target harian.
// Jawaban menentukan pelajaran pertama dan "Belajar hari ini" di beranda.

export type Goal = 'exam' | 'passed' | 'life';
export type ExamWhen = '1m' | '3m' | '6m' | 'later' | 'unknown';
/** 0 = belum bisa baca Hangul, 1 = bisa baca, sedikit kata, 2 = kalimat mudah, 3 = pernah belajar/ujian EPS-TOPIK */
export type SelfLevel = 0 | 1 | 2 | 3;
export type StartPath = 'basic' | 'test' | 'topik';
export type Daily = 15 | 30 | 60 | 120;

export interface Onboard {
  goal: Goal; exam: ExamWhen; examDate: string | null; level: SelfLevel; path: StartPath; daily: Daily;
  /** langkah TOPIK hasil tes penempatan (null bila tidak tes) */
  placedStep: number | null;
  done: boolean; at: string | null;
}
export const emptyOnboard = (): Onboard => ({ goal: 'exam', exam: 'unknown', examDate: null, level: 1, path: 'basic', daily: 30, placedStep: null, done: false, at: null });

/** Cara mulai yang disarankan (lencana "Disarankan" di S09). */
export const recommendPath = (level: SelfLevel): StartPath => (level <= 1 ? 'basic' : 'test');
/** Target harian yang disarankan dari jadwal ujian (lencana di S10). */
export const recommendDaily = (o: Pick<Onboard, 'goal' | 'exam'>): Daily =>
  o.goal !== 'exam' ? 30 : o.exam === '1m' || o.exam === '3m' ? 120 : o.exam === '6m' ? 60 : 30;

/** Sesi TOPIK per hari untuk tiap target (1 sesi ≈ 1 jam, 6 hari seminggu). */
export const sessionsPerDay = (d: Daily) => ({ 15: 0.25, 30: 0.5, 60: 1, 120: 2 })[d];
/** Perkiraan minggu sampai ujian (pakai batas atas tiap pilihan). */
export function weeksLeft(o: Pick<Onboard, 'exam' | 'examDate'>, today = new Date()): number | null {
  if (o.examDate) {
    const d = new Date(o.examDate + 'T00:00:00').getTime();
    return isNaN(d) ? null : Math.max(0, Math.ceil((d - today.getTime()) / (7 * 86400000)));
  }
  return ({ '1m': 4, '3m': 13, '6m': 26, later: 52, unknown: null } as const)[o.exam];
}

export type First = 'hangul' | 'topic' | 'topik';
export interface Plan {
  first: First;
  /** langkah TOPIK awal */
  step: number;
  /** urutan jalur, untuk ditampilkan di S12 */
  route: ('hangul' | 'store' | 'topik')[];
  needHangul: boolean;
  weeks: number | null;
  /** bagian kursus yang selesai sebelum ujian dengan target harian ini (0..1), null bila tanggal tidak diketahui */
  reach: number | null;
  /** waktu terlalu sedikit untuk menyelesaikan kursus */
  tight: boolean;
}
/** Titik mulai dari jawaban onboarding. Fungsi murni (diuji di selftest). */
export function planFor(o: Onboard, today = new Date()): Plan {
  const needHangul = o.level === 0;
  const step = o.path === 'test' && o.placedStep ? o.placedStep : 1;
  let first: First; let route: Plan['route'];
  if (o.path === 'basic') { first = needHangul ? 'hangul' : 'topic'; route = needHangul ? ['hangul', 'store', 'topik'] : ['store', 'topik']; }
  else if (o.goal === 'life' && o.path !== 'test') { first = 'topic'; route = ['store', 'topik']; }
  else { first = 'topik'; route = needHangul ? ['hangul', 'topik'] : ['topik']; }
  const weeks = o.goal === 'exam' ? weeksLeft(o, today) : null;
  const remaining = NSTEP - step + 1;
  const reach = weeks === null ? null : Math.min(1, (weeks * 6 * sessionsPerDay(o.daily)) / remaining);
  return { first, step, route, needHangul, weeks, reach, tight: reach !== null && reach < 1 };
}

// ---------------- "Belajar hari ini" di beranda (S13) ----------------
export type NextLesson =
  | { kind: 'hangul'; lesson: number }
  | { kind: 'topic'; topic: string; unit: number }
  | { kind: 'topik'; step: number; done: number };
/** Pelajaran berikutnya menurut rencana onboarding. Fungsi murni. */
export function nextLesson(s: Pick<AppState, 'onboard' | 'needHangul' | 'hangulDone' | 'hangulLesson' | 'known' | 'cur' | 'prog'>): NextLesson {
  const o = s.onboard;
  if (s.needHangul && !s.hangulDone && o.path === 'basic') return { kind: 'hangul', lesson: Math.min(s.hangulLesson, HANGUL.length - 1) };
  const wordsFirst = o.path === 'basic' || (o.goal === 'life' && o.path !== 'test');
  if (wordsFirst) {
    const tp = TOPICS.find((t) => units(t).some((u) => knownCount(u, s.known) < u.length));
    // setelah topik minimarket selesai, jalur dasar lanjut ke TOPIK (kecuali tujuan hidup sehari-hari)
    const storeDone = units(TOPICS[0]).every((u) => knownCount(u, s.known) === u.length);
    if (tp && (o.goal === 'life' || !storeDone)) return { kind: 'topic', topic: tp.id, unit: currentUnit(tp, s.known) };
  }
  return { kind: 'topik', step: s.cur, done: Object.values(s.prog[s.cur] ?? {}).filter(Boolean).length };
}
/** Target XP harian dari target menit (±10 XP per menit belajar aktif). */
export const dailyXpGoal = (d: Daily) => d * 10;
