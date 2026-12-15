// Bentuk data ujian simulasi (Tryout).
import type { L } from '../types';

export type MockKind = 'eps' | 'topik1' | 'topik2';
export type Sec = 'L' | 'R';

export interface MockQ {
  id: string;
  sec: Sec;
  prompt: string | L;
  /** teks bacaan (hanya untuk membaca) */
  passage?: string;
  /** teks yang dibacakan (hanya untuk mendengar) */
  audio?: string;
  options: (string | L)[];
  answer: number;
  explain?: string | L;
}

export interface MockSection { sec: Sec; name: L; count: number; min: number }
export interface MockSpec { id: string; kind: MockKind; n: number; title: L; sections: MockSection[] }
