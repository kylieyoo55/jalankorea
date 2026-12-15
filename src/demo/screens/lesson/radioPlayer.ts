// Memutar percakapan Radio baris demi baris, dengan suara laki-laki/perempuan sesuai tokoh.
import { speak, stop } from '../../../lib/speech';
import { CHAR_VOICE } from '../../data/characters';
import type { Radio } from '../../data/types';

let run = 0;
/** Putar semua baris. Bila perangkat tidak memberi tanda selesai, lanjut sendiri setelah perkiraan waktu. */
export function playLines(lines: Radio['lines'], onLine?: (i: number) => void, onDone?: () => void) {
  const me = ++run; let i = 0;
  const next = () => {
    if (me !== run) return;
    if (i >= lines.length) { onLine?.(-1); onDone?.(); return; }
    onLine?.(i);
    let moved = false; const go = () => { if (moved) return; moved = true; i++; setTimeout(next, 350); };
    const ok = speak(lines[i].ko, { rate: 0.85, onEnd: go, voice: CHAR_VOICE[lines[i].who] });
    setTimeout(go, ok ? 1500 + lines[i].ko.length * 260 : 900);
  };
  next();
}
/** Hentikan pemutaran. */
export function stopLines() { run++; stop(); }
