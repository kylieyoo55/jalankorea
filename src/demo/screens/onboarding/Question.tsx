// Bingkai satu pertanyaan onboarding: karakter + gelembung teks + tombol lanjut.
import type { ReactNode } from 'react';
import type { Char } from '../../data/types';
import { B, Ch, Screen } from '../../ui';
import { useText } from '../shared';

export default function Question({ title, sub, c, children, can, onNext, label, top }: { title: string; sub?: string; c: Char; children: ReactNode; can: boolean; onNext: () => void; label?: string; top: ReactNode }) {
  const { T } = useText();
  return (
    <Screen top={top} foot={<B disabled={!can} onClick={onNext}>{label ?? T('Lanjut', 'Continue')}</B>}>
      <div className="flex items-end gap-3 pt-3"><Ch c={c} cls="h-24" /><div className="mb-3 flex-1 rounded-2xl rounded-bl-sm bg-white p-3 shadow-card"><p className="text-[17px] font-bold leading-snug">{title}</p>{sub && <p className="text-sm text-ink-soft">{sub}</p>}</div></div>
      <div className="mt-5 space-y-3">{children}</div>
    </Screen>
  );
}
