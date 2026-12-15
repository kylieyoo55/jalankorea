import { useEffect, useState, type ReactNode } from 'react';
import { charImg } from '../lib/topics';

// ---------------------------------------------------------------------------
// Sistem desain Jalan Korea (S01–S35, P1–P6): mint #48BCA2, arang #242528,
// krem #FAF7F2, peach #FFB299, lavender #D8CFF2. Sudut 16 px, tombol min. 44 px.
// ---------------------------------------------------------------------------

export type Tab = 'home' | 'topik' | 'review' | 'chars' | 'profile';

export const Bar = ({ value, color = '#48BCA2', track = '#ECE6DC', h = 8 }: { value: number; color?: string; track?: string; h?: number }) => (
  <div className="w-full overflow-hidden rounded-full" style={{ background: track, height: h }} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
    <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
  </div>
);

export const CharImg = ({ char, cls = '', alt = '' }: { char: string; cls?: string; alt?: string }) => (
  <img src={charImg(char)} alt={alt} draggable={false} className={`select-none object-contain ${cls}`} />
);

// ---------- Ikon garis ----------
const Svg = ({ children, cls = 'h-6 w-6', sw = 1.8 }: { children: ReactNode; cls?: string; sw?: number }) => (
  <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
type IP = { cls?: string };
export const I = {
  home: (p: IP) => <Svg {...p}><path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" /></Svg>,
  book: (p: IP) => <Svg {...p}><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" /></Svg>,
  cards: (p: IP) => <Svg {...p}><rect x="4" y="6" width="12" height="15" rx="2.5" /><path d="M8 3h9.5A2.5 2.5 0 0 1 20 5.5V17" /></Svg>,
  users: (p: IP) => <Svg {...p}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5" /><path d="M16 5.2a3.4 3.4 0 0 1 0 6.6M18.5 14.8c1.6.8 2.7 2.6 3 5.2" /></Svg>,
  user: (p: IP) => <Svg {...p}><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c1.2-3.8 4-5.8 7.5-5.8s6.3 2 7.5 5.8" /></Svg>,
  search: (p: IP) => <Svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></Svg>,
  gear: (p: IP) => <Svg {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></Svg>,
  back: (p: IP) => <Svg {...p} sw={2.2}><path d="m15 5-7 7 7 7" /></Svg>,
  close: (p: IP) => <Svg {...p} sw={2.2}><path d="M18 6 6 18M6 6l12 12" /></Svg>,
  chev: (p: IP) => <Svg {...p} sw={2}><path d="m9 6 6 6-6 6" /></Svg>,
  check: (p: IP) => <Svg {...p} sw={2.4}><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>,
  x: (p: IP) => <Svg {...p} sw={2.4}><path d="M17 7 7 17M7 7l10 10" /></Svg>,
  heart: ({ cls, fill }: IP & { fill?: boolean }) => <svg viewBox="0 0 24 24" className={cls ?? 'h-6 w-6'} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" /></svg>,
  volume: (p: IP) => <Svg {...p}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></Svg>,
  flame: (p: IP) => <Svg {...p}><path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.5-5.4 3.6-8.3.4 1.6 1.4 2.7 2.4 3.2.3-2.9 1.8-5.3 3.5-6.7-.2 2.7 3.5 5.6 3.5 10 0 4.6-2.9 8-6.5 8z" /></Svg>,
  star: (p: IP) => <Svg {...p}><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z" /></Svg>,
  lock: (p: IP) => <Svg {...p}><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></Svg>,
  mail: (p: IP) => <Svg {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></Svg>,
  eye: (p: IP) => <Svg {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></Svg>,
  globe: (p: IP) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z" /></Svg>,
  target: (p: IP) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" /></Svg>,
  cal: (p: IP) => <Svg {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Svg>,
  clock: (p: IP) => <Svg {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9.5 2.5h5" /></Svg>,
  card: (p: IP) => <Svg {...p}><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 15h3" /></Svg>,
  doc: (p: IP) => <Svg {...p}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></Svg>,
  logout: (p: IP) => <Svg {...p}><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 16l-4-4 4-4M5 12h10" /></Svg>,
  trash: (p: IP) => <Svg {...p}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></Svg>,
  map: (p: IP) => <Svg {...p}><path d="m9 4.5-5.5 2v13l5.5-2 6 2 5.5-2v-13l-5.5 2z" /><path d="M9 4.5v13M15 6.5v13" /></Svg>,
  pulse: (p: IP) => <Svg {...p}><path d="M3 12h4l2.5-6 5 12 2.5-6h4" /></Svg>,
  play: (p: IP) => <Svg {...p}><path d="M7 4.5v15l12-7.5z" /></Svg>,
  wifiOff: (p: IP) => <Svg {...p}><path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4.2-2.4M19 13a10 10 0 0 0-2.7-1.9M2 9.5a15 15 0 0 1 4-2.6M22 9.5A15 15 0 0 0 11 5.6M12 20h.01" /></Svg>,
};

// ---------- Ilustrasi (tempat animasi Lottie nanti, lihat daftar animasi) ----------
/**
 * Ilustrasi besar di onboarding, popup, dan layar hasil. Sekarang gambar SVG diam;
 * bila file animasi `/anim/<name>.json` sudah ada, ganti isinya dengan pemutar Lottie di sini saja.
 */
export function Anim({ name, cls = 'h-36 w-36' }: { name: 'target' | 'calendar' | 'level' | 'clock' | 'trophy' | 'party' | 'medal' | 'fire' | 'success' | 'sad' | 'offline' | 'test'; cls?: string }) {
  const m = '#48BCA2', p = '#FFB299', pd = '#EE7D5C', l = '#D8CFF2', ink = '#242528', y = '#FFD36E';
  const art: Record<string, ReactNode> = {
    target: <><circle cx="60" cy="64" r="40" fill={p} /><circle cx="60" cy="64" r="29" fill="#fff" /><circle cx="60" cy="64" r="18" fill={p} /><circle cx="60" cy="64" r="7" fill="#fff" /><path d="M60 64 94 30" stroke={ink} strokeWidth="4" strokeLinecap="round" /><path d="m90 22 4 8 8 4-9 3-6-6z" fill={m} /></>,
    calendar: <><rect x="22" y="30" width="76" height="68" rx="10" fill="#fff" stroke={ink} strokeWidth="3" /><path d="M22 46h76" stroke={ink} strokeWidth="3" /><rect x="22" y="30" width="76" height="16" rx="8" fill={m} /><path d="M40 24v14M80 24v14" stroke={ink} strokeWidth="4" strokeLinecap="round" />{[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={32 + c * 15} y={54 + r * 10} width="9" height="6" rx="2" fill={r === 2 && c === 2 ? m : '#E7E2D9'} />))}<circle cx="92" cy="90" r="16" fill="#fff" stroke={ink} strokeWidth="3" /><path d="M92 82v8l6 4" stroke={ink} strokeWidth="3" strokeLinecap="round" /></>,
    level: <>{[0, 1, 2, 3].map((k) => <rect key={k} x={24 + k * 20} y={86 - k * 18} width="14" height={16 + k * 18} rx="4" fill={k < 2 ? m : '#fff'} stroke={ink} strokeWidth="3" />)}</>,
    clock: <><circle cx="60" cy="66" r="36" fill="#fff" stroke={m} strokeWidth="8" /><path d="M60 44v22l14 9" stroke={ink} strokeWidth="5" strokeLinecap="round" /><rect x="50" y="16" width="20" height="10" rx="4" fill={ink} /><path d="M60 26v6" stroke={ink} strokeWidth="5" /></>,
    trophy: <><path d="M38 28h44v18c0 14-10 24-22 24S38 60 38 46z" fill={y} stroke={ink} strokeWidth="3" /><path d="M38 34H26c0 12 6 18 14 18M82 34h12c0 12-6 18-14 18" fill="none" stroke={ink} strokeWidth="3" /><path d="M54 70h12v12H54z" fill={y} stroke={ink} strokeWidth="3" /><rect x="40" y="82" width="40" height="12" rx="3" fill="#8B5E3C" /><path d="m60 36 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff" /><path d="M20 22l3 6M100 22l-3 6M60 8v6" stroke={m} strokeWidth="3" strokeLinecap="round" /></>,
    party: <><path d="m24 98 22-58 36 36z" fill={y} stroke={ink} strokeWidth="3" strokeLinejoin="round" /><path d="m36 68 14 14M42 54l24 24" stroke={pd} strokeWidth="5" /><circle cx="78" cy="26" r="5" fill={m} /><circle cx="98" cy="48" r="4" fill={p} /><path d="M62 30c4-8 12-8 14-16M86 62c8-4 16 0 22-6" stroke={l} strokeWidth="4" strokeLinecap="round" fill="none" /><rect x="92" y="20" width="8" height="8" rx="2" fill={pd} transform="rotate(20 96 24)" /></>,
    medal: <><path d="m40 10 14 30M80 10 66 40" stroke={m} strokeWidth="10" /><circle cx="60" cy="70" r="32" fill={y} stroke={pd} strokeWidth="6" /><path d="m60 50 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#fff" /></>,
    fire: <path d="M60 110c-22 0-36-14-36-34 0-19 14-30 20-46 2 9 8 15 13 18 2-16 10-29 19-37-1 15 20 31 20 56 0 25-16 43-36 43z" fill={pd} stroke="#D9573A" strokeWidth="3" />,
    success: <><circle cx="60" cy="62" r="42" fill={m} /><path d="m40 63 13 13 28-28" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" /></>,
    sad: <><circle cx="60" cy="62" r="42" fill={p} /><circle cx="46" cy="56" r="5" fill={ink} /><circle cx="74" cy="56" r="5" fill={ink} /><path d="M44 82c10-8 22-8 32 0" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" /></>,
    offline: <><circle cx="60" cy="62" r="42" fill={l} /><path d="M36 58a34 34 0 0 1 48 0M44 68a22 22 0 0 1 32 0M60 82h.1" stroke={ink} strokeWidth="5" strokeLinecap="round" /><path d="M32 34l56 56" stroke={pd} strokeWidth="5" strokeLinecap="round" /></>,
    test: <><rect x="28" y="18" width="64" height="84" rx="8" fill="#fff" stroke={ink} strokeWidth="3" />{[0, 1, 2].map((k) => <g key={k}><circle cx="44" cy={42 + k * 20} r="6" fill={k < 2 ? m : '#E7E2D9'} /><rect x="56" y={39 + k * 20} width="26" height="6" rx="3" fill="#E7E2D9" /></g>)}</>,
  };
  return <svg viewBox="0 0 120 120" className={cls} aria-hidden="true">{art[name]}</svg>;
}

// ---------- Tombol, kartu, kerangka ----------
type BtnV = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark';
const btnCls: Record<BtnV, string> = {
  primary: 'bg-mint text-white shadow-[0_3px_0_#2F9A83] disabled:bg-[#BFE7DA] disabled:shadow-none',
  secondary: 'border-2 border-line bg-white text-ink',
  ghost: 'text-ink-soft',
  danger: 'bg-peach-dark text-white shadow-[0_3px_0_#C9603F]',
  dark: 'bg-ink text-white',
};
export const Btn = ({ children, onClick, v = 'primary', disabled, full = true, cls = '', type = 'button', label }: { children: ReactNode; onClick?: () => void; v?: BtnV; disabled?: boolean; full?: boolean; cls?: string; type?: 'button' | 'submit'; label?: string }) => (
  <button type={type} onClick={onClick} disabled={disabled} aria-label={label}
    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-card px-5 text-[15px] font-semibold disabled:cursor-not-allowed ${full ? 'w-full' : ''} ${btnCls[v]} ${cls}`}>{children}</button>
);
export const Card = ({ children, cls = '', onClick }: { children: ReactNode; cls?: string; onClick?: () => void }) =>
  onClick ? <button onClick={onClick} className={`block w-full rounded-card border border-line bg-white p-4 text-left shadow-card ${cls}`}>{children}</button>
    : <section className={`rounded-card border border-line bg-white p-4 shadow-card ${cls}`}>{children}</section>;

/** Kerangka halaman tab: krem, ruang untuk tab bawah. */
export const Screen = ({ children }: { children: ReactNode }) => (
  <div className="rise mx-auto max-w-xl space-y-4 px-5 pb-28" style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}>{children}</div>
);
export const TabHeader = ({ title, right }: { title: string; right?: ReactNode }) => (
  <header className="flex min-h-[44px] items-center justify-between"><h1 className="text-[26px] font-bold tracking-tight">{title}</h1>{right && <div className="flex items-center gap-1">{right}</div>}</header>
);
export const IconBtn = ({ label, onClick, children, cls = '' }: { label: string; onClick: () => void; children: ReactNode; cls?: string }) => (
  <button onClick={onClick} aria-label={label} className={`flex h-11 w-11 items-center justify-center rounded-full text-ink ${cls}`}>{children}</button>
);
/** Halaman penuh (tanpa tab bawah) dengan tombol kembali/tutup, judul, dan bilah kemajuan opsional. */
export function Full({ children, onBack, onClose, title, progress, label, right, foot, cls = '' }: {
  children: ReactNode; onBack?: () => void; onClose?: () => void; title?: string; progress?: number; label?: string; right?: ReactNode; foot?: ReactNode; cls?: string;
}) {
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-xl flex-col bg-cream px-5" style={{ paddingTop: 'max(.75rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      <div className="flex min-h-[48px] items-center gap-2">
        {onBack && <IconBtn label="Kembali" onClick={onBack} cls="-ml-2"><I.back /></IconBtn>}
        {onClose && <IconBtn label="Tutup" onClick={onClose} cls="-ml-2"><I.close /></IconBtn>}
        {progress !== undefined ? <div className="flex-1"><Bar value={progress} h={8} /></div> : <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>}
        {label && <span className="min-w-[44px] text-right text-sm font-semibold tabular-nums text-ink-mute">{label}</span>}
        {right}
      </div>
      {progress !== undefined && title && <p className="mt-1 text-center text-xs font-semibold uppercase tracking-wide text-ink-mute">{title}</p>}
      <div className={`rise flex flex-1 flex-col ${cls}`}>{children}</div>
      {foot && <div className="pt-4">{foot}</div>}
    </div>
  );
}

/** Kartu pilihan (onboarding, paket). */
export const Choice = ({ on, onClick, title, sub, icon, badge }: { on: boolean; onClick: () => void; title: ReactNode; sub?: ReactNode; icon?: ReactNode; badge?: string }) => (
  <button onClick={onClick} aria-pressed={on} className={`relative flex min-h-[64px] w-full items-center gap-3 rounded-card border-2 p-4 text-left ${on ? 'border-mint bg-mint-soft' : 'border-line bg-white'}`}>
    {icon && <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${on ? 'bg-mint text-white' : 'bg-cream-deep text-ink-soft'}`}>{icon}</span>}
    <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{title}</span>{sub && <span className="mt-0.5 block text-[13px] text-ink-soft">{sub}</span>}</span>
    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-mint bg-mint text-white' : 'border-line'}`}>{on && <I.check cls="h-4 w-4" />}</span>
    {badge && <span className="absolute -top-2.5 right-4 rounded-full bg-peach-dark px-2.5 py-0.5 text-[11px] font-bold text-white">{badge}</span>}
  </button>
);
export const Pill = ({ children, tone = 'mint' }: { children: ReactNode; tone?: 'mint' | 'peach' | 'lav' | 'gray' }) => {
  const c = { mint: 'bg-mint-soft text-mint-dark', peach: 'bg-peach-soft text-peach-dark', lav: 'bg-lav-soft text-lav-dark', gray: 'bg-cream-deep text-ink-soft' }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${c}`}>{children}</span>;
};
export const Row = ({ icon, title, sub, right, onClick, danger }: { icon?: ReactNode; title: ReactNode; sub?: ReactNode; right?: ReactNode; onClick?: () => void; danger?: boolean }) => (
  <button onClick={onClick} disabled={!onClick} className={`flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-default ${danger ? 'text-peach-dark' : ''}`}>
    {icon && <span className={`shrink-0 ${danger ? '' : 'text-ink-soft'}`}>{icon}</span>}
    <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{title}</span>{sub && <span className="block text-xs text-ink-mute">{sub}</span>}</span>
    {right ?? (onClick && <I.chev cls="h-5 w-5 text-ink-mute" />)}
  </button>
);

// ---------- Popup dan lembar bawah ----------
export function Modal({ children, onClose, label }: { children: ReactNode; onClose?: () => void; label: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="anim-fade fixed inset-0 z-50 flex items-center justify-center bg-[rgba(36,37,40,.55)] p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={label}>
      <div className="anim-pop relative w-full max-w-sm rounded-[24px] bg-white p-6 text-center shadow-pop" onClick={(e) => e.stopPropagation()}>
        {onClose && <button onClick={onClose} aria-label="Tutup" className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-ink-mute"><I.close cls="h-5 w-5" /></button>}
        {children}
      </div>
    </div>
  );
}
export function Sheet({ children, onClose, label, tone = 'white' }: { children: ReactNode; onClose?: () => void; label: string; tone?: 'white' | 'good' | 'bad' }) {
  const bg = { white: '#fff', good: '#E3F5EF', bad: '#FFEDE5' }[tone];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={label}>
      {onClose && <div className="anim-fade absolute inset-0 bg-[rgba(36,37,40,.45)]" onClick={onClose} />}
      <div className="anim-sheet relative w-full max-w-xl rounded-t-[24px] px-5 pt-5 shadow-pop" style={{ background: bg, paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}>{children}</div>
    </div>
  );
}

// ---------- Tab bawah ----------
const tabIcons: Record<Tab, (p: IP) => ReactNode> = { home: I.home, topik: I.book, review: I.cards, chars: I.users, profile: I.user };
export function TabBar({ tab, onTab, labels }: { tab: Tab; onTab: (t: Tab) => void; labels: Record<Tab, string> }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {(Object.keys(tabIcons) as Tab[]).map((k) => {
          const Icon = tabIcons[k]; const on = tab === k;
          return (
            <li key={k}>
              <button onClick={() => onTab(k)} aria-current={on ? 'page' : undefined} className={`flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${on ? 'text-mint' : 'text-ink-mute'}`}>
                <Icon cls="h-6 w-6" />{labels[k]}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// ---------- P6: tanpa internet ----------
export function useOnline(): boolean {
  const [on, setOn] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}
export const OfflineBanner = ({ text }: { text: string }) => (
  <div role="status" className="anim-fade fixed inset-x-0 top-0 z-40 flex items-center justify-center gap-2 bg-ink px-4 py-2 text-center text-xs font-medium text-white" style={{ paddingTop: 'max(.5rem, env(safe-area-inset-top))' }}>
    <I.wifiOff cls="h-4 w-4 shrink-0" />{text}
  </div>
);

// ---------- P3: konfirmasi keluar dari belajar ----------
export function ExitConfirm({ lang, onStay, onLeave, exam }: { lang: 'id' | 'en'; onStay: () => void; onLeave: () => void; exam?: boolean }) {
  const t = (a: string, b: string) => (lang === 'en' ? b : a);
  return (
    <Modal label={t('Keluar dari sesi?', 'Leave this session?')} onClose={onStay}>
      <h2 className="mt-2 text-xl font-bold">{t('Keluar dari sesi?', 'Leave this session?')}</h2>
      <p className="mt-2 text-sm text-ink-soft">{exam ? t('Ujian bisa kamu lanjutkan nanti.', 'You can continue this exam later.') : t('Yang sudah kamu kerjakan tetap tersimpan.', 'What you have done so far is saved.')}</p>
      <div className="mt-6 grid grid-cols-2 gap-3"><Btn v="secondary" onClick={onStay}>{t('Lanjut', 'Stay')}</Btn><Btn v="danger" onClick={onLeave}>{t('Keluar', 'Leave')}</Btn></div>
    </Modal>
  );
}
