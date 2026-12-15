// Hasil Tryout: nilai, level, rincian per bagian, dan pembahasan soal salah.
import { useState } from 'react';
import { grade, score, type MockQ, type MockSpec } from '../../data/mock';
import { sfx } from '../../sound/sfx';
import { B, Bar, Ch, Confetti, Screen } from '../../ui';
import { useEffect } from 'react';
import { useText } from '../shared';
import MockQuestion from './MockQuestion';

export default function MockResult({ spec, qs, answers, onExit, onRetryWrong }: { spec: MockSpec; qs: MockQ[]; answers: Record<string, number>; onExit: () => void; onRetryWrong: () => void }) {
  const { s, T, t } = useText();
  const correct = qs.filter((q) => answers[q.id] === q.answer).length;
  const sc = score(spec.kind, correct, qs.length); const g = grade(spec.kind, sc);
  const wrong = qs.filter((q) => answers[q.id] !== q.answer);
  const [show, setShow] = useState(false);
  useEffect(() => { if (g.ok) sfx.win(); else sfx.lose(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Screen foot={<div className="space-y-2">{wrong.length > 0 && <B onClick={onRetryWrong}>{T(`Latih yang salah (${wrong.length})`, `Practice mistakes (${wrong.length})`)}</B>}<B v="line" onClick={onExit}>{T('Kembali ke Tryout', 'Back to Tryout')}</B></div>}>
      <div className="relative flex flex-col items-center pt-2 text-center">
        {g.ok && <Confetti />}
        <Ch c={s.avatar} pose={g.ok ? 'cheer' : 'think'} cls="anim-pop h-32" />
        <p className="mt-2 text-sm font-semibold text-ink-soft">{t(spec.title)}</p>
        <p className="text-[56px] font-bold leading-none">{sc}<span className="text-2xl text-ink-mute">/200</span></p>
        <p className={`mt-1 font-bold ${g.ok ? 'text-mint-dark' : 'text-peach-dark'}`}>{t(g.label)}</p>
        <p className="text-sm text-ink-soft">{correct}/{qs.length} {T('benar', 'correct')}</p>
      </div>
      <div className="mt-4 space-y-2">{spec.sections.map((sec) => {
        const all = qs.filter((q) => q.sec === sec.sec); const ok = all.filter((q) => answers[q.id] === q.answer).length;
        return <div key={sec.sec} className="rounded-2xl bg-white p-4 shadow-card"><div className="flex justify-between font-semibold"><span>{t(sec.name)}</span><span>{ok}/{all.length}</span></div><div className="mt-2"><Bar v={all.length ? ok / all.length : 0} h={8} /></div></div>;
      })}</div>
      {wrong.length > 0 && <B v="ghost" cls="mt-3" onClick={() => setShow(!show)}>{show ? T('Sembunyikan pembahasan', 'Hide explanations') : T(`Lihat pembahasan soal salah (${wrong.length})`, `See explanations for mistakes (${wrong.length})`)}</B>}
      {show && <div className="mt-2 space-y-4">{wrong.map((q) => (
        <div key={q.id} className="rounded-[24px] bg-white p-4 shadow-card"><MockQuestion q={q} no={qs.indexOf(q) + 1} picked={answers[q.id]} onPick={() => undefined} plays={0} onPlay={() => undefined} reveal /></div>
      ))}</div>}
    </Screen>
  );
}
