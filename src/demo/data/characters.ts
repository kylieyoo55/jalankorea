// Enam karakter Jalan Korea: nama, dan suara di Radio TOPIK.
import { L, type Char, type Npc, type Speaker } from './types';

export const CHARS: Char[] = ['tiger', 'magpie', 'bear', 'shiba', 'rabbit', 'otter'];

export const CHAR_NAME: Record<Char, string> = { tiger: 'Beomi', magpie: 'Kami', bear: 'Gomdol', shiba: 'Siru', rabbit: 'Tori', otter: 'Suri' };

/** Suara tiap karakter. Ganti di sini bila ada karakter laki-laki lain. */
export const CHAR_VOICE: Record<Speaker, 'male' | 'female'> = {
  tiger: 'male', magpie: 'female', bear: 'female', shiba: 'female', rabbit: 'female', otter: 'female',
  staff: 'female', mom: 'female', dad: 'male', ajumma: 'female', driver: 'male', doctor: 'female', boss: 'male', clerk: 'female', pharmacist: 'male', police: 'male',
};

/** Tokoh pendukung: nama, emoji cadangan, dan gambar (public/art/npc). */
export const NPC: Record<Npc, { name: L; art: string; pic: string }> = {
  staff: { name: L('Kasir', 'Cashier'), art: '🧑‍💼', pic: 'npc-store-clerk' },
  mom: { name: L('Ibu', 'Mom'), art: '👩', pic: 'npc-mom' },
  dad: { name: L('Ayah', 'Dad'), art: '👨', pic: 'npc-dad' },
  ajumma: { name: L('Ajumma', 'Ajumma'), art: '👵', pic: 'npc-market-ajumma' },
  driver: { name: L('Sopir', 'Driver'), art: '🚕', pic: 'npc-taxi-driver' },
  doctor: { name: L('Dokter', 'Doctor'), art: '🧑‍⚕️', pic: 'npc-doctor' },
  boss: { name: L('Ketua tim', 'Team leader'), art: '👷', pic: 'npc-factory-manager' },
  clerk: { name: L('Petugas', 'Clerk'), art: '🧑‍💼', pic: 'npc-bank-teller' },
  pharmacist: { name: L('Apoteker', 'Pharmacist'), art: '🧑‍⚕️', pic: 'npc-pharmacist' },
  police: { name: L('Polisi', 'Police officer'), art: '👮', pic: 'npc-police' },
};
export const isNpc = (s: Speaker): s is Npc => s in NPC;
