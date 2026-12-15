import { VOCAB } from './data';
import type { Vocab } from '../types';

/** Enam topik situasi, masing-masing dipandu satu karakter. Kosakata lama (tema t1..t9) dibagi ke topik ini. */
export interface Topic {
  id: string; char: string; name: string; ko: string; id_: string; en: string;
  charId: string; charEn: string; introId: string; introEn: string;
  themes: string[];
  /** warna kartu: latar, garis, isi bar */
  bg: string; border: string; bar: string; soft: string;
}
export const TOPICS: Topic[] = [
  { id: 'store', char: 'tiger', name: 'Beomi', ko: '편의점', id_: 'Minimarket', en: 'Convenience store', charId: 'Harimau kasir', charEn: 'Tiger cashier',
    introId: 'Angka, harga, uang, dan waktu. Semua yang kamu butuhkan di kasir.', introEn: 'Numbers, prices, money and time: everything at the checkout.',
    themes: ['t2'], bg: '#FFE3D8', border: '#FFB299', bar: '#EE7D5C', soft: '#FFF4EF' },
  { id: 'delivery', char: 'magpie', name: 'Kami', ko: '배달', id_: 'Kurir antar', en: 'Delivery rider', charId: 'Murai pengantar', charEn: 'Magpie rider',
    introId: 'Rumah, kamar, alamat, dan barang sehari-hari.', introEn: 'Home, rooms, addresses and everyday things.',
    themes: ['t4'], bg: '#D9F2EA', border: '#9ED9C7', bar: '#48BCA2', soft: '#F0FAF6' },
  { id: 'office', char: 'bear', name: 'Gomdol', ko: '회사', id_: 'Kantor & pabrik', en: 'Office life', charId: 'Beruang karyawan', charEn: 'Bear coworker',
    introId: 'Kata kerja di tempat kerja, keselamatan, dan kesehatan.', introEn: 'Workplace words, safety and health.',
    themes: ['t7', 't8', 't6'], bg: '#F6E7D8', border: '#E3C3A0', bar: '#C98F5C', soft: '#FBF4EC' },
  { id: 'food', char: 'shiba', name: 'Siru', ko: '포장마차', id_: 'Jajanan kaki lima', en: 'Street food', charId: 'Shiba koki', charEn: 'Shiba chef',
    introId: 'Makanan, rasa, dan cara memesan.', introEn: 'Food, tastes and ordering.',
    themes: ['t3'], bg: '#FFE8D1', border: '#F7C08F', bar: '#F09A4E', soft: '#FFF6EC' },
  { id: 'subway', char: 'rabbit', name: 'Tori', ko: '지하철', id_: 'Kereta & transportasi', en: 'Subway & transit', charId: 'Kelinci petugas', charEn: 'Rabbit conductor',
    introId: 'Bus, kereta, stasiun, dan menanyakan jalan.', introEn: 'Buses, trains, stations and asking the way.',
    themes: ['t5'], bg: '#ECE6FA', border: '#C9BDEE', bar: '#8E7CC3', soft: '#F7F4FD' },
  { id: 'cafe', char: 'otter', name: 'Suri', ko: '카페', id_: 'Kafe', en: 'Café barista', charId: 'Berang-berang barista', charEn: 'Otter barista',
    introId: 'Salam, perkenalan, dan ungkapan dasar untuk ngobrol.', introEn: 'Greetings, introductions and everyday phrases.',
    themes: ['t1', 't9'], bg: '#DDF0F4', border: '#A6D6E0', bar: '#4FA9BE', soft: '#F1F9FB' },
];
export const UNIT_SIZE = 15;
export const charImg = (char: string) => `/chars/${char}.webp`;
export const sceneImg = (char: string) => `/chars/${char}-scene.webp`;
export const getTopic = (id: string) => TOPICS.find((t) => t.id === id);

const cache = new Map<string, Vocab[]>();
export function topicWords(t: Topic): Vocab[] {
  let w = cache.get(t.id);
  if (!w) {
    w = VOCAB.filter((v) => t.themes.includes(v.theme)).sort((a, b) => t.themes.indexOf(a.theme) - t.themes.indexOf(b.theme) || a.step - b.step || a.id.localeCompare(b.id));
    cache.set(t.id, w);
  }
  return w;
}
export function units(t: Topic): Vocab[][] {
  const w = topicWords(t); const out: Vocab[][] = [];
  for (let i = 0; i < w.length; i += UNIT_SIZE) out.push(w.slice(i, i + UNIT_SIZE));
  // unit terakhir yang terlalu kecil digabung ke unit sebelumnya
  if (out.length > 1 && out[out.length - 1].length < 6) { const last = out.pop()!; out[out.length - 1].push(...last); }
  return out;
}
export const knownCount = (words: Vocab[], known: Record<string, 1>) => words.filter((w) => known[w.id]).length;
/** Unit yang sedang dipelajari: unit pertama yang belum selesai, atau unit terakhir. */
export function currentUnit(t: Topic, known: Record<string, 1>): number {
  const u = units(t); const i = u.findIndex((ws) => knownCount(ws, known) < ws.length);
  return i === -1 ? u.length - 1 : i;
}
/** Bagian di dalam topik kantor (18 unit) agar daftar tidak terlalu panjang. */
export const sections = (t: Topic) => (t.id === 'office' ? [{ from: 0, id_: 'Kerja & keselamatan', en: 'Work & safety' }, { from: 9, id_: 'Tubuh & kesehatan', en: 'Body & health' }] : []);
export const levelOf = (xp: number) => ({ level: Math.floor(xp / 200) + 1, into: xp % 200, need: 200 });
