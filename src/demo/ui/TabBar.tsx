// Bilah tab bawah yang melayang, dengan ikon 3D (Canva). Tab aktif: berwarna dan sedikit naik; lainnya abu-abu.
import type { Char } from '../data/types';
import { Art, charSrc } from './art';

export type Tab = 'learn' | 'review' | 'tryout' | 'me';

export function TabBar({ tab, onTab, labels, avatar }: { tab: Tab; onTab: (t: Tab) => void; labels: Record<Tab, string>; avatar: Char }) {
  const icon = (k: Tab, on: boolean) => {
    const cls = `h-9 w-9 transition duration-300 ${on ? '-translate-y-1 scale-110 drop-shadow-[0_4px_6px_rgba(47,154,131,.35)]' : 'opacity-55 grayscale'}`;
    if (k === 'me') return <span className={`block overflow-hidden rounded-full bg-mint-soft ring-2 ${on ? 'ring-mint' : 'ring-transparent'} ${cls}`}><img src={charSrc(avatar)} alt="" className="h-[150%] w-full object-cover object-top" draggable={false} /></span>;
    return <Art n={{ learn: 'words', review: 'read', tryout: 'test' }[k]} cls={cls} />;
  };
  return (
    <nav className="sticky bottom-0 z-40 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2" aria-label="Menu">
      <div className="grid grid-cols-4 rounded-[28px] border border-white/70 bg-[rgba(250,247,242,.88)] p-1.5 shadow-[0_8px_28px_rgba(36,37,40,.14)] backdrop-blur-md">
        {(Object.keys(labels) as Tab[]).map((k) => {
          const on = tab === k;
          return (
            <button key={k} onClick={() => onTab(k)} aria-current={on ? 'page' : undefined} className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-[22px] text-[11px] font-bold transition ${on ? 'bg-mint-soft text-mint-dark' : 'text-ink-mute'}`}>
              {icon(k, on)}{labels[k]}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
