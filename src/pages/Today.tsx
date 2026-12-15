import { useStore, actions } from '../lib/store';
import { NSTEP, WEEKS, weekOf } from '../lib/data';
import { dstr, dueIds } from '../lib/srs';
import { levelEstimate, weakTags } from '../lib/mastery';
import { tr } from '../lib/i18n';
import { Bar, Btn, Card, I, Pill, Screen, TabHeader } from '../components/Ui';

export const TASKS: { id: string; id_: string; en: string; ko: string }[] = [
  { id: 't1', id_: 'Kosakata baru', en: 'New vocabulary', ko: '새 단어' },
  { id: 't2', id_: 'Ulangan kosakata', en: 'Vocabulary quiz', ko: '단어 복습' },
  { id: 't3', id_: 'Tata bahasa', en: 'Grammar', ko: '문법' },
  { id: 't4', id_: 'Latihan soal', en: 'Practice questions', ko: '문제 풀이' },
  { id: 't5', id_: 'Membaca', en: 'Reading', ko: '읽기' },
  { id: 't6', id_: 'Mendengar', en: 'Listening', ko: '듣기' },
  { id: 't7', id_: 'Ujian mini', en: 'Mini exam', ko: '모의시험' },
  { id: 't8', id_: 'Catatan kesalahan', en: 'Mistake notebook', ko: '오답노트' },
  { id: 't9', id_: 'Rangkuman', en: 'Summary', ko: '정리' },
];

/** S18 Tab TOPIK: langkah hari ini dengan 9 tugas, lalu alat TOPIK lainnya. */
export default function Today({ go }: { go: (v: string, task?: string) => void }) {
  const s = useStore(); const t = tr(s.lang);
  const prog = s.prog[s.cur] ?? {};
  const done = TASKS.filter((x) => prog[x.id]).length;
  const next = TASKS.find((x) => !prog[x.id]);
  const week = WEEKS[weekOf(s.cur) - 1];
  const est = levelEstimate(s.tags), due = dueIds(s.srs).length, weak = weakTags(s.tags).length;
  const sessions = s.sessions[dstr()] ?? 0;
  const tools: [string, string, JSX.Element, string?][] = [
    ['exam', t('Ujian percobaan', 'Mock exam'), <I.doc />, '40'],
    ['review', t('Ulangan pintar', 'Smart review'), <I.cards />, due ? String(due) : undefined],
    ['clinic', t('Klinik titik lemah', 'Weak-spot clinic'), <I.pulse />, weak ? String(weak) : undefined],
    ['road', t('Peta 96 minggu', '96-week map'), <I.map />],
    ['hangul', t('Dasar Hangul', 'Hangul basics'), <span className="kr text-lg font-bold">한</span>],
    ['place', t('Tes level', 'Level test'), <I.target />],
  ];
  return (
    <Screen>
      <TabHeader title="TOPIK" right={<Pill tone="gray">{t('Langkah', 'Step')} {s.cur}/{NSTEP}</Pill>} />

      <section className="rounded-card bg-ink p-5 text-white shadow-card">
        <p className="text-xs text-white/60">{t('Minggu', 'Week')} {weekOf(s.cur)} · <span className="kr">{week.ko}</span></p>
        <h2 className="mt-1 text-[22px] font-bold">{t('Langkah', 'Step')} {s.cur}</h2>
        <div className="mt-3"><Bar value={done / 9} track="rgba(255,255,255,.15)" h={8} /></div>
        <p className="mt-2 text-sm text-white/80">{done}/9 {t('tugas', 'tasks')}{next && <> · {t('Berikutnya: ', 'Next: ')}{t(next.id_, next.en)}</>}</p>
        <div className="mt-4">
          {next ? <Btn onClick={() => go('task', next.id)}>{t('Lanjutkan belajar', 'Continue')}</Btn>
            : s.cur === s.step && s.step < NSTEP ? <Btn onClick={() => actions.nextStep()}>{t('Lanjut ke langkah berikutnya', 'Go to the next step')}</Btn>
              : <p className="flex items-center gap-2 text-sm font-semibold text-mint"><I.check cls="h-5 w-5" />{t('Langkah ini selesai', 'Step complete')}</p>}
        </div>
      </section>

      <Card cls="p-2">
        <ul>
          {TASKS.map((x, i) => {
            const fin = !!prog[x.id], now = x === next;
            return (
              <li key={x.id}>
                <button onClick={() => go('task', x.id)} className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl px-2 py-2 text-left ${now ? 'bg-mint-soft' : ''}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${fin ? 'bg-mint text-white' : now ? 'border-2 border-mint text-mint-dark' : 'border-2 border-line text-ink-mute'}`}>{fin ? <I.check cls="h-4 w-4" /> : i + 1}</span>
                  <span className="flex-1"><span className={`block text-[15px] font-medium ${fin ? 'text-ink-mute line-through' : ''}`}>{t(x.id_, x.en)}</span><span className="kr text-xs text-ink-mute">{x.ko}</span></span>
                  <I.chev cls="h-5 w-5 text-ink-mute" />
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="flex gap-3 text-center">
        <Card cls="flex-1 px-2"><b className="block text-xl tabular-nums">{Math.min(sessions, 2)}/2</b><span className="text-xs text-ink-mute">{t('Sesi hari ini', 'Sessions today')}</span></Card>
        <Card cls="flex-1 px-2"><b className="block text-xl tabular-nums">{weekOf(s.cur)}/96</b><span className="text-xs text-ink-mute">{t('Minggu', 'Week')}</span></Card>
        <Card cls="flex-1 px-2"><b className="block text-xl">{est ? est.label : '–'}</b><span className="text-xs text-ink-mute">{t('Perkiraan level', 'Est. level')}</span></Card>
      </div>

      <h2 className="pt-1 text-base font-semibold">{t('Alat TOPIK', 'TOPIK tools')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {tools.map(([v, label, icon, badge]) => (
          <Card key={v} onClick={() => go(v)} cls="relative">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-soft text-mint-dark">{icon}</span>
            <span className="mt-2 block text-sm font-semibold">{label}</span>
            {badge && <span className="absolute right-3 top-3"><Pill tone={v === 'clinic' ? 'peach' : 'mint'}>{badge}</Pill></span>}
          </Card>
        ))}
      </div>
      {est && <p className="text-center text-xs text-ink-mute">{t('Perkiraan level hanya untuk latihan, bukan nilai resmi.', 'Level estimate is for practice only, not an official score.')}</p>}
    </Screen>
  );
}
