// Alat bantu menulis materi. Dipakai oleh file-file di data/weeks/.
import { L, type Card, type Choice, type Opt, type Radio, type Speaker, type Step } from './types';

/** Kartu kata. */
export const card = (ko: string, id: string, en: string, art: string, o: Partial<Card> = {}): Card => ({ kind: 'card', ko, m: L(id, en), art, ...o });

/** Kartu kata dengan contoh kalimat. */
export const word = (ko: string, id: string, en: string, art: string, exKo?: string, exId?: string, exEn?: string, o: Partial<Card> = {}): Card =>
  card(ko, id, en, art, { ...(exKo ? { ex: { ko: exKo, m: L(exId ?? '', exEn ?? '') } } : {}), ...o });

/** Kartu pola tata bahasa (tidak dipakai untuk soal dengar). */
export const gram = (pattern: string, id: string, en: string, exKo: string, exId: string, exEn: string): Card =>
  card(pattern, id, en, '📐', { gram: true, ex: { ko: exKo, m: L(exId, exEn) }, say: exKo });

/** Pilihan ganda. */
export const ch = (prompt: L, options: (string | L | Opt)[], answer: number, o: Partial<Choice> = {}): Choice =>
  ({ kind: 'choice', prompt, options: options.map((x) => (typeof x === 'object' && 't' in x ? x : { t: x as string | L })), answer, ...o });

/** Soal kalimat: isi yang kosong / pilih jawaban yang cocok. */
export const sent = (id: string, en: string, options: (string | L | Opt)[], answer: number, exId?: string, exEn?: string): Choice =>
  ch(L(id, en), options, answer, { skill: 'sentence', ...(exId ? { explain: L(exId, exEn ?? exId) } : {}) });

export const listen = L('Dengar & pilih!', 'Listen & choose!');

/** Dengar bunyi lalu pilih huruf/kata. */
export const hear = (audio: string, opts: string[], answer: number, grid = true): Choice => ch(listen, opts, answer, { audio, grid, skill: 'listen' });

/** Dengar kalimat lalu pilih artinya. */
export const hearSent = (audio: string, opts: [string, string][], answer: number): Choice =>
  ch(L('Dengar kalimatnya. Apa artinya?', 'Listen. What does it mean?'), opts.map(([id, en]) => L(id, en)), answer, { audio, skill: 'listen' });

/** Susun huruf jadi kata. */
export const build = (id: string, en: string, pieces: string[], answer: string[], result: string): Step =>
  ({ kind: 'build', prompt: L(`Susun "${result}" (${id})`, `Build "${result}" (${en})`), pieces, answer, result, sep: '+' });

/** Susun kata jadi kalimat (urutan benar = urutan words). */
export const order = (id: string, en: string, words: string[]): Step =>
  ({ kind: 'build', prompt: L('Susun kalimatnya', 'Put the sentence in order'), sub: L(id, en), pieces: words, answer: words, result: words.join(' '), sep: ' ' });

/** Pasangkan kata dengan artinya. */
export const match = (pairs: [string, string, string][]): Step => ({ kind: 'match', prompt: L('Pasangkan', 'Match the pairs'), pairs: pairs.map(([ko, id, en]) => [ko, L(id, en)]) });

/** Kartu info. */
export const info = (tid: string, ten: string, bid: string, ben: string, art: string): Step => ({ kind: 'info', title: L(tid, ten), body: L(bid, ben), art });

/** Pilih gambar yang cocok dengan kata. */
export const pic = (ko: string, opts: [string, string, string][], answer = 0): Choice =>
  ch(L(`Pilih gambar "${ko}"`, `Pick the picture for "${ko}"`), opts.map(([art, id, en]) => ({ t: L(id, en), art })), answer, { grid: true });

/** Pertanyaan pilih huruf (tanpa suara). */
export const whichLetter = (id: string, en: string, opts: string[], answer: number): Choice => ch(L(id, en), opts, answer, { grid: true });

/** Radio TOPIK. lines: [pembicara, kalimat Korea, arti id, arti en]. */
export const radio = (tid: string, ten: string, lines: [Speaker, string, string, string][], qs: Choice[]): Radio =>
  ({ kind: 'radio', title: L(tid, ten), lines: lines.map(([who, ko, id, en]) => ({ who, ko, tr: L(id, en) })), qs: qs.map((q) => ({ ...q, skill: 'listen' as const })) });

/** Pertanyaan Radio. */
export const rq = (id: string, en: string, options: (string | L | Opt)[], answer: number): Choice => ch(L(id, en), options, answer, { skill: 'listen' });

export { L };
