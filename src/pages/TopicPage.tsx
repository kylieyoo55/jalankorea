import { useStore } from '../lib/store';
import { tr } from '../lib/i18n';
import { getTopic, units, knownCount, sceneImg, currentUnit, sections } from '../lib/topics';
import { Bar, I, Pill } from '../components/Ui';

/** S14 Detail topik: gambar suasana, kemajuan, daftar unit (dengan bagian untuk topik kantor). */
export default function TopicPage({ topicId, back, study }: { topicId: string; back: () => void; study: (topicId: string, unit: number) => void }) {
  const s = useStore(); const t = tr(s.lang);
  const tp = getTopic(topicId)!;
  const us = units(tp); const cur = currentUnit(tp, s.known);
  const total = us.reduce((a, u) => a + u.length, 0);
  const known = us.reduce((a, u) => a + knownCount(u, s.known), 0);
  const secs = sections(tp);
  return (
    <div className="rise mx-auto min-h-[100dvh] max-w-xl bg-cream pb-10">
      <div className="relative" style={{ background: tp.bg }}>
        <img src={sceneImg(tp.char)} alt="" className="aspect-[16/10] w-full object-cover" />
        <button onClick={back} aria-label={t('Kembali', 'Back')} className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-card" style={{ top: 'max(1rem, env(safe-area-inset-top))' }}><I.back /></button>
      </div>
      <div className="relative -mt-6 space-y-4 rounded-t-[24px] bg-cream px-5 pt-5">
        <div>
          <Pill tone="gray"><span className="kr">{tp.ko}</span></Pill>
          <h1 className="mt-2 text-[24px] font-bold">{t(tp.id_, tp.en)}</h1>
          <p className="mt-1 text-sm text-ink-soft">{tp.name} · {t(tp.introId, tp.introEn)}</p>
        </div>
        <div className="rounded-card border border-line bg-white p-4 shadow-card">
          <div className="flex justify-between text-sm"><span className="font-medium">{t('Kata dikuasai', 'Words learned')}</span><b>{known} / {total}</b></div>
          <div className="mt-2"><Bar value={known / total} color={tp.bar} h={8} /></div>
        </div>
        <ul className="space-y-3">
          {us.map((ws, i) => {
            const k = knownCount(ws, s.known); const done = k === ws.length; const isCur = i === cur;
            const sec = secs.find((x) => x.from === i);
            return (
              <li key={i}>
                {sec && <h2 className="mb-2 mt-4 text-sm font-semibold text-ink-soft">{t(sec.id_, sec.en)}</h2>}
                <button onClick={() => study(tp.id, i)} className={`flex min-h-[72px] w-full items-center gap-3 rounded-card border-2 bg-white p-3 text-left ${isCur ? 'shadow-card' : ''}`} style={{ borderColor: isCur ? tp.border : '#ECE6DC' }}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold" style={{ background: done ? '#48BCA2' : tp.soft, color: done ? '#fff' : tp.bar }}>{done ? <I.check cls="h-5 w-5" /> : i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">Unit {i + 1} <span className="kr font-normal text-ink-mute">· {ws.slice(0, 3).map((w) => w.ko).join(', ')}…</span></span>
                    <span className="mt-1.5 flex items-center gap-2"><Bar value={k / ws.length} color={tp.bar} h={6} /><span className="shrink-0 text-xs font-medium tabular-nums text-ink-mute">{k}/{ws.length}</span></span>
                  </span>
                  {isCur ? <span className="shrink-0 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-white">{t('Mulai', 'Start')}</span> : <I.chev cls="h-5 w-5 shrink-0 text-ink-mute" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
