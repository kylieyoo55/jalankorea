// Alat kecil yang dipakai semua layar.
import { speak } from '../../lib/speech';
import { useDemo } from '../state/store';
import { tt, tx } from '../state/text';

/** Kecepatan suara di pelajaran (1 = normal). Ubah di sini untuk memperlambat/mempercepat semua suara. */
export const VOICE_RATE = 0.75;
/** Ucapkan teks Korea dengan suara perangkat (sedikit lambat). */
export const say = (t: string, voice?: 'male' | 'female') => speak(t, { rate: VOICE_RATE, voice });

/** Status + fungsi teks dua bahasa: const { s, T, t } = useText(); */
export function useText() {
  const s = useDemo();
  return { s, lang: s.lang, T: tt(s.lang), t: tx(s.lang) };
}
