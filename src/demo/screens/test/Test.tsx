// Ujian harian 20 soal (ujian bab di hari terakhir minggu). Maks. 3 salah; salah ke-4 = berhenti.
// skip = tes lompat ke Hari n (hari pertama bab): 20 soal acak dari semua materi sebelum Hari n.
import { useEffect, useMemo, useState } from 'react';
import { stop } from '../../../lib/speech';
import { LAST_DAY, MILESTONES, dayLabel, weekOfDay } from '../../data/catalog';
import { loadRange, useDayCtx, type DayCtx } from '../../data/loader';
import type { Day } from '../../data/types';
import { episodeQs } from '../../logic/episodes';
import { buildFinalTest, buildMixTest, buildTest, type TestQ } from '../../logic/test';
import { act, PASS, progOf, TEST_N } from '../../state/store';
import { optText } from '../../state/text';
import { sfx } from '../../sound/sfx';
import { Art, B, Bar, Ch, Pop, Screen, scrollTop } from '../../ui';
import Feedback from '../lesson/Feedback';
import LessonTop from '../lesson/LessonTop';
import BuildView from '../lesson/steps/BuildView';
import ChoiceView from '../lesson/steps/ChoiceView';
import { Loading, Missing } from '../Loading';
import { useText } from '../shared';
import { Certificate, Detail, Failed, Passed, Unlocked } from './Results';
import Stars, { MAX_WRONG } from './Stars';

type Phase = 'intro' | 'run' | 'confirm' | 'check' | 'result' | 'detail' | 'wrong' | 'unlock' | 'cert';
interface Props { n: number; skip?: boolean; onExit: () => void; onStudy?: () => void; onNextDay?: (n: number) => void }

export default function Test(p: Props) {
  const { s } = useText();
  const ctx = useDayCtx(s.track, p.n);
  const start = progOf(s).start;
  // ujian akhir bab struktur baru memakai bank soal sendiri (tidak perlu memuat hari-hari lain)
  const wide = typeof ctx === 'object' && ctx && (p.skip || (ctx.chapterTest && !ctx.day.bank));
  const [pool, setPool] = useState<Day[] | null>(null);
  useEffect(() => {
    if (!wide) return;
    let alive = true;
    loadRange(s.track, Math.min(start, p.n - 1), p.skip ? p.n - 1 : p.n).then((d) => { if (alive) setPool(d); }).catch(() => { if (alive) setPool([]); });
    return () => { alive = false; };
  }, [wide, s.track, start, p.n, p.skip]);
  if (ctx === null || (wide && pool === null)) return <Loading />;
  if (ctx === 'missing' || (wide && !pool?.length)) return <Missing onBack={p.onExit} />;
  return <TestRun ctx={ctx} wide={wide ? pool! : null} {...p} />;
}

function TestRun({ ctx, wide, n, skip, onExit, onStudy: study, onNextDay }: Props & { ctx: DayCtx; wide: Day[] | null }) {
  const { s, lang, T } = useText(); const day = ctx.day;
  const final = !skip && !!day.bank;
  const onStudy = final ? undefined : study;
  const [seed, setSeed] = useState(0);
  // ujian yang belum selesai (soal + jawaban tersimpan) → lanjutkan dari soal berikutnya
  const [saved] = useState(() => { const r = s.testRun; return r && r.track === s.track && r.n === n && r.skip === !!skip && r.picks.length <= r.qs.length &&r.picks.filter((pk, k) => pk !== r.qs[k].answer).length < MAX_WRONG ? r : null; });
  const qs = useMemo<TestQ[]>(() => (seed === 0 && saved ? saved.qs : final ? buildFinalTest(day) : wide ? buildMixTest(wide, skip ? [] : episodeQs(s.episodes, n)) : buildTest(day, ctx.pool, false, episodeQs(s.episodes, n))), [day, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState<Phase>(!saved?.picks.length ? 'intro' : saved.picks.length >= saved.qs.length ? 'confirm' : 'run');
  const [i, setI] = useState(saved ? Math.min(saved.picks.length, saved.qs.length - 1) : 0); const [picks, setPicks] = useState<number[]>(saved?.picks ?? []); const [exit, setExit] = useState(false);
  const [fb, setFb] = useState<null | { ok: boolean; answer: string }>(null);
  useEffect(() => { scrollTop(); }, [phase, i]);
  useEffect(() => () => stop(), []);
  // simpan setiap jawaban, supaya ujian bisa dilanjutkan bila ditinggal
  useEffect(() => { if (phase === 'run' || phase === 'confirm') act.saveTestRun({ track: s.track, n, skip: !!skip, qs, picks }); }, [picks, qs, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const wrongIdx = picks.map((pk, k) => (pk !== qs[k].answer ? k : -1)).filter((k) => k >= 0);
  const score = picks.length - wrongIdx.length; const passed = score >= PASS;
  const early = wrongIdx.length >= MAX_WRONG;
  const milestone = skip ? undefined : MILESTONES[n];
  /** hari yang terbuka bila lulus */
  const opens = skip ? n : n + 1;
  const nextReady = opens <= LAST_DAY && !!weekOfDay(s.track, opens).load;
  /** label node tanpa kata "Hari/Day": 챕터 N · 레슨 k / 단계 k */
  const lb = (k: number) => (k >= 1 && k <= LAST_DAY ? dayLabel(s.track, k) : '');
  const opensLabel = final ? `챕터 ${ctx.week.w + 1}` : lb(opens);
  const c = day.chars[0];

  const restart = () => { setSeed(seed + 1); setPicks([]); setI(0); setFb(null); setPhase('run'); };
  const finish = () => {
    setPhase('check'); act.saveTestRun(undefined);
    if (skip) act.jumpTo(n, score); else act.testResult(n, score);
    wrongIdx.forEach((k) => { const q = qs[k]; act.wrong({ key: q.key, prompt: q.prompt, ko: q.ko, audio: q.audio, correct: q.options[q.answer].t, day: q.day }); });
    picks.forEach((pk, k) => { if (pk === qs[k].answer) act.fixWrong(qs[k].key); });
    setTimeout(() => { setPhase('result'); if (score >= PASS) sfx.win(); else sfx.lose(); }, 1400);
  };
  const next = () => { setFb(null); stop(); if (early) finish(); else if (i + 1 < qs.length) setI(i + 1); else setPhase('confirm'); };
  const afterPass = () => setPhase(milestone ? 'cert' : 'unlock');

  if (phase === 'intro') return (
    <Screen top={<LessonTop onClose={onExit} v={0} right={<span />} />} foot={<B onClick={() => setPhase('run')}>{T('Mulai Ujian', 'Start Test')}</B>}>
      <div className="flex flex-1 flex-col items-center pt-4 text-center">
        <h1 className="text-[24px] font-bold leading-tight">{skip ? <>{T('Tes Lompat ke', 'Skip Test to')} <span className="kr">챕터 {ctx.week.w}</span></> : final ? <span className="kr">챕터 {ctx.week.w} 최종 테스트</span> : ctx.chapterTest ? <>{T('Ujian Bab', 'Chapter Test')} · <span className="kr">챕터 {ctx.week.w}</span></> : <>{T('Ujian Kumulatif', 'Cumulative Test')} · <span className="kr">{lb(n)}</span></>}</h1>
        <p className="text-sm text-ink-mute">({T('Tes penguasaan', 'Mastery test')})</p>
        <Art n="guide" cls="anim-float mt-5 h-48" />
        <div className="mt-5 w-full space-y-2 rounded-2xl bg-white p-4 text-left text-[15px] shadow-card">
          <p>📝 {TEST_N} {T('soal', 'questions')} · {skip ? T(`acak dari semua bab sebelum 챕터 ${ctx.week.w}`, `random from every chapter before 챕터 ${ctx.week.w}`) : final ? T('acak dari seluruh bab: dengar kalimat, susun kepingan kata, pilihan ganda', 'random from the whole chapter: listening, word blocks, multiple choice') : ctx.chapterTest ?T('acak dari semua yang sudah dipelajari', 'random from everything studied so far') : T('materi pelajaran ini + pelajaran sebelumnya', "this lesson's and earlier material")}</p>
          <p>⭐ {T('Tiap salah, 1 bintang jadi kuning. 4 bintang kuning = ujian berhenti.', 'Each mistake turns 1 star yellow. 4 yellow stars = the test stops.')}</p>
          <p>✅ {T(`Lulus: ${PASS} benar atau lebih (maks. 3 salah)`, `Pass: ${PASS} or more correct (max 3 mistakes)`)}</p>
          {opensLabel && <p>🔓 {T('Lulus = ', 'Pass = ')}<span className="kr">{opensLabel}</span> {T('terbuka', 'unlocked')}</p>}
        </div>
      </div>
    </Screen>
  );

  if (phase === 'run' || phase === 'confirm') {
    const q = qs[i];
    return (
      <Screen top={<>
        <LessonTop onClose={() => setExit(true)} v={i / qs.length} right={<Stars n={wrongIdx.length} />} />
        <p className="mt-1 text-center text-sm font-semibold">{skip ? T(`Tes lompat: Soal ${i + 1}/${qs.length}`, `Skip test: Q ${i + 1}/${qs.length}`) : <><span className="kr">{final ? `챕터 ${ctx.week.w} 최종 테스트` : lb(n)}</span>: {T(`Soal ${i + 1}/${qs.length}`, `Q ${i + 1}/${qs.length}`)}</>}</p>
        <div className="mt-2 grid grid-cols-10 gap-1">{qs.map((_, k) => <span key={k} className={`flex h-6 items-center justify-center rounded-full text-[10px] font-bold ${k === i ? 'bg-mint text-white ring-2 ring-mint-line' : k < picks.length ? (picks[k] === qs[k].answer ? 'bg-mint-soft text-mint-dark' : 'bg-[#FFF3C4] text-[#B98900]') : 'border border-line text-ink-mute'}`}>{k + 1}</span>)}</div>
      </>}>
        <div key={i} className="rise flex flex-1 flex-col">{q.build
          ? <BuildView b={q.build} onAnswer={(ok) => { if (fb || picks.length > i) return; setPicks([...picks, ok ? q.answer : -1]); if (ok) sfx.ok(); else sfx.bad(); setFb({ ok, answer: q.build!.result }); }} />
          : <ChoiceView q={q} onAnswer={(ok, pk) => { if (fb || picks.length > i) return; setPicks([...picks, pk]); if (ok) sfx.ok(); else sfx.bad(); setFb({ ok, answer: optText(q.options[q.answer], lang) }); }} />}</div>
        {fb && (
          <Feedback ok={fb.ok} c={c} listen={!!qs[i].audio || qs[i].skill === 'listen'} title={fb.ok ? undefined : T('Salah', 'Wrong')} onNext={next} next={wrongIdx.length >= MAX_WRONG ? T('Lihat hasil', 'See result') : undefined}>
            {!fb.ok && <p className="mt-1 text-[15px]">{T('Jawaban: ', 'Answer: ')}<b className="kr">{fb.answer}</b></p>}
            {!fb.ok && <p className="mt-0.5 text-sm font-semibold text-[#B98900]">⭐ {wrongIdx.length}/{MAX_WRONG} {wrongIdx.length >= MAX_WRONG ? T('· ujian berhenti', '· test stops') : ''}</p>}
          </Feedback>
        )}
        {phase === 'confirm' && <Pop>
          <Ch c="tiger" pose="think" cls="mx-auto h-24" />
          <h2 className="mt-2 text-xl font-bold">{T('Kirim jawaban Anda?', 'Submit your answers?')}</h2>
          <p className="mt-1 text-sm text-ink-soft">{T('Semua soal sudah dijawab.', 'All questions are answered.')}</p>
          <B cls="mt-5" onClick={finish}>{T('Kirim', 'Submit')}</B>
        </Pop>}
        {exit && <Pop onClose={() => setExit(false)}>
          <h2 className="mt-2 text-xl font-bold">{T('Keluar dari ujian?', 'Leave the test?')}</h2>
          <p className="mt-1 text-sm text-ink-soft">{T(`Jawabanmu disimpan. Nanti lanjut dari soal ${picks.length + 1}.`, `Your answers are saved. Next time you continue from question ${picks.length + 1}.`)}</p>
          <B cls="mt-5" onClick={() => setExit(false)}>{T('Lanjut ujian', 'Keep going')}</B>
          <B cls="mt-2" v="line" onClick={() => { stop(); onExit(); }}>{T('Keluar', 'Leave')}</B>
        </Pop>}
      </Screen>
    );
  }

  if (phase === 'check') return (
    <Screen><div className="flex flex-1 flex-col items-center justify-center text-center"><Ch c="tiger" pose="think" cls="anim-float h-44" /><p className="mt-4 text-lg font-semibold">{T('Sedang memeriksa...', 'Checking...')}</p><div className="mt-4 w-40"><Bar v={1} /></div></div></Screen>
  );
  if (phase === 'result') return passed
    ? <Passed score={score} wrong={wrongIdx.length} c={c} nextLabel={milestone ? T('Ambil sertifikat', 'Get certificate') : `${T('Buka', 'Unlock')} ${opensLabel}`} onNext={afterPass} onDetail={() => setPhase('detail')} />
    : <Failed score={score} wrong={wrongIdx.length} early={early} at={picks.length} c={c} label={lb(opens - 1)} nextLabel={opensLabel} onWrong={() => setPhase('wrong')} onRetry={restart} onStudy={skip ? undefined : onStudy} />;
  if (phase === 'detail' || phase === 'wrong') return <Detail qs={qs} picks={picks} showSkills={phase === 'detail'} passed={passed} onBack={() => setPhase('result')} onNext={afterPass} onRetry={restart} />;
  if (phase === 'cert') return <Certificate title={milestone!} onGo={() => setPhase('unlock')} />;
  return <Unlocked next={opensLabel} ready={nextReady} onGo={() => (nextReady && onNextDay ? onNextDay(opens) : onExit())} />;
}
