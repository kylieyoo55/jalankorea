// Enam karakter Jalan Korea: nama, dan suara di Radio TOPIK.
import { L, type Char, type Npc, type Speaker } from './types';

export const CHARS: Char[] = ['tiger', 'magpie', 'bear', 'shiba', 'rabbit', 'otter'];

export const CHAR_NAME: Record<Char, string> = { tiger: 'Beomi', magpie: 'Kami', bear: 'Gomdol', shiba: 'Siru', rabbit: 'Tori', otter: 'Suri' };

/** Suara tiap karakter. Ganti di sini bila ada karakter laki-laki lain. */
export const CHAR_VOICE: Record<Speaker, 'male' | 'female'> = {
  tiger: 'male', magpie: 'female', bear: 'female', shiba: 'female', rabbit: 'female', otter: 'female',
  staff: 'female', mom: 'female', dad: 'male', ajumma: 'female', driver: 'male', doctor: 'female', boss: 'male', clerk: 'female',
};

/** Tokoh pendukung: nama dan gambar emoji. */
export const NPC: Record<Npc, { name: L; art: string }> = {
  staff: { name: L('Kasir', 'Cashier'), art: '🧑‍💼' },
  mom: { name: L('Ibu', 'Mom'), art: '👩' },
  dad: { name: L('Ayah', 'Dad'), art: '👨' },
  ajumma: { name: L('Ajumma', 'Ajumma'), art: '👵' },
  driver: { name: L('Sopir', 'Driver'), art: '🚕' },
  doctor: { name: L('Dokter', 'Doctor'), art: '🧑‍⚕️' },
  boss: { name: L('Ketua tim', 'Team leader'), art: '👷' },
  clerk: { name: L('Petugas', 'Clerk'), art: '🧑‍💼' },
};
export const isNpc = (s: Speaker): s is Npc => s in NPC;
