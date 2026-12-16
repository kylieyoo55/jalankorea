// Beranda: sapaan, target harian, kartu "챕터 N", Situasi Nyata 300, dan peta 2 tahun.
import { TRACK_NAME, dayLabel, weekOfDay } from '../../data/catalog';
import { useWeekDays } from '../../data/loader';
import { progOf, today } from '../../state/store';
import { Art, B, Ch, I, Ring } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';
import StageMap from './StageMap';

export default function Home({ go }: { go: Go }) {
  const { s, T, t } = useText(); const p = progOf(s);
  const cur = p.unlocked; const week = weekOfDay(s.track, cur);
  const days = useWeekDays(s.track, week);
  const d = days?.find((x) => x.n === cur);
  const mins = s.mins[today()] ?? 0;
  const testNext = p.lessonDone[cur] && !p.tests[cur]?.passed;
  // pelajaran/ujian yang ditinggal di tengah jalan (selain yang sudah ada di kartu utama)
  const tr = s.testRun && s.testRun.track === s.track && s.testRun.picks.length > 0 ? s.testRun : null;
  const lessonLeft = Object.entries(p.resume).map(([k, v]) => ({ n: Number(k), q: v })).filter((x) => x.n !== cur && x.q > 0).sort((a, b) => b.n - a.n)[0];
  const cont = tr ? { r: 'test' as const, n: tr.n, skip: tr.skip, q: tr.picks.length + 1 } : lessonLeft ? { r: 'lesson' as const, n: lessonLeft.n, skip: false, q: lessonLeft.q } : null;
  return (
    <div className="px-5 pb-6 pt-3">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-mint-soft"><Ch c={s.avatar} cls="h-11" /></span>
        <div className="flex-1"><p className="text-sm text-ink-soft">{T('Halo,', 'Hi,')}</p><p className="text-lg font-bold leading-tight">{s.name || T('Teman', 'Friend')} 👋</p></div>
        <span className="flex items-center gap-1 rounded-full bg-peach-soft px-3 py-1.5 text-sm font-bold text-peach-dark"><Art n="fire" cls="h-5 w-5" /> {s.streak}</span>
        <span className="flex items-center gap-1 rounded-full bg-lav-soft px-3 py-1.5 text-sm font-bold text-lav-dark"><Art n="xp" cls="h-5 w-5" /> {s.xp}</span>
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-[24px] bg-white p-4 shadow-card">
        <Ring v={mins / s.daily} size={86}><b className="text-lg leading-none">{mins}</b><span className="text-[11px] text-ink-mute">/{s.daily} {T('mnt', 'min')}</span></Ring>
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink-soft">{T('Target hari ini', "Today's goal")}</p>
          <p className="font-bold leading-snug">{mins >= s.daily ? T('Target tercapai! 🎉', 'Goal reached! 🎉') : T(`${s.daily - mins} menit lagi`, `${s.daily - mins} min to go`)}</p>
          <p className="mt-1 text-xs text-ink-mute">{t(TRACK_NAME[s.track])} · <span className="kr">챕터 {week.w}/104</span></p>
        </div>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-[24px] bg-mint p-5 text-white shadow-card">
        <div className="relative z-10 pr-28">
          <p className="text-xs font-bold uppercase tracking-wider text-white/80"><span className="kr">{d?.stage ? `챕터 ${week.w} · ${d.ko}` : dayLabel(s.track, cur)}</span></p>
          <p className="mt-1 text-[20px] font-bold leading-tight">{week.hook ? <span className="kr">{week.hook}</span> : d ? t(d.title) : days === null ? '…' : t(week.title)}</p>
          {week.hook && d && !d.stage && <p className="mt-0.5 text-sm text-white/85">{t(d.title)}</p>}
          {d ? <div className="mt-3 w-40"><B v="white" cls="min-h-[44px] text-[15px]" onClick={() => go(testNext || d.stage === 6 ? { r: 'test', n: cur } : { r: 'lesson', n: cur })}>
            {d.stage === 6 ? T('Ujian Akhir', 'Final Test') : testNext ? T('Ujian Pelajaran', 'Lesson Test') : p.resume[cur] ? T('Lanjutkan', 'Continue') : T('Mulai', 'Start')}
          </B></div> : days !== null && <p className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">🛠️ {T('Segera hadir', 'Coming soon')}</p>}
        </div>
        <Ch c={d?.chars[0] ?? 'tiger'} pose="wave" cls="anim-float absolute -bottom-2 right-2 h-36" />
      </div>

      {cont && (
        <button onClick={() => go(cont.r === 'test' ? { r: 'test', n: cont.n, skip: cont.skip } : { r: 'lesson', n: cont.n })} className="mt-4 flex w-full items-center gap-3 rounded-[24px] bg-lav-soft p-4 text-left shadow-card">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl">⏯️</span>
          <span className="min-w-0 flex-1">
            <b className="block">{T('Lanjutkan dari terakhir', 'Pick up where you left off')}</b>
            <span className="block text-sm text-ink-soft"><span className="kr">{dayLabel(s.track, cont.n)}</span> · {cont.r === 'test' ? T(`ujian, soal ${cont.q}`, `test, question ${cont.q}`) : T(`langkah ${cont.q}`, `step ${cont.q}`)}</span>
          </span>
          <I.chev cls="h-5 w-5 text-ink-mute" />
        </button>
      )}

      <button onClick={() => go({ r: 'situations' })} className="mt-4 flex w-full items-center gap-3 rounded-[24px] bg-[#FFF6DD] p-4 text-left shadow-card">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl">🎬</span>
        <span className="flex-1"><b className="block">{T('Situasi Nyata 300', 'Real-Life Korean 300')}</b><span className="text-sm text-ink-soft">{T('Bahasa Korea yang benar-benar dipakai orang Korea', 'The Korean people actually speak')}</span></span>
        <I.chev cls="h-5 w-5 text-ink-mute" />
      </button>

      <h2 className="mt-6 text-lg font-bold">{T('Jalan 2 Tahun', '2-Year Path')}</h2>
      <StageMap go={go} />
    </div>
  );
}
