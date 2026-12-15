// Bingkai ponsel ala prototipe Figma (layar lebar); layar penuh di HP. Elemen `fixed` di dalamnya menempel ke bingkai.
import { useEffect, useState, type ReactNode } from 'react';

export function PhoneFrame({ children }: { children: ReactNode }) {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 640 && window.innerHeight >= 700);
  useEffect(() => { const f = () => setWide(window.innerWidth >= 640 && window.innerHeight >= 700); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  if (!wide) return <div className="relative h-[100dvh] w-full overflow-hidden bg-cream" style={{ transform: 'translateZ(0)' }}><div id="demo-scroll" className="h-full overflow-y-auto">{children}</div></div>;
  const h = Math.min(844, window.innerHeight - 48), sc = h / 844;
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#EFE9DF] p-6">
      <div className="relative shrink-0 rounded-[56px] bg-[#2B2A2E] p-[12px] shadow-[0_30px_80px_rgba(36,37,40,.28)]" style={{ width: 390 * sc + 24, height: h + 24 }}>
        <div className="relative h-full w-full overflow-hidden rounded-[44px] bg-cream" style={{ transform: 'translateZ(0)' }}>
          <div className="pointer-events-none absolute left-1/2 top-[10px] z-[60] h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-[#111]" />
          <div id="demo-scroll" className="h-full overflow-y-auto" style={{ paddingTop: 34 }}>{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Gulir ke atas layar. */
export const scrollTop = () => { const el = document.getElementById('demo-scroll'); if (el) el.scrollTop = 0; };
