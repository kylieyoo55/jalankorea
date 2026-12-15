// Pengulangan berjarak (Leitner): 1, 3, 7, 14, 30 hari. Salah = kembali ke kotak 1 (besok).
export const INTERVALS = [0, 1, 3, 7, 14, 30];
export interface SrsCard { box: number; due: string }
export const dstr = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (n: number, from: Date = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return dstr(d); };

export function nextCard(prev: SrsCard | undefined, correct: boolean, today: Date = new Date()): SrsCard {
  const box = correct ? Math.min((prev?.box ?? 0) + 1, 5) : 1;
  return { box, due: addDays(INTERVALS[box], today) };
}
export function dueIds(srs: Record<string, SrsCard>, today: Date = new Date()): string[] {
  const t = dstr(today);
  return Object.entries(srs).filter(([, c]) => c.due <= t).sort((a, b) => a[1].box - b[1].box).map(([id]) => id);
}
