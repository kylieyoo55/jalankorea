// Layar hasil ujian: lulus / gagal, rincian, hari terbuka, sertifikat.
import type { L } from '../../data/types';
import type { TestQ } from '../../logic/test';
import { TEST_N } from '../../state/store';
import { optText } from '../../state/text';
import { Art, B, Bar, Ch, Confetti, I, Screen } from '../../ui';
import { useText } from '../shared';
import type { Char } from '../../data/types';

export function Passed({ score, wrong, c, nextLabel, onNext, onDetail }: { score: number; wrong: number; c: Char; nextLabel: string; onNext: () => void; onDetail: () => void }) {
  const { T } = useText();
  return (
    <Screen bg="#48BCA2" foot={<div className="space-y-2"><B v="white" onClick={onNext}>{nextLabel}</B><B v="dark" cls="!border-0 !bg-ink" onClick={onDetail}>{T('Lihat hasil', 'See results')}</B></div>}>
      <div className="relative flex flex-1 flex-col items-center justify-center text-center text-white">
        <Confetti />
        <h1 className="text-[28px] font-bold leading-tight">{T('Luar biasa! Anda lulus ujian! ✨', 'Amazing! You passed! ✨')}</h1>
        <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-white/80">Score</p>
        <p className="text-[64px] font-bold leading-none">{score}<span className="text-3xl text-white/80">/{TEST_N}</span></p>
        <p className="mt-2 text-white/90">{wrong === 0 ? T('Sempurna, tanpa kesalahan!', 'Perfect, no mistakes!') : T(`Hanya ${wrong} kesalahan.`, `Only ${wrong} mistakes.`)}</p>
        <div className="relative mt-4"><Ch c={c} pose="cheer" cls="anim-pop h-48" /><Art n="badge" cls="absolute -right-8 top-4 h-20" /></div>
      </div>
    </Screen>
  );
}

export function Failed({ score, wrong, early, at, c, label, nextLabel, onWrong, onRetry, onStudy, onMap }: { score: number; wrong: number; early: boolean; at: number; c: Char; label: string; nextLabel: string; onWrong: () => void; onRetry: () => void; onStudy?: () => void; onMap: () => void }) {
  const { T } = useText();
  return (
    <Screen bg="#EE7D5C" foot={<div className="space-y-2"><B v="white" onClick={onWrong}>{T('Tinjau Kesalahan (오답 복습)', 'Review Mistakes (오답 복습)')}</B><B v="dark" cls="!border-0 !bg-ink" onClick={onRetry}>{T('Ulangi Ujian (다시 시험)', 'Retake Test (다시 시험)')}</B>{onStudy && <B v="dark" onClick={onStudy}>{T('Pelajari lagi', 'Study again:')} <span className="kr">{label}</span> (다시 공부)</B>}<B v="ghost" cls="!text-white" onClick={onMap}>{T('Kembali ke peta pelajaran', 'Back to the lesson map')}</B></div>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center text-white">
        <h1 className="text-[28px] font-bold leading-tight">{T('Ujian gagal! Belum cukup penguasaan', 'Not passed yet! More practice needed')}</h1>
        <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-white/80">Score</p>
        <p className="text-[64px] font-bold leading-none">{score}<span className="text-3xl text-white/80">/{TEST_N}</span></p>
        <p className="mt-3 text-white/95">{early ? T(`4 bintang sudah kuning di soal ${at}. Ujian berhenti.`, `All 4 stars turned yellow at question ${at}. The test stopped.`) : T(`Anda membuat ${wrong} kesalahan. Maksimal 3.`, `You made ${wrong} mistakes. Max 3.`)}</p>
        {nextLabel && <p className="text-white/80">{T('Coba lagi untuk membuka', 'Try again to unlock')} <span className="kr">{nextLabel}</span>.</p>}
        <div className="relative mt-6 rounded-full bg-white/15 p-4"><Ch c={c} pose="sad" cls="h-36" /><span className="absolute -bottom-1 -right-1 flex h-12 w-12 items-center justify-center rounded-full bg-ink text-2xl">🔒</span></div>
      </div>
    </Screen>
  );
}

export function Detail({ qs, picks, showSkills, passed, onBack, onNext, onRetry }: { qs: TestQ[]; picks: number[]; showSkills: boolean; passed: boolean; onBack: () => void; onNext: () => void; onRetry: () => void }) {
  const { lang, T, t } = useText();
  const wrongIdx = picks.map((p, k) => (p !== qs[k].answer ? k : -1)).filter((k) => k >= 0);
  const skills: [string, string][] = [['vocab', T('Kosakata', 'Vocabulary')], ['sentence', T('Kalimat', 'Sentences')], ['listen', T('Mendengar', 'Listening')]];
  const asked = qs.slice(0, picks.length);
  return (
    <Screen top={<div className="flex min-h-[48px] items-center gap-2"><button onClick={onBack} aria-label={T('Kembali', 'Back')} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full"><I.back /></button><h1 className="text-lg font-semibold">{showSkills ? T('Hasil ujian', 'Test results') : T('Semua kesalahan Anda', 'All your mistakes')}</h1></div>}
      foot={passed ? <B onClick={onNext}>{T('Lanjut', 'Continue')}</B> : <B onClick={onRetry}>{T('Ulangi Ujian', 'Retake Test')}</B>}>
      {showSkills && <div className="space-y-2">{skills.map(([k, label]) => { const all = asked.filter((q) => (q.skill ?? 'vocab') === k); if (!all.length) return null; const ok = all.filter((q) => picks[qs.indexOf(q)] === q.answer).length; return (
        <div key={k} className="rounded-2xl bg-white p-4 shadow-card"><div className="flex justify-between font-semibold"><span>{label}</span><span className={ok === all.length ? 'text-mint-dark' : 'text-peach-dark'}>{ok}/{all.length}</span></div><div className="mt-2"><Bar v={ok / all.length} h={8} color={ok === all.length ? '#48BCA2' : '#EE7D5C'} /></div></div>
      ); })}</div>}
      <h2 className="mt-5 text-base font-semibold">{T('Soal yang salah', 'Wrong answers')} ({wrongIdx.length})</h2>
      <div className="mt-2 space-y-2">
        {wrongIdx.map((k) => { const q = qs[k]; return (
          <div key={k} className="rounded-2xl border border-peach bg-white p-4">
            <p className="font-semibold">{k + 1}. {t(q.prompt)} {q.build?.sub && <span className="font-normal text-ink-soft">({t(q.build.sub)})</span>} {q.ko && !t(q.prompt).includes(q.ko) && <span className="kr">{q.ko}</span>}{q.audio && <span className="kr text-ink-mute"> 🔊 {q.audio.length < 24 ? q.audio : ''}</span>}</p>
            <p className="mt-1 text-sm text-peach-dark">✗ {q.options[picks[k]] ? optText(q.options[picks[k]], lang) : T('Urutan salah', 'Wrong order')}</p>
            <p className="text-sm text-mint-dark">✓ {optText(q.options[q.answer], lang)}</p>
          </div>
        ); })}
        {!wrongIdx.length && <p className="rounded-2xl bg-mint-soft p-4 text-center text-mint-dark">{T('Tidak ada kesalahan! 🎉', 'No mistakes! 🎉')}</p>}
      </div>
    </Screen>
  );
}

export function Unlocked({ next, ready, onGo }: { next: string; ready: boolean; onGo: () => void }) {
  const { T } = useText();
  return (
    <Screen foot={<B onClick={onGo}>{T('Kembali ke peta pelajaran', 'Back to the lesson map')}</B>}>
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <Confetti />
        <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-mint-soft shadow-[0_0_60px_rgba(72,188,162,.55)]"><Art n="chest" cls="anim-pop h-36" /></div>
        <h1 className="mt-6 text-[26px] font-bold"><span className="kr">{next}</span> {T('terbuka!', 'unlocked!')}</h1>
        <p className="mt-1 text-ink-soft">{ready ? T('Kerja bagus! Ketuk batu berikutnya di peta.', 'Great work! Tap the next stone on the map.') : T('Kerja bagus! Materi berikutnya sedang disiapkan dan segera hadir.', 'Great work! The next lesson is being prepared and is coming soon.')}</p>
      </div>
    </Screen>
  );
}

export function Certificate({ title, onGo }: { title: L; onGo: () => void }) {
  const { s, T, t } = useText();
  return (
    <Screen foot={<B onClick={onGo}>{T('Lanjut', 'Continue')}</B>}>
      <div className="relative flex flex-1 flex-col items-center pt-4 text-center">
        <Confetti />
        <h1 className="text-[24px] font-bold">{T('Sertifikat Jalan Korea', 'Jalan Korea Certificate')}</h1>
        <div className="mt-5 w-full rounded-[28px] border-4 border-[#F7C948] bg-[#FFF9E6] p-5">
          <Art n="trophy" cls="mx-auto h-24" />
          <p className="mt-2 text-sm text-ink-soft">{T('Diberikan kepada', 'Awarded to')}</p>
          <p className="text-2xl font-bold">{s.name || T('Pelajar Jalan Korea', 'Jalan Korea learner')}</p>
          <p className="mt-2 font-semibold text-mint-dark">{t(title)}</p>
          <div className="mt-3 flex justify-center -space-x-4">{(['tiger', 'rabbit', 'magpie', 'shiba', 'otter', 'bear'] as const).map((c) => <Ch key={c} c={c} pose="grad" cls="h-16" />)}</div>
        </div>
      </div>
    </Screen>
  );
}
