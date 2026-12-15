// Lembar benar/salah di bawah layar setelah menjawab.
import type { ReactNode } from 'react';
import type { Char } from '../../data/types';
import { B, Ch, I, poseSrc } from '../../ui';
import { useText } from '../shared';

/** listen = soal dengar: kalau salah, karakter tampak kaget (bila ada gambarnya). */
export default function Feedback({ ok, c, title, children, onNext, next, listen }: { ok: boolean; c: Char; title?: string; children?: ReactNode; onNext: () => void; next?: string; listen?: boolean }) {
  const { T } = useText();
  const shock = !ok && listen ? poseSrc('surprised', c) : null;
  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true">
      <div className="anim-fade absolute inset-0 bg-[rgba(36,37,40,.25)]" />
      <div className={`anim-sheet relative max-h-[88%] w-full overflow-y-auto rounded-t-[28px] px-5 pb-6 pt-5 shadow-pop ${ok ? 'bg-[#E3F5EF]' : 'bg-[#FFEDE5]'}`}>
        <div className="flex items-center gap-3">
          {shock ? <img src={shock} alt="" draggable={false} className="anim-shake h-24 select-none object-contain" /> : <Ch c={c} pose={ok ? 'thumbs' : 'sad'} cls={`h-24 ${ok ? 'anim-pop' : 'anim-shake'}`} />}
          <div className="flex-1">
            <p className={`flex items-center gap-2 text-2xl font-bold ${ok ? 'text-mint-dark' : 'text-peach-dark'}`}>{ok ? <I.check /> : <I.x />}{title ?? (ok ? T('Benar!', 'Correct!') : T('Belum tepat', 'Not quite'))}</p>
            {children}
          </div>
        </div>
        <B cls="mt-4" v={ok ? 'mint' : 'coral'} onClick={onNext}>{next ?? T('Lanjut', 'Continue')}</B>
      </div>
    </div>
  );
}
