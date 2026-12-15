// Satu episode: ① drama (radio) → ② ungkapan buku vs. nyata → ③ roleplay → selesai.
import { useEffect, useMemo, useState } from 'react';
import { stop } from '../../../lib/speech';
import { episode } from '../../data/situations';
import { L } from '../../data/types';
import { act } from '../../state/store';
import { shuffleChoice } from '../../state/random';
import { optText } from '../../state/text';
import { sfx } from '../../sound/sfx';
import { B, Ch, Confetti, I, Screen, scrollTop } from '../../ui';
import Feedback from '../lesson/Feedback';
import LessonTop from '../lesson/LessonTop';
import ChoiceView from '../lesson/steps/ChoiceView';
import RadioView from '../lesson/steps/RadioView';
import { Missing } from '../Loading';
import { say, useText } from '../shared';

export default function EpisodePlayer({ no, onExit }: { no: number; onExit: () => void }) {
  const { s, lang, T, t } = useText(); const e = episode(no);
  const plays = useMemo(() => (e ? e.play.map((q) => shuffleChoice(q)) : []), [e]);
  const [step, setStep] = useState(0); const [fb, setFb] = useState<null | boolean>(null); const [ok, setOk] = useState(0);
  useEffect(() => { scrollTop(); }, [step]);
  useEffect(() => () => stop(), []);
  if (!e) return <Missing onBack={onExit} />;
  const lines = e.lines.map(([who, ko, id, en]) => ({ who, ko, tr: L(id, en) }));
  const total = 2 + plays.length;
  const c = s.avatar;

  if (step === 0) return (
    <Screen><RadioView title={e.title} lines={lines} label={`#${no} · ${T('Situasi Nyata', 'Real-Life Korean')}`} nextLabel={T('Bedah ungkapan', 'Break down the phrases')} onNext={() => setStep(1)} /></Screen>
  );
  if (step === 1) return (
    <Screen top={<LessonTop onClose={onExit} v={1 / total} right={<span />} />} foot={<B onClick={() => setStep(2)}>{T('Latihan roleplay', 'Roleplay practice')}</B>}>
      <h1 className="pt-2 text-center text-[22px] font-bold">{T('Buku vs. nyata', 'Textbook vs. real')}</h1>
      <p className="text-center text-sm text-ink-soft">{T('Cara orang Korea benar-benar bicara', 'How Koreans actually say it')}</p>
      <div className="mt-4 space-y-3">{e.expr.map((x, k) => (
        <div key={k} className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs font-bold uppercase text-ink-mute">📘 {T('Buku', 'Textbook')}</p>
          <p className="kr text-ink-soft line-through decoration-ink-mute/40">{x.book}</p>
          <p className="mt-2 text-xs font-bold uppercase text-mint-dark">💬 {T('Nyata', 'Real')}</p>
          <button onClick={() => say(x.real)} className="kr flex items-center gap-2 text-left text-lg font-bold">{x.real}<I.volume cls="h-5 w-5 shrink-0 text-mint-dark" /></button>
          <p className="mt-1 text-sm">{t(x.m)}</p>
          {x.note && <p className="mt-2 rounded-xl bg-lav-soft px-3 py-2 text-xs">💡 {t(x.note)}</p>}
        </div>
      ))}</div>
    </Screen>
  );
  const k = step - 2;
  if (k >= plays.length) return (
    <Screen foot={<B onClick={onExit}>{T('Selesai', 'Done')}</B>}>
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <Confetti />
        <Ch c={c} pose="cheer" cls="anim-pop h-44" />
        <h1 className="mt-3 text-2xl font-bold">{T(`Episode #${no} selesai!`, `Episode #${no} done!`)}</h1>
        <p className="text-ink-soft">{ok}/{plays.length} {T('roleplay benar', 'roleplays correct')} · +{10 + ok * 5} XP</p>
        <p className="mt-3 rounded-2xl bg-lav-soft px-4 py-3 text-sm">{T('Soal roleplay episode ini akan muncul di ujian harian berikutnya.', "This episode's roleplay will appear in your next daily tests.")}</p>
      </div>
    </Screen>
  );
  const q = plays[k];
  return (
    <Screen top={<LessonTop onClose={onExit} v={step / total} right={<span />} />}>
      <div key={k} className="rise flex flex-1 flex-col"><ChoiceView q={q} onAnswer={(r) => { if (r) { setOk(ok + 1); sfx.ok(); } else sfx.bad(); setFb(r); }} /></div>
      {fb !== null && <Feedback ok={fb} c={c} onNext={() => { setFb(null); stop(); if (k + 1 >= plays.length) { act.episodeDone(no); act.xp(10 + (ok) * 5); sfx.win(); } setStep(step + 1); }}>
        {!fb && <p className="mt-1">{T('Jawaban: ', 'Answer: ')}<b className="kr">{optText(q.options[q.answer], lang)}</b></p>}
        {q.explain && <p className="mt-1 text-sm">{t(q.explain)}</p>}
      </Feedback>}
    </Screen>
  );
}
