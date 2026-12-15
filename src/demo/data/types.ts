// Bentuk data materi belajar. Semua teks punya dua bahasa: id (Indonesia) dan en (English).

export interface L { id: string; en: string }
export const L = (id: string, en: string): L => ({ id, en });

export type Char = 'tiger' | 'magpie' | 'bear' | 'shiba' | 'rabbit' | 'otter';
/** Pembicara: karakter utama, atau tokoh pendukung (staf, ibu, ayah, ajumma, sopir, dokter). */
export type Npc = 'staff' | 'mom' | 'dad' | 'ajumma' | 'driver' | 'doctor' | 'boss' | 'clerk' | 'pharmacist' | 'police';
export type Speaker = Char | Npc;

/** Jenis kemampuan yang diuji (dipakai untuk rincian hasil ujian). */
export type Skill = 'vocab' | 'listen' | 'sentence';

/** Pilihan jawaban: teks Korea (string) atau teks terjemahan (L), dengan gambar opsional. */
export interface Opt { t: string | L; art?: string }

/** Kartu kata / huruf / pola tata bahasa. gram = pola tata bahasa (tidak dipakai untuk soal dengar). */
export interface Card { kind: 'card'; ko: string; m: L; art: string; rom?: string; ex?: { ko: string; m: L }; char?: Char; say?: string; gram?: boolean }
/** Pilihan ganda. audio = teks yang dibacakan. */
export interface Choice { kind: 'choice'; prompt: L; ko?: string; audio?: string; art?: string; options: Opt[]; answer: number; explain?: L; grid?: boolean; skill?: Skill }
/** Susun kepingan (huruf jadi kata, atau kata jadi kalimat). sep '+' = huruf. */
export interface Build { kind: 'build'; prompt: L; pieces: string[]; answer: string[]; result: string; sub?: L; sep?: string }
/** Pasangkan kata Korea dengan artinya. */
export interface Match { kind: 'match'; prompt: L; pairs: [string, L][] }
/** Info / penjelasan singkat. */
export interface Info { kind: 'info'; title: L; body: L; art: string }
/** Radio TOPIK: percakapan pendek lalu pertanyaan. */
export interface Radio { kind: 'radio'; title: L; lines: { who: Speaker; ko: string; tr: L }[]; qs: Choice[] }

export type Step = Card | Choice | Build | Match | Info | Radio;

/** Satu hari belajar (= satu pelajaran + satu ujian harian). */
export interface Day {
  n: number;
  title: L;
  ko: string;
  chars: Char[];
  goal: L;
  intro: L;
  scene: string;
  /** gambar sampul pelajaran (nama file di public/art) */
  cover?: string;
  steps: Step[];
}
