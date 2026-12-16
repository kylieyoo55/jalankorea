// Situasi Nyata 300: 10 kategori × 30 episode. Bagian terbuka menurut hari belajar; satu episode per kategori gratis dicoba.
import { useState } from 'react';
import { CATEGORIES, PARTS, PREVIEW, episode, partOf } from '../../data/situations';
import { weekOfDay } from '../../data/catalog';
import { progOf } from '../../state/store';
import { BackTitle, Ch, I, Screen } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';

export default function Situations({ onBack, go }: { onBack: () => void; go: Go }) {
  const { s, T, t } = useText(); const reached = progOf(s).unlocked;
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Screen top={<BackTitle title={T('Situasi Nyata 300', 'Real-Life Korean 300')} onBack={onBack} />}>
      <div className="rounded-[24px] bg-[#FFF6DD] p-4">
        <p className="text-sm">{T('Tiap episode: ① dengar drama pendek ② bedah ungkapan "buku vs. nyata" ③ roleplay pilih balasan.', 'Each episode: ① listen to a short drama ② compare "textbook vs. real" ③ roleplay the reply.')}</p>
        <div className="mt-3 space-y-1">{PARTS.map((p) => (
          <p key={p.from} className={`flex items-center gap-2 text-xs font-semibold ${reached >= p.day ? 'text-mint-dark' : 'text-ink-mute'}`}>{reached >= p.day ? '🔓' : '🔒'} {t(p.name)} · #{p.from}–{p.to} · {T('terbuka di', 'opens at')} <span className="kr">챕터 {weekOfDay(s.track, p.day).w}</span></p>
        ))}</div>
      </div>
      <div className="mt-4 space-y-3">{CATEGORIES.map((c) => {
        const nos = Array.from({ length: c.to - c.from + 1 }, (_, k) => c.from + k);
        const written = nos.filter((no) => episode(no)); const done = written.filter((no) => s.episodes[no]).length;
        const isOpen = open === c.n;
        return (
          <section key={c.n} className="overflow-hidden rounded-[24px] bg-white shadow-card">
            <button onClick={() => setOpen(isOpen ? null : c.n)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-4 text-left">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream"><img src={`/art/cat/${c.art}.webp`} alt="" className="h-11 w-11 object-contain" /></span>
              <span className="min-w-0 flex-1"><b className="block leading-tight">{t(c.name)}</b><span className="text-xs text-ink-soft">#{c.from}–{c.to} · {done}/{written.length} {T('selesai', 'done')}</span></span>
              <span className="flex -space-x-3">{c.chars.map((ch) => <Ch key={ch} c={ch} cls="h-10" />)}</span>
              <I.chev cls={`h-5 w-5 shrink-0 text-ink-mute transition ${isOpen ? 'rotate-90' : ''}`} />
            </button>
            {isOpen && <div className="divide-y divide-line border-t border-line">{nos.map((no) => {
              const e = episode(no); const free = PREVIEW.has(no); const unlocked = reached >= partOf(no).day || free;
              return (
                <button key={no} disabled={!e || !unlocked} onClick={() => e && go({ r: 'episode', no })} className="flex w-full items-center gap-3 px-4 py-3 text-left disabled:opacity-60">
                  <span className="w-10 shrink-0 text-xs font-bold text-ink-mute">#{no}</span>
                  <span className="min-w-0 flex-1 text-[15px] font-semibold">{e ? t(e.title) : T('Segera hadir', 'Coming soon')}</span>
                  {e && free && reached < partOf(no).day && <span className="shrink-0 rounded-full bg-mint-soft px-2 py-0.5 text-[11px] font-bold text-mint-dark">{T('Coba gratis', 'Free preview')}</span>}
                  {e && !unlocked && <span className="shrink-0 text-sm">🔒</span>}
                  {s.episodes[no] && <I.check cls="h-5 w-5 shrink-0 text-mint-dark" />}
                </button>
              );
            })}</div>}
          </section>
        );
      })}</div>
    </Screen>
  );
}
