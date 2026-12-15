// Memuat materi per minggu hanya saat dibutuhkan (aplikasi tetap ringan walau materinya 2 tahun).
import { useEffect, useState } from 'react';
import { weekOfDay, weeksFor, type Track, type Week } from './catalog';
import type { Day } from './types';

const cache = new Map<string, Day[]>();
const key = (track: Track, w: number) => `${track}:${w}`;

export async function loadWeek(track: Track, week: Week): Promise<Day[]> {
  if (!week.load) return [];
  const k = key(track, week.w);
  if (!cache.has(k)) cache.set(k, await week.load());
  return cache.get(k)!;
}
export const cachedWeek = (track: Track, w: number) => cache.get(key(track, w));

/** Hari-hari satu minggu. null = sedang dimuat. */
export function useWeekDays(track: Track, week: Week | null): Day[] | null {
  const [days, setDays] = useState<Day[] | null>(() => (week ? cachedWeek(track, week.w) ?? (week.load ? null : []) : null));
  useEffect(() => {
    let alive = true;
    if (!week) { setDays(null); return; }
    const c = cachedWeek(track, week.w);
    if (c) { setDays(c); return; }
    setDays(week.load ? null : []);
    loadWeek(track, week).then((d) => { if (alive) setDays(d); }).catch(() => { if (alive) setDays([]); });
    return () => { alive = false; };
  }, [track, week?.w]); // eslint-disable-line react-hooks/exhaustive-deps
  return days;
}

/** Semua hari yang ada materinya dari Hari from sampai Hari to (memuat minggu-minggu yang perlu saja). */
export async function loadRange(track: Track, from: number, to: number): Promise<Day[]> {
  const ws = weeksFor(track).filter((w) => w.load && w.to >= from && w.from <= to);
  const lists = await Promise.all(ws.map((w) => loadWeek(track, w)));
  const seen = new Set<number>();
  return lists.flat().filter((d) => d.n >= from && d.n <= to && !seen.has(d.n) && seen.add(d.n)).sort((a, b) => a.n - b.n);
}

/** Semua yang dibutuhkan untuk pelajaran/ujian satu hari: harinya, dan hari-hari minggu ini + minggu lalu. */
export interface DayCtx { day: Day; pool: Day[]; week: Week; chapterTest: boolean }
export async function loadDayCtx(track: Track, n: number): Promise<DayCtx | null> {
  const week = weekOfDay(track, n);
  const prev = weeksFor(track).find((w) => w.w === week.w - 1);
  const [cur, before] = await Promise.all([loadWeek(track, week), prev ? loadWeek(track, prev) : Promise.resolve([])]);
  const day = cur.find((d) => d.n === n);
  if (!day) return null;
  return { day, pool: [...before, ...cur], week, chapterTest: week.to === n };
}
export function useDayCtx(track: Track, n: number): DayCtx | null | 'missing' {
  const [ctx, setCtx] = useState<DayCtx | null | 'missing'>(null);
  useEffect(() => {
    let alive = true; setCtx(null);
    loadDayCtx(track, n).then((c) => { if (alive) setCtx(c ?? 'missing'); }).catch(() => { if (alive) setCtx('missing'); });
    return () => { alive = false; };
  }, [track, n]);
  return ctx;
}
