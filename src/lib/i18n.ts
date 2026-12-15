import type { Lang } from '../types';
/** Pasangan teks Indonesia/Inggris langsung di tempat dipakai: tr(lang)('Halo', 'Hello'). */
export const tr = (lang: Lang) => (id: string, en: string) => (lang === 'en' ? en : id);
export const explain = (e: { id: string; en?: string }, lang: Lang) => (lang === 'en' && e.en ? e.en : e.id);
export const meaning = (w: { meaningId: string; meaningEn: string | null }, lang: Lang) => (lang === 'en' && w.meaningEn ? w.meaningEn : w.meaningId);
export const example = (w: { exampleId: string; exampleEn: string | null }, lang: Lang) => (lang === 'en' && w.exampleEn ? w.exampleEn : w.exampleId);
