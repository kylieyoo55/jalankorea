// Satu soal Tryout: bacaan atau audio (maks. 2 kali putar), lalu 4 pilihan bernomor.
import { useEffect } from 'react';
import type { MockQ } from '../../data/mock';
import { say, useText } from '../shared';

const NUM = ['①', '②', '③', '④'];
export const MAX_PLAYS = 2;

export default function MockQuestion({ q, no, picked, onPick, plays, onPlay, reveal }: { q: MockQ; no: number; picked?: number; onPick: (i: number) => void; plays: number; onPlay: () => void; reveal?: boolean }) {
  const { T, t } = useText();
  useEffect(() => { if (q.audio && plays === 0 && !reveal) { onPlay(); say(q.audio); } }, [q.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const st = (i: number) => {
    if (reveal && picked !== undefined) return i === q.answer ? 'border-mint bg-mint-soft text-mint-dark' : i === picked ? 'border-peach-dark bg-peach-soft text-peach-dark' : 'border-line bg-white opacity-60';
    return i === picked ? 'border-mint bg-mint-soft' : 'border-line bg-white';
  };
  return (
    <div className="flex flex-1 flex-col pt-2">
      <p className="text-[17px] font-bold leading-snug"><span className="mr-1 text-mint-dark">{no}.</span>{t(q.prompt)}</p>
      {q.passage && <div className="kr mt-3 whitespace-pre-line rounded-2xl border border-line bg-white p-4 text-[16px] leading-relaxed">{q.passage}</div>}
      {q.audio && (
        <button disabled={plays >= MAX_PLAYS && !reveal} onClick={() => { if (!reveal) onPlay(); say(q.audio!); }} className="mx-auto mt-4 flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-5 font-semibold text-white disabled:opacity-40">
          🔊 {reveal ? T('Dengar', 'Listen') : `${T('Putar', 'Play')} (${Math.max(0, MAX_PLAYS - plays)}/${MAX_PLAYS})`}
        </button>
      )}
      {reveal && q.audio && <p className="kr mt-2 rounded-xl bg-cream px-3 py-2 text-sm text-ink-soft">{q.audio}</p>}
      <div className="mt-4 space-y-2.5">
        {q.options.map((o, i) => (
          <button key={i} disabled={reveal} onClick={() => onPick(i)} className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-[16px] font-semibold ${st(i)}`}>
            <span className="text-lg">{NUM[i]}</span><span className={`flex-1 ${typeof o === 'string' ? 'kr' : ''}`}>{t(o)}</span>
          </button>
        ))}
      </div>
      {reveal && q.explain && <p className="mt-3 rounded-2xl bg-lav-soft px-4 py-3 text-sm">💡 {t(q.explain)}</p>}
    </div>
  );
}
