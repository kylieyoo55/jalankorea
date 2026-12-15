// Beranda: sapaan, target harian, kartu "Mulai Hari N", Situasi Nyata 300, dan peta 2 tahun.
import { TRACK_NAME, weekOfDay } from '../../data/catalog';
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
          <p className="mt-1 text-xs text-ink-mute">{t(TRACK_NAME[s.track])} · {T('Minggu', 'Week')} {week.w}/104</p>
        </div>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-[24px] bg-mint p-5 text-white shadow-card">
        <div className="relative z-10 pr-28">
          <p className="text-xs font-bold uppercase tracking-wider text-white/80">{T('Hari', 'Day')} {cur}</p>
          <p className="mt-1 text-[20px] font-bold leading-tight">{d ? t(d.title) : days === null ? '…' : t(week.title)}</p>
          {d ? <div className="mt-3 w-40"><B v="white" cls="min-h-[44px] text-[15px]" onClick={() => go(testNext ? { r: 'test', n: cur } : { r: 'lesson', n: cur })}>
            {testNext ? T('Ujian Harian', 'Daily Test') : p.resume[cur] ? T('Lanjutkan', 'Continue') : T(`Mulai Hari ${cur}`, `Start Day ${cur}`)}
          </B></div> : days !== null && <p className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">🛠️ {T('Segera hadir', 'Coming soon')}</p>}
        </div>
        <Ch c={d?.chars[0] ?? 'tiger'} pose="wave" cls="anim-float absolute -bottom-2 right-2 h-36" />
      </div>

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
