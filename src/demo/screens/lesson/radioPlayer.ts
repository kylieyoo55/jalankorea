// Memutar percakapan Radio baris demi baris, dengan suara laki-laki/perempuan sesuai tokoh.
import { speak, stop } from '../../../lib/speech';
import { CHAR_VOICE } from '../../data/characters';
import type { Radio } from '../../data/types';
import { VOICE_RATE } from '../shared';

let run = 0;

/** Suara tiap tokoh dalam satu percakapan. Dua tokoh berjenis kelamin sama tidak boleh terdengar sama:
 *  tokoh kedua memakai suara Google gratis di perangkat dengan nada berbeda. */
function voicesFor(lines: Radio['lines']) {
  const taken = new Map<string, number>(); const out = new Map<string, { voice: 'male' | 'female'; device?: boolean; pitch?: number }>();
  for (const { who } of lines) {
    if (out.has(who)) continue;
    const voice = CHAR_VOICE[who] ?? 'female'; const k = taken.get(voice) ?? 0; taken.set(voice, k + 1);
    out.set(who, k === 0 ? { voice } : { voice, device: true, pitch: voice === 'male' ? 0.45 + 0.15 * (k % 2) : 1.35 - 0.2 * (k % 2) });
  }
  return out;
}
/** Putar semua baris. Bila perangkat tidak memberi tanda selesai, lanjut sendiri setelah perkiraan waktu. */
export function playLines(lines: Radio['lines'], onLine?: (i: number) => void, onDone?: () => void) {
  const me = ++run; let i = 0; const vs = voicesFor(lines);
  const next = () => {
    if (me !== run) return;
    if (i >= lines.length) { onLine?.(-1); onDone?.(); return; }
    onLine?.(i);
    let moved = false; const go = () => { if (moved) return; moved = true; i++; setTimeout(next, 350); };
    const ok = speak(lines[i].ko, { rate: VOICE_RATE, onEnd: go, ...vs.get(lines[i].who) });
    // cadangan bila tidak ada tanda selesai: perkiraan lama bicara, diperpanjang sesuai kecepatan
    setTimeout(go, ok ? (1500 + lines[i].ko.length * 260) / VOICE_RATE : 900);
  };
  next();
}
/** Putar satu baris dengan suara tokoh yang sama seperti saat diputar semua. */
export function playOne(lines: Radio['lines'], i: number) { run++; speak(lines[i].ko, { rate: VOICE_RATE, ...voicesFor(lines).get(lines[i].who) }); }
/** Hentikan pemutaran. */
export function stopLines() { run++; stop(); }
