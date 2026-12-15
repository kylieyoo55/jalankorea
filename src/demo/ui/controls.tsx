// Tombol, bilah kemajuan, cincin, dan konfeti.
import type { ReactNode } from 'react';
import { I } from '../../components/Ui';

type BV = 'mint' | 'line' | 'ghost' | 'coral' | 'white' | 'dark';
const bv: Record<BV, string> = {
  mint: 'bg-mint text-white shadow-[0_4px_0_#2F9A83] active:translate-y-[2px] active:shadow-[0_2px_0_#2F9A83] disabled:bg-[#BFE7DA] disabled:shadow-none',
  line: 'border-2 border-line bg-white text-ink',
  ghost: 'text-ink-soft',
  coral: 'bg-peach-dark text-white shadow-[0_4px_0_#C9603F]',
  white: 'bg-white text-mint-dark shadow-[0_4px_0_rgba(0,0,0,.08)]',
  dark: 'bg-white/10 text-white border border-white/25',
};
export const B = ({ children, onClick, v = 'mint', disabled, cls = '', label }: { children: ReactNode; onClick?: () => void; v?: BV; disabled?: boolean; cls?: string; label?: string }) => (
  <button onClick={onClick} disabled={disabled} aria-label={label} className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-[16px] font-semibold transition ${bv[v]} ${cls}`}>{children}</button>
);

/** Tombol suara bundar mint. */
export const AudioBtn = ({ onClick, big, label = 'Putar suara' }: { onClick: () => void; big?: boolean; label?: string }) => (
  <button onClick={onClick} aria-label={label} className={`mx-auto flex items-center justify-center rounded-full bg-mint text-white shadow-[0_4px_0_#2F9A83] active:translate-y-[2px] ${big ? 'h-20 w-20' : 'h-14 w-14'}`}><I.volume cls={big ? 'h-9 w-9' : 'h-7 w-7'} /></button>
);

export const Bar = ({ v, color = '#48BCA2', h = 10, track = '#ECE6DC' }: { v: number; color?: string; h?: number; track?: string }) => (
  <div className="w-full overflow-hidden rounded-full" style={{ height: h, background: track }}><div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%`, background: color }} /></div>
);

export const Ring = ({ v, size = 96, stroke = 9, children, color = '#48BCA2' }: { v: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) => {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ECE6DC" strokeWidth={stroke} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * Math.min(1, v)} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray .6s' }} /></svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
};

/** Kertas warna-warni untuk layar sukses. */
export function Confetti() {
  const cs = ['#48BCA2', '#FFB299', '#D8CFF2', '#F7C948', '#EE7D5C'];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <span key={i} className="absolute block h-2.5 w-1.5 rounded-sm" style={{ left: `${(i * 37) % 100}%`, top: -12, background: cs[i % 5], animation: `confetti ${1.6 + (i % 5) * 0.3}s ${(i % 7) * 0.12}s ease-in forwards`, transform: `rotate(${i * 29}deg)` }} />
      ))}
    </div>
  );
}

/** Saklar hidup/mati. */
export const Switch = ({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) => (
  <button role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? 'bg-mint' : 'bg-line'}`}><span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-7' : 'left-1'}`} /></button>
);
