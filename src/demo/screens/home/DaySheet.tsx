// Lembar info satu hari: mulai/ulang pelajaran, ujian, atau (hari pertama bab) tes lompat.
import type { Week } from '../../data/catalog';
import type { Day } from '../../data/types';
import { PASS, TEST_N, dayStatus, progOf } from '../../state/store';
import { B, Ch, Sheet } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';

export default function DaySheet({ n, day, week, onClose, go }: { n: number; day?: Day; week: Week; onClose: () => void; go: Go }) {
  const { s, T, t } = useText(); const p = progOf(s);
  const st = dayStatus(s, n, !!day); const test = p.tests[n];
  const firstOfWeek = n === week.from; const canSkip = firstOfWeek && n > p.start;
  return (
    <Sheet onClose={onClose}>
      <div className="flex items-start gap-3">
        {day && <div className="flex -space-x-4">{day.chars.slice(0, 2).map((c) => <Ch key={c} c={c} cls="h-16" />)}</div>}
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-mint-dark">{T('Hari', 'Day')} {n} · {T('Minggu', 'Week')} {week.w}</p>
          <p className="text-lg font-bold leading-tight">{day ? t(day.title) : t(week.title)}</p>
          {day && <p className="kr text-sm text-ink-mute">{day.ko}</p>}
        </div>
      </div>
      {day && <p className="mt-3 text-sm text-ink-soft">🎯 {t(day.goal)}</p>}

      {st === 'soon' && <>
        <p className="mt-4 rounded-2xl bg-cream p-4 text-sm">🛠️ {T('Materi hari ini sedang disiapkan dan segera hadir.', "This day's lesson is being prepared and is coming soon.")}</p>
        <B cls="mt-4" v="line" onClick={onClose}>{T('Tutup', 'Close')}</B>
      </>}

      {st === 'locked' && <>
        <p className="mt-4 rounded-2xl bg-cream p-4 text-sm">🔒 {T(`Lulus ujian Hari ${n - 1} (min. ${PASS}/${TEST_N}) untuk membuka hari ini.`, `Pass the Day ${n - 1} test (${PASS}/${TEST_N} or more) to unlock this day.`)}</p>
        {firstOfWeek && <B cls="mt-4" v="line" onClick={() => go({ r: 'lesson', n })}>{T('Coba pelajaran pertama bab ini', "Try this chapter's first lesson")}</B>}
        {canSkip && <B cls="mt-3" onClick={() => go({ r: 'test', n, skip: true })}>{T(`⏭ Lompat ke bab ini: tes ${TEST_N} soal`, `⏭ Skip to this chapter: ${TEST_N}-question test`)}</B>}
        {canSkip && <p className="mt-2 text-center text-xs text-ink-mute">{T(`Soal acak dari semua materi sebelum Hari ${n}. Maksimal 3 salah, bab ini langsung terbuka.`, `Random questions from everything before Day ${n}. Up to 3 mistakes and this chapter opens.`)}</p>}
        <B cls="mt-2" v="ghost" onClick={onClose}>{T('Nanti saja', 'Later')}</B>
      </>}

      {(st === 'current' || st === 'done' || st === 'skipped') && <>
        {st === 'skipped' && <p className="mt-3 rounded-2xl bg-lav-soft px-4 py-3 text-sm">⏭️ {T('Dilewati sesuai tingkat awal Anda. Boleh diulang kapan saja.', 'Skipped for your starting level. Review it anytime.')}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2 text-center text-sm">
          <div className="rounded-2xl bg-mint-soft p-3"><p className="text-ink-soft">{T('Pelajaran', 'Lesson')}</p><b>{p.lessonDone[n] ? T('Selesai ✓', 'Done ✓') : p.resume[n] ? T('Sedang jalan', 'In progress') : T('Belum', 'Not yet')}</b></div>
          <div className="rounded-2xl bg-lav-soft p-3"><p className="text-ink-soft">{T('Ujian terbaik', 'Best test')}</p><b>{test ? `${test.best}/${TEST_N} ${test.passed ? '✓' : ''}` : '—'}</b></div>
        </div>
        <B cls="mt-4" onClick={() => go({ r: 'lesson', n })}>{p.lessonDone[n] ? T('Ulangi pelajaran', 'Redo lesson') : p.resume[n] ? T('Lanjutkan pelajaran', 'Continue lesson') : T('Mulai pelajaran', 'Start lesson')}</B>
        <B cls="mt-2" v="line" disabled={!p.lessonDone[n] && st !== 'skipped'} onClick={() => go({ r: 'test', n })}>{test?.passed ? T('Ulangi ujian', 'Retake test') : week.to === n ? T(`Ujian bab (${TEST_N} soal)`, `Chapter test (${TEST_N} questions)`) : T(`Ujian harian (${TEST_N} soal)`, `Daily test (${TEST_N} questions)`)}</B>
        {!p.lessonDone[n] && st !== 'skipped' && <p className="mt-2 text-center text-xs text-ink-mute">{T('Ujian terbuka setelah pelajaran selesai.', 'The test opens after the lesson.')}</p>}
      </>}
    </Sheet>
  );
}
