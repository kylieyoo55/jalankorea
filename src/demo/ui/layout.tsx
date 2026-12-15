// Tata letak: layar, lembar bawah, dan jendela munculan.
import type { ReactNode } from 'react';
import { I } from '../../components/Ui';

/** Layar: isi di tengah, tombol di bawah. */
export function Screen({ children, foot, top, cls = '', bg }: { children: ReactNode; foot?: ReactNode; top?: ReactNode; cls?: string; bg?: string }) {
  return (
    <div className="flex min-h-full flex-col px-5 pb-5 pt-2" style={{ background: bg }}>
      {top}
      <div className={`rise flex flex-1 flex-col ${cls}`}>{children}</div>
      {foot && <div className="sticky bottom-0 pt-4" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>{foot}</div>}
    </div>
  );
}

/** Lembar dari bawah. */
export function Sheet({ children, tone = 'white', onClose }: { children: ReactNode; tone?: 'white' | 'good' | 'bad'; onClose?: () => void }) {
  const bg = { white: '#fff', good: '#E3F5EF', bad: '#FFEDE5' }[tone];
  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true">
      <div className="anim-fade absolute inset-0 bg-[rgba(36,37,40,.35)]" onClick={onClose} />
      <div className="anim-sheet relative max-h-[88%] w-full overflow-y-auto rounded-t-[28px] px-5 pb-6 pt-5 shadow-pop" style={{ background: bg }}>{children}</div>
    </div>
  );
}

/** Jendela di tengah layar. */
export function Pop({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div className="anim-fade fixed inset-0 z-50 flex items-center justify-center bg-[rgba(36,37,40,.55)] p-6" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="anim-pop relative w-full rounded-[28px] bg-white p-6 text-center shadow-pop" onClick={(e) => e.stopPropagation()}>
        {onClose && <button onClick={onClose} aria-label="Tutup" className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-ink-mute"><I.close cls="h-5 w-5" /></button>}
        {children}
      </div>
    </div>
  );
}

/** Judul layar dengan tombol kembali. */
export const BackTitle = ({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) => (
  <div className="flex min-h-[48px] items-center gap-2">
    <button onClick={onBack} aria-label="Kembali" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full"><I.back /></button>
    <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>{right}
  </div>
);
