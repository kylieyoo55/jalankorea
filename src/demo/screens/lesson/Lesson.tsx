// Pemutar pelajaran satu hari: intro → kartu → kuis → radio → ringkasan → ujian.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { stop } from '../../../lib/speech';
import { mascotOf } from '../../data/catalog';
import { useDayCtx } from '../../data/loader';
import type { DayCtx } from '../../data/loader';
import { isQuiz, lessonItems } from '../../logic/lesson';
import { act, getDemo, lessonPassed, progOf } from '../../state/store';
import { optText } from '../../state/text';
import { sfx } from '../../sound/sfx';
import { Art, B, Ch, Pop, Screen, scrollTop } from '../../ui';
import { Loading, Missing } from '../Loading';
import { useText } from '../shared';
import Feedback from './Feedback';
import Intro from './Intro';
import LessonTop from './LessonTop';
import BuildView from './steps/BuildView';
import CardPageView from './steps/CardPageView';
import CardView from './steps/CardView';
import ChoiceView from './steps/ChoiceView';
import InfoView from './steps/InfoView';
import MatchView from './steps/MatchView';
import RadioView from './steps/RadioView';
import SceneView from './steps/SceneView';
import SpeakView, { SPEAK_OK } from './steps/SpeakView';
import Summary from './Summary';

/** onDone = ke ujian hari ini; onNext = ke node berikutnya (bab struktur baru). */
interface Props { n: number; onExit: () => void; onDone: () => void; onNext?: (n: number) => void }

export default function Lesson(p: Props) {
  const { s } = useText();
  const ctx = useDayCtx(s.track, p.n);
  // node ujian akhir bab: langsung ke ujian
  const final = typeof ctx === 'object' && ctx?.day.stage === 6;
  useEffect(() => { if (final) p.onDone(); }, [final]); // eslint-disable-line react-hooks/exhaustive-deps
  if (ctx === null || final) return <Loading />;
  if (ctx === 'missing') return <Missing onBack={p.onExit} />;
  return <LessonRun ctx={ctx} {...p} />;
}

function LessonRun({ ctx, onExit }: Props & { ctx: DayCtx }) {
  const { s, lang, T } = useText(); const day = ctx.day;
  const items = useMemo(() => lessonItems(day), [day]);
  const resume = progOf(s).resume[day.n] ?? 0;
  const [i, setI] = useState(() => Math.min(resume, items.length - 1));
  const [combo, setCombo] = useState(0);
  const [fb, setFb] = useState<null | { ok: boolean; answer?: string }>(null);
  const [exit, setExit] = useState(false); const [saved, setSaved] = useState(false);
  const [finished, setFinished] = useState<null | { ok: number; bad: number; passed: boolean }>(null);
  const xpRun = useRef(0); const t0 = useRef(Date.now()); const kata = useRef(0);
  useEffect(() => { scrollTop(); }, [i, finished]);
  useEffect(() => () => stop(), []);
  const left = items.slice(i).filter(isQuiz).length;
  const mins = () => Math.max(1, Math.round((Date.now() - t0.current) / 60000));
  const next = () => {
    setFb(null); stop();
    if (i + 1 >= items.length) {
      act.minutes(mins());
      const [ok, bad] = progOf(getDemo()).marks?.[day.n] ?? [0, 0]; const passed = lessonPassed(ok, bad);
      if (!passed) act.lessonFailed(day.n); else if (day.stage) act.stageDone(day.n); else act.finishLesson(day.n);
      setFinished({ ok, bad, passed }); return;
    }
    act.saveResume(day.n, i + 1); setI(i + 1);
  };
  /** Ulangi pelajaran dari awal setelah gagal. */
  const retry = () => { setFinished(null); setCombo(0); xpRun.current = 0; kata.current = 0; t0.current = Date.now(); setI(0); };
  const answered = (ok: boolean, answer?: string) => {
    act.mark(day.n, ok);
    if (ok) { const c = combo + 1; setCombo(c); const g = c >= 3 ? 15 : 10; xpRun.current += g; act.xp(g); if (c >= 3) sfx.combo(); else sfx.ok(); } else { setCombo(0); sfx.bad(); }
    setFb({ ok, answer });
  };
  const it = items[i];

  if (finished) return <Summary day={day} xp={xpRun.current} min={mins()} words={kata.current} ok={finished.ok} bad={finished.bad} passed={finished.passed} onMap={onExit} onRetry={retry} />;
  if (saved) return (
    <Screen foot={<B onClick={onExit}>{T('Kembali ke Beranda', 'Back to Home')}</B>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="w-full rounded-[28px] bg-[#FFF6DD] p-6">
          <Art n="chest" cls="mx-auto h-24" />
          <h1 className="mt-3 text-2xl font-bold">{T('Kemajuan tersimpan!', 'Progress saved!')}</h1>
          <p className="mt-1 font-semibold text-mint-dark">+{xpRun.current} XP {T('diperoleh', 'earned')}</p>
          <p className="mt-2 text-ink-soft">{T('Lanjutkan besok! 👋', 'Continue tomorrow! 👋')}</p>
        </div>
        <Ch c={day.chars[0]} pose="wave" cls="anim-float mt-6 h-40" />
      </div>
    </Screen>
  );

  const close = () => (i === 0 ? onExit() : setExit(true));
  const top = it.kind === 'radioPlay' ? null : <LessonTop onClose={close} v={i / items.length} combo={combo} />;
  /** maskot kartu menurut tingkat bab (harimau → shiba → burung) */
  const mascot = mascotOf(ctx.week.w);
  let body: ReactNode;
  switch (it.kind) {
    case 'intro': body = <Intro day={day} items={items} resumed={resume > 0} onStart={next} />; break;
    case 'card': body = <CardView c={it} mascot={mascot} onNext={() => { act.learn(it, day.n); if (!it.gram) kata.current++; next(); }} />; break;
    case 'cards': body = <CardPageView p={it} mascot={mascot} onNext={() => { it.cards.forEach((c) => act.learn(c, day.n)); kata.current += it.cards.length; next(); }} />; break;
    case 'scene': body = <SceneView sc={it} onNext={next} />; break;
    case 'speak': body = <SpeakView sp={it} onDone={(sc) => { if (sc !== null) act.mark(day.n, sc >= SPEAK_OK); if (sc !== null && sc >= SPEAK_OK) { const g = 10; xpRun.current += g; act.xp(g); sfx.ok(); } next(); }} />; break;
    case 'info': body = <InfoView inf={it} onNext={next} />; break;
    case 'radioPlay': body = <RadioView title={it.radio.title} lines={it.radio.lines} onNext={next} label={s.track === 'life' ? 'Radio Korea' : 'Radio TOPIK'} />; break;
    case 'choice': body = <ChoiceView q={it} mascot={mascot} radio={'radio' in it ? it.radio : undefined} onAnswer={(ok) => answered(ok, optText(it.options[it.answer], lang))} />; break;
    case 'build': body = <BuildView b={it} onAnswer={(ok) => answered(ok, it.result)} />; break;
    case 'match': body = <MatchView m={it} onAnswer={(ok) => answered(ok)} />; break;
  }
  return (
    <Screen top={top}>
      <div key={i} className="rise flex flex-1 flex-col">{body}</div>
      {fb && (
        <Feedback ok={fb.ok} c={day.chars[0]} listen={it.kind === 'choice' && (!!it.audio || 'radio' in it)} title={fb.ok && combo >= 3 ? T('Hebat!', 'Awesome!') : undefined} onNext={next}>
          {fb.ok ? <p className="font-semibold text-mint-dark">+{combo >= 3 ? 15 : 10} XP {combo >= 3 && <span className="ml-1 text-peach-dark">🔥 {combo} Combo!</span>}</p>
            : fb.answer && <p className="mt-1 text-[15px]">{T('Jawaban: ', 'Answer: ')}<b className="kr">{fb.answer}</b></p>}
        </Feedback>
      )}
      {exit && (
        <Pop onClose={() => setExit(false)}>
          <Ch c={day.chars[0]} pose="sad" cls="mx-auto h-28" />
          <h2 className="mt-2 text-xl font-bold">{T('Mau berhenti sekarang? 😢', 'Stop now? 😢')}</h2>
          {left > 0 && <p className="mt-1 font-semibold text-peach-dark">{T(`Sisa ${left} soal lagi!`, `Only ${left} questions left!`)}</p>}
          <p className="mt-1 text-sm text-ink-soft">{T('Kemajuanmu disimpan.', 'Your progress is saved.')}</p>
          <B cls="mt-5" onClick={() => setExit(false)}>{T('Lanjutkan Belajar', 'Keep learning')}</B>
          <B cls="mt-2" v="line" onClick={() => { stop(); act.minutes(mins()); setExit(false); setSaved(true); }}>{T('Keluar Saja', 'Quit for now')}</B>
        </Pop>
      )}
    </Screen>
  );
}
