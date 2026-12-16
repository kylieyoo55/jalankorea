// Lembar info satu node: mulai/ulang pelajaran, ujian, atau (node pertama bab) tes lompat.
// Bab struktur baru: node = tahap (단계 1–5) atau 최종 테스트.
import { STAGE_N, STAGE_NAME } from '../../data/chapter';
import { dayLabel, type Week } from '../../data/catalog';
import type { Day } from '../../data/types';
import { PASS, TEST_N, dayStatus, progOf } from '../../state/store';
import { B, Ch, Sheet } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';

export default function DaySheet({ n, day, week, onClose, go }: { n: number; day?: Day; week: Week; onClose: () => void; go: Go }) {
  const { s, T, t } = useText(); const p = progOf(s);
  const st = dayStatus(s, n, !!day); const test = p.tests[n];
  const firstOfWeek = n === week.from; const canSkip = firstOfWeek && n > p.start;
  const stage = day?.stage;
  const open = st === 'current' || st === 'done' || st === 'skipped';
  return (
    <Sheet onClose={onClose}>
      <div className="flex items-start gap-3">
        {day && <div className="flex -space-x-4">{day.chars.slice(0, 2).map((c) => <Ch key={c} c={c} cls="h-16" />)}</div>}
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-mint-dark"><span className="kr">{stage ? `챕터 ${week.w} · ${STAGE_NAME[stage].ko}` : dayLabel(s.track, n)}</span></p>
          {week.hook && <p className="kr text-lg font-bold leading-tight">{week.hook}</p>}
          <p className={week.hook ? 'text-sm text-ink-soft' : 'text-lg font-bold leading-tight'}>{day ? t(day.title) : t(week.title)}</p>
          {day && !stage && <p className="kr text-sm text-ink-mute">{day.ko}</p>}
        </div>
      </div>
      {day && <p className="mt-3 text-sm text-ink-soft">🎯 {t(day.goal)}</p>}
      {stage && <StagePlan stage={stage} />}

      {st === 'soon' && <>
        <p className="mt-4 rounded-2xl bg-cream p-4 text-sm">🛠️ {T('Materi ini sedang disiapkan dan segera hadir.', 'This lesson is being prepared and is coming soon.')}</p>
        <B cls="mt-4" v="line" onClick={onClose}>{T('Tutup', 'Close')}</B>
      </>}

      {st === 'locked' && <>
        <p className="mt-4 rounded-2xl bg-cream p-4 text-sm">🔒 {stage && stage > 1
          ? <>{T('Selesaikan dulu', 'First finish')} <span className="kr font-semibold">{STAGE_NAME[(stage - 1) as 1].ko}</span>.</>
          : <>{T('Lulus ujian', 'Pass the test of')} <span className="kr font-semibold">{dayLabel(s.track, n - 1)}</span> {T(`(min. ${PASS}/${TEST_N}) untuk membuka pelajaran ini.`, `(${PASS}/${TEST_N} or more) to unlock this lesson.`)}</>}</p>
        {firstOfWeek && <B cls="mt-4" v="line" onClick={() => go({ r: 'lesson', n })}>{T('Coba pelajaran pertama bab ini', "Try this chapter's first lesson")}</B>}
        {canSkip && <B cls="mt-3" onClick={() => go({ r: 'test', n, skip: true })}>{T(`⏭ Lompat ke bab ini: tes ${TEST_N} soal`, `⏭ Skip to this chapter: ${TEST_N}-question test`)}</B>}
        {canSkip && <p className="mt-2 text-center text-xs text-ink-mute">{T(`Soal acak dari semua bab sebelum 챕터 ${week.w}. Maksimal 3 salah, bab ini langsung terbuka.`, `Random questions from every chapter before 챕터 ${week.w}. Up to 3 mistakes and this chapter opens.`)}</p>}
        <B cls="mt-2" v="ghost" onClick={onClose}>{T('Nanti saja', 'Later')}</B>
      </>}

      {open && stage && stage < 6 && <>
        {st === 'skipped' && <p className="mt-3 rounded-2xl bg-lav-soft px-4 py-3 text-sm">⏭️ {T('Dilewati sesuai tingkat awal Anda. Boleh diulang kapan saja.', 'Skipped for your starting level. Review it anytime.')}</p>}
        <B cls="mt-4" onClick={() => go({ r: 'lesson', n })}>{p.lessonDone[n] ? T('Ulangi tahap ini', 'Redo this stage') : p.resume[n] ? T('Lanjutkan', 'Continue') : T('Mulai', 'Start')}</B>
      </>}

      {open && stage === 6 && <>
        <div className="mt-4 rounded-2xl bg-lav-soft p-3 text-center text-sm"><p className="text-ink-soft">{T('Ujian terbaik', 'Best test')}</p><b>{test ? `${test.best}/${TEST_N} ${test.passed ? '✓' : ''}` : '—'}</b></div>
        <B cls="mt-4" onClick={() => go({ r: 'test', n })}>{test?.passed ? T('Ulangi ujian akhir', 'Retake final test') : T(`Mulai ujian akhir (${TEST_N} soal)`, `Start final test (${TEST_N} questions)`)}</B>
      </>}

      {open && !stage && <>
        {st === 'skipped' && <p className="mt-3 rounded-2xl bg-lav-soft px-4 py-3 text-sm">⏭️ {T('Dilewati sesuai tingkat awal Anda. Boleh diulang kapan saja.', 'Skipped for your starting level. Review it anytime.')}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2 text-center text-sm">
          <div className="rounded-2xl bg-mint-soft p-3"><p className="text-ink-soft">{T('Pelajaran', 'Lesson')}</p><b>{p.lessonDone[n] ? T('Selesai ✓', 'Done ✓') : p.resume[n] ? T('Sedang jalan', 'In progress') : T('Belum', 'Not yet')}</b></div>
          <div className="rounded-2xl bg-lav-soft p-3"><p className="text-ink-soft">{T('Ujian terbaik', 'Best test')}</p><b>{test ? `${test.best}/${TEST_N} ${test.passed ? '✓' : ''}` : '—'}</b></div>
        </div>
        <B cls="mt-4" onClick={() => go({ r: 'lesson', n })}>{p.lessonDone[n] ? T('Ulangi pelajaran', 'Redo lesson') : p.resume[n] ? T('Lanjutkan pelajaran', 'Continue lesson') : T('Mulai pelajaran', 'Start lesson')}</B>
        <B cls="mt-2" v="line" disabled={!p.lessonDone[n] && st !== 'skipped'} onClick={() => go({ r: 'test', n })}>{test?.passed ? T('Ulangi ujian', 'Retake test') : week.to === n ? T(`Ujian bab (${TEST_N} soal)`, `Chapter test (${TEST_N} questions)`) : T(`Ujian pelajaran (${TEST_N} soal)`, `Lesson test (${TEST_N} questions)`)}</B>
        {!p.lessonDone[n] && st !== 'skipped' && <p className="mt-2 text-center text-xs text-ink-mute">{T('Ujian terbuka setelah pelajaran selesai.', 'The test opens after the lesson.')}</p>}
      </>}
    </Sheet>
  );
}

/** Isi satu tahap dalam bentuk daftar singkat. */
function StagePlan({ stage }: { stage: number }) {
  const { T } = useText();
  const rows: Record<number, string[]> = {
    1: [T('🃏 6 kata baru (3 kartu per halaman)', '🃏 6 new words (3 cards per page)'), T(`❓ Kuis kata ${STAGE_N.quiz1} soal`, `❓ ${STAGE_N.quiz1} word quizzes`), T(`🧩 Susun kalimat ${STAGE_N.build1} soal (ada suara)`, `🧩 ${STAGE_N.build1} sentence builds (with audio)`), T(`📷 Foto situasi + ${STAGE_N.scene1} soal`, `📷 Picture scene + ${STAGE_N.scene1} questions`)],
    2: [T('🃏 6 kata baru → total 12 kata', '🃏 6 more words → 12 in total'), T(`❓ Kuis kata ${STAGE_N.quiz2} soal`, `❓ ${STAGE_N.quiz2} word quizzes`), T(`🧩 Susun kalimat ${STAGE_N.build2} soal`, `🧩 ${STAGE_N.build2} sentence builds`), T(`📷 Foto situasi + ${STAGE_N.scene2} soal`, `📷 Picture scene + ${STAGE_N.scene2} questions`)],
    3: [T('🎭 Percakapan dua tokoh bergambar', '🎭 Illustrated two-person conversation'), T(`💬 ${STAGE_N.dialogQ} soal tentang percakapan`, `💬 ${STAGE_N.dialogQ} questions on the talk`), T(`📝 Tes kata ${STAGE_N.wordTest} soal`, `📝 ${STAGE_N.wordTest}-word test`)],
    4: [T('✨ 5 kalimat baru', '✨ 5 new sentences'), T(`🧩 Susun ${STAGE_N.build4} kalimat`, `🧩 Build ${STAGE_N.build4} sentences`)],
    5: [T(`🎤 Ucapkan ${STAGE_N.speak} kalimat`, `🎤 Say ${STAGE_N.speak} sentences`), T('📊 Nilai kemiripan pengucapan', '📊 Pronunciation match score')],
    6: [T(`📝 ${TEST_N} soal acak: dengar, susun kepingan, pilihan ganda`, `📝 ${TEST_N} random: listening, word blocks, multiple choice`), T(`✅ Maks. ${TEST_N - PASS} salah → bab berikutnya terbuka`, `✅ Max ${TEST_N - PASS} mistakes → next chapter opens`)],
  };
  return <ul className="mt-3 space-y-1 rounded-2xl bg-cream px-4 py-3 text-sm">{rows[stage].map((r) => <li key={r}>{r}</li>)}</ul>;
}
