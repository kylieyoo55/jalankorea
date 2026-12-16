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
/** Susun kepingan (huruf jadi kata, atau kata jadi kalimat). sep '+' = huruf. listen = tampilkan tombol suara kalimat. */
export interface Build { kind: 'build'; prompt: L; pieces: string[]; answer: string[]; result: string; sub?: L; sep?: string; listen?: boolean }
/** Pasangkan kata Korea dengan artinya. */
export interface Match { kind: 'match'; prompt: L; pairs: [string, L][] }
/** Info / penjelasan singkat. */
export interface Info { kind: 'info'; title: L; body: L; art: string }
/** Radio TOPIK: percakapan pendek lalu pertanyaan. */
export interface Radio { kind: 'radio'; title: L; lines: { who: Speaker; ko: string; tr: L }[]; qs: Choice[] }

/** Halaman kartu kata: beberapa kata (biasanya 3) dalam satu layar, masing-masing dengan artinya. */
export interface CardPage { kind: 'cards'; title: L; cards: Card[] }
/** Situasi bergambar: foto tempat + kalimat-kalimat (dengan tombol suara). who = pembicara (untuk percakapan). */
export interface Scene { kind: 'scene'; title: L; bg: string; chars?: Speaker[]; dialog?: boolean; lines: { who?: Speaker; ko: string; tr: L }[] }
/** Latihan pengucapan: ucapkan kalimat, dinilai dengan pengenalan suara perangkat. */
export interface Speak { kind: 'speak'; ko: string; tr: L }

export type Step = Card | Choice | Build | Match | Info | Radio | CardPage | Scene | Speak;

/** Tahap dalam satu bab (struktur baru): 1 kata baru · 2 ulang & terapkan · 3 percakapan · 4 susun kalimat · 5 pengucapan · 6 ujian akhir. */
export type StageNo = 1 | 2 | 3 | 4 | 5 | 6;

/** Satu hari belajar (= satu pelajaran + satu ujian harian). Pada bab baru: satu hari = satu tahap (node). */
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
  /** bab struktur baru: nomor tahap. Tahap 1–5 terbuka berurutan tanpa ujian harian; tahap 6 = ujian akhir. */
  stage?: StageNo;
  /** bank soal ujian akhir (tahap 6): pilihan ganda + susun kepingan */
  bank?: { choices: Choice[]; builds: Build[] };
}
