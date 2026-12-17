// Gaya kartu: maskot (Beomi, Kami, Suri, ...) mengintip dari atas kartu putih.
import type { ReactNode } from 'react';
import type { Char } from '../../../data/types';
import { Ch } from '../../../ui';

export function Peek({ c, children, cls = '' }: { c: Char; children: ReactNode; cls?: string }) {
  return (
    <div className={`pt-2 ${cls}`}>
      {/* close-up besar: hanya kepala & badan atas yang terlihat, sisanya tertutup kartu */}
      <div className="relative z-0 flex h-60 justify-center overflow-hidden">
        <Ch c={c} cls="anim-float h-[22rem] max-w-none shrink-0" />
      </div>
      <div className="relative z-10 -mt-6 rounded-3xl bg-white p-5 shadow-card">{children}</div>
    </div>
  );
}

/** Label kecil di pojok kiri atas kartu + nomor/angka di kanan. */
export function CardHead({ tag, badge }: { tag: string; badge?: string | number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="rounded-full bg-peach-soft px-2.5 py-1 text-[11px] font-bold tracking-wide text-peach-dark">{tag}</span>
      {badge !== undefined && <span className="rounded-lg bg-[#FFF3C4] px-2 py-0.5 text-xs font-bold text-[#B98900]">{typeof badge === 'number' ? String(badge).padStart(2, '0') : badge}</span>}
    </div>
  );
}
