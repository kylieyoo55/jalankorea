// Kartu kecil yang dipakai di banyak layar.
import type { ReactNode } from 'react';
import { I } from '../../components/Ui';
import { Art } from './art';

/** Pilihan besar dengan ikon (onboarding). */
export function OptionCard({ on, onClick, icon, title, sub }: { on: boolean; onClick: () => void; icon: ReactNode; title: string; sub?: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={`flex w-full items-center gap-4 rounded-2xl border-2 bg-white p-4 text-left transition ${on ? 'border-mint bg-mint-soft' : 'border-line'}`}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream text-2xl">{icon}</span>
      <span className="flex-1"><b className="block text-[16px]">{title}</b>{sub && <span className="text-sm text-ink-soft">{sub}</span>}</span>
      <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${on ? 'border-mint bg-mint text-white' : 'border-line'}`}>{on && <I.check cls="h-4 w-4" />}</span>
    </button>
  );
}

/** Angka statistik dalam kotak berwarna. */
export const Stat = ({ n, l, c }: { n: number | string; l: string; c: string }) => <div className={`rounded-2xl p-3 text-center ${c}`}><b className="block text-xl">{n}</b><span className="text-xs text-ink-soft">{l}</span></div>;

/** Keadaan kosong. */
export const Empty = ({ text }: { text: string }) => <div className="flex flex-col items-center rounded-2xl bg-white p-6 text-center shadow-card"><Art n="sleep" cls="h-28" /><p className="mt-2 text-sm text-ink-soft">{text}</p></div>;

/** Tombol pilihan segmen (mis. Bank kata / Kesalahan / Favorit). */
export function Segments<K extends string>({ value, onChange, items }: { value: K; onChange: (k: K) => void; items: [K, string][] }) {
  return (
    <div className="flex rounded-xl bg-white p-1 shadow-card">{items.map(([k, l]) => (
      <button key={k} onClick={() => onChange(k)} aria-pressed={value === k} className={`h-10 flex-1 rounded-lg text-sm font-semibold ${value === k ? 'bg-mint text-white' : 'text-ink-soft'}`}>{l}</button>
    ))}</div>
  );
}
