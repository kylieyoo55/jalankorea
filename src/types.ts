export type Lang = 'id' | 'en';
export type Category = 'kosakata' | 'tata' | 'bacaan' | 'dengar';

export interface Option { no: number; text: string; textEn?: string }
export interface Question {
  id: string;
  section: 'READING' | 'LISTENING';
  category: Category;
  type: 'V' | 'G' | 'R' | 'L' | 'A'; // A = soal dengar otomatis dari kosakata (dipakai di ujian dan klinik)
  targetLevel: number;
  step: number;
  tag: string;
  pattern?: string | null; // pola tata bahasa (untuk soal tata bahasa)
  prompt: string;
  passage: string | null;
  audioText: string | null; // dibacakan TTS, atau diganti file mp3 lewat audioUrl
  audioUrl?: string | null;
  options: Option[];
  correct: number; // 1..4
  explanation: { id: string; en?: string };
}
export interface Vocab {
  id: string; ko: string; meaningId: string; meaningEn: string | null; theme: string;
  exampleKo: string; exampleId: string; exampleEn: string | null; step: number;
}
export interface Week { week: number; level: number; ko: string; id: string }
export interface AnswerLog { questionId: string; selected: number; correct: boolean; timeSec: number }
