// Susun kepingan (huruf jadi suku kata, atau kata jadi kalimat).
import { useEffect, useMemo, useState } from 'react';
import type { Build } from '../../../data/types';
import { shuffle } from '../../../state/random';
import { AudioBtn } from '../../../ui';
import { say, useText } from '../../shared';

export default function BuildView({ b, onAnswer }: { b: Build; onAnswer: (ok: boolean) => void }) {
  const { T, t } = useText();
  const tiles = useMemo(() => shuffle(b.pieces.map((p, i) => ({ p, i }))), [b]);
  const [sel, setSel] = useState<number[]>([]);
  const [done, setDone] = useState<null | boolean>(null);
  useEffect(() => { setSel([]); setDone(null); }, [b]);
  const add = (i: number) => {
    if (done !== null || sel.includes(i)) return;
    const n = [...sel, i]; setSel(n);
    if (n.length === b.answer.length) {
      const ok = n.map((k) => tiles[k].p).join('|') === b.answer.join('|');
      setDone(ok); if (ok) say(b.result); setTimeout(() => onAnswer(ok), 450);
    }
  };
  const word = b.sep !== '+';
  return (
    <div className="flex flex-1 flex-col pt-3">
      <h1 className="text-center text-[20px] font-bold leading-snug">{t(b.prompt)}</h1>
      {b.sub && <p className={`mt-1 text-center text-ink-mute ${b.listen ? 'text-[16px] font-semibold text-ink-soft' : 'text-sm'}`}>{t(b.sub)}</p>}
      {b.listen && <div className="mt-3"><AudioBtn onClick={() => say(b.result)} label={T('Dengar kalimatnya', 'Hear the sentence')} /></div>}
      <div className={`${b.listen ? 'mt-5' : 'mt-8'} flex min-h-[76px] flex-wrap items-center justify-center gap-2 rounded-3xl border-2 border-dashed p-3 ${done === true ? 'border-mint bg-mint-soft' : done === false ? 'anim-shake border-peach-dark bg-peach-soft' : 'border-line bg-white'}`}>
        {b.answer.map((_, k) => (
          <span key={k} className="flex items-center gap-2">
            {k > 0 && !word && <span className="text-ink-mute">+</span>}
            <button onClick={() => done === null && setSel(sel.filter((_, j) => j < k))} className={`kr flex h-14 min-w-[52px] items-center justify-center rounded-xl px-3 ${word ? 'text-lg' : 'text-2xl'} font-bold ${sel[k] !== undefined ? 'bg-white shadow-card' : 'border-2 border-line'}`}>{sel[k] !== undefined ? tiles[sel[k]].p : ''}</button>
          </span>
        ))}
        {done === true && !word && <span className="kr ml-1 text-3xl font-bold text-mint-dark">= {b.result}</span>}
      </div>
      {done === true && word && <p className="kr mt-3 text-center text-xl font-bold text-mint-dark">{b.result}</p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {tiles.map((tl, i) => (
          <button key={i} onClick={() => add(i)} disabled={sel.includes(i)} className={`kr flex h-16 min-w-[64px] items-center justify-center rounded-2xl border-2 px-4 ${word ? 'text-lg' : 'text-2xl'} font-bold shadow-[0_3px_0_#ECE6DC] transition ${sel.includes(i) ? 'border-line bg-cream-deep text-transparent shadow-none' : 'border-line bg-white'}`}>{tl.p}</button>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-ink-mute">{T('Tekan kepingan sesuai urutan. Tekan kotak atas untuk menghapus.', 'Tap the pieces in order. Tap a box above to undo.')}</p>
    </div>
  );
}
