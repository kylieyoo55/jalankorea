// Pasangkan kata Korea dengan artinya. Lulus bila salah ≤ 1 kali.
import { useMemo, useRef, useState } from 'react';
import type { Match } from '../../../data/types';
import { shuffle } from '../../../state/random';
import { say, useText } from '../../shared';

export default function MatchView({ m, onAnswer }: { m: Match; onAnswer: (ok: boolean) => void }) {
  const { lang, t } = useText();
  const left = useMemo(() => shuffle(m.pairs.map((p, i) => ({ s: p[0], i }))), [m]);
  const right = useMemo(() => shuffle(m.pairs.map((p, i) => ({ s: t(p[1]), i }))), [m, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const [a, setA] = useState<number | null>(null); const [ok, setOk] = useState<number[]>([]); const [bad, setBad] = useState<number | null>(null); const miss = useRef(0);
  const tapR = (i: number) => {
    if (a === null || ok.includes(i)) return;
    if (a === i) { const n = [...ok, i]; setOk(n); say(m.pairs[i][0]); setA(null); if (n.length === m.pairs.length) setTimeout(() => onAnswer(miss.current <= 1), 400); }
    else { miss.current++; setBad(i); setTimeout(() => setBad(null), 400); setA(null); }
  };
  const cell = (on: boolean, done: boolean, wrong: boolean) => `flex min-h-[60px] w-full items-center justify-center rounded-2xl border-2 px-2 text-[16px] font-semibold transition ${done ? 'border-mint bg-mint-soft text-mint-dark opacity-70' : wrong ? 'anim-shake border-peach-dark bg-peach-soft' : on ? 'border-mint bg-white ring-2 ring-mint' : 'border-line bg-white'}`;
  return (
    <div className="flex flex-1 flex-col pt-3">
      <h1 className="text-center text-[20px] font-bold">{t(m.prompt)}</h1>
      <div className="mt-8 grid grid-cols-2 gap-3">
        <div className="space-y-3">{left.map((x) => <button key={x.i} disabled={ok.includes(x.i)} onClick={() => { setA(x.i); say(x.s); }} className={`kr ${cell(a === x.i, ok.includes(x.i), false)}`}>{x.s}</button>)}</div>
        <div className="space-y-3">{right.map((x) => <button key={x.i} disabled={ok.includes(x.i)} onClick={() => tapR(x.i)} className={cell(false, ok.includes(x.i), bad === x.i)}>{x.s}</button>)}</div>
      </div>
    </div>
  );
}
