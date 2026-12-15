// Efek suara kecil, dibuat langsung dengan Web Audio (tanpa file). Bisa dimatikan di Profil.
import { getDemo } from '../state/store';

let ctx: AudioContext | null = null;
function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!A) return null;
  if (!ctx) ctx = new A();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}
/** Nada berurutan: [frekuensi Hz, mulai detik, lama detik]. */
function play(notes: [number, number, number][], type: OscillatorType = 'sine', vol = 0.18) {
  if (!getDemo().sfx) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + 0.01;
  for (const [f, at, len] of notes) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0 + at);
    g.gain.setValueAtTime(0.0001, t0 + at);
    g.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
    o.connect(g).connect(c.destination);
    o.start(t0 + at); o.stop(t0 + at + len + 0.02);
  }
}
export const sfx = {
  /** jawaban benar: "ding-ding" naik */
  ok: () => play([[880, 0, 0.12], [1318, 0.09, 0.22]], 'sine', 0.2),
  /** combo 3+: tiga nada */
  combo: () => play([[880, 0, 0.1], [1108, 0.08, 0.1], [1318, 0.16, 0.24]], 'sine', 0.2),
  /** jawaban salah: nada rendah turun */
  bad: () => play([[220, 0, 0.16], [174, 0.12, 0.26]], 'triangle', 0.22),
  /** ketukan pilihan saat ujian (tanpa membocorkan benar/salah) */
  tap: () => play([[660, 0, 0.06]], 'sine', 0.1),
  /** lulus / hari selesai */
  win: () => play([[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1046, 0.36, 0.4]], 'triangle', 0.2),
  /** gagal ujian */
  lose: () => play([[392, 0, 0.2], [330, 0.18, 0.2], [262, 0.36, 0.4]], 'triangle', 0.18),
};
