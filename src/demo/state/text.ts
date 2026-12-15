// Teks dua bahasa: pilih id / en sesuai bahasa pengguna.
import type { L, Opt } from '../data/types';

export type Lang = 'id' | 'en';

/** Ambil teks sesuai bahasa. String biasa (Korea) dikembalikan apa adanya. */
export const tx = (lang: Lang) => (l: L | string) => (typeof l === 'string' ? l : lang === 'en' ? l.en : l.id);
/** Teks langsung: T('Indonesia', 'English'). */
export const tt = (lang: Lang) => (id: string, en: string) => (lang === 'en' ? en : id);
export const optText = (o: Opt, lang: Lang) => tx(lang)(o.t);

/** Bahasa perangkat: Indonesia/Melayu → id, selain itu → en. */
export function deviceLang(): Lang {
  if (typeof navigator === 'undefined') return 'id';
  const l = (navigator.languages?.[0] ?? navigator.language ?? 'id').toLowerCase();
  return /^(id|in|ms)\b/.test(l) ? 'id' : 'en';
}
