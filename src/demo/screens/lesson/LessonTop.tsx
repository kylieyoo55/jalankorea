// Kepala pelajaran: tombol tutup, bilah kemajuan, dan kombo (api).
import type { ReactNode } from 'react';
import { Art, Bar, I } from '../../ui';

export default function LessonTop({ onClose, v, combo, right }: { onClose: () => void; v: number; combo?: number; right?: ReactNode }) {
  return (
    <div className="flex min-h-[48px] items-center gap-3">
      <button onClick={onClose} aria-label="Tutup" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink-mute"><I.close /></button>
      <div className="flex-1"><Bar v={v} /></div>
      {right ?? <span className={`flex min-w-[44px] items-center justify-end gap-0.5 text-sm font-bold ${combo && combo >= 2 ? 'text-peach-dark' : 'text-ink-mute'}`}><Art n="fire" cls="h-6 w-6" />{combo ?? 0}</span>}
    </div>
  );
}
