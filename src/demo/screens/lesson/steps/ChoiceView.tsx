// Pilihan ganda (dipakai di pelajaran, ujian, latihan, dan situasi).
// exam = jangan tunjukkan benar/salah langsung di tombol.
import { useEffect, useState } from 'react';
import type { Choice, Radio } from '../../../data/types';
import { optText } from '../../../state/text';
import { AudioBtn, Emo, I } from '../../../ui';
import { say, useText } from '../../shared';
import { playLines } from '../radioPlayer';

export default function ChoiceView({ q, onAnswer, exam, radio }: { q: Choice; onAnswer: (ok: boolean, picked: number) => void; exam?: boolean; radio?: Radio }) {
  const { lang, T, t } = useText();
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { setPicked(null); }, [q]); // suara hanya diputar saat tombol ditekan
  const choose = (i: number) => { if (picked !== null) return; setPicked(i); setTimeout(() => onAnswer(i === q.answer, i), exam ? 350 : 0); };
  const st = (i: number) => {
    if (picked === null) return 'border-line bg-white';
    if (exam) return i === picked ? 'border-mint bg-mint-soft' : 'border-line bg-white opacity-60';
    return i === q.answer ? 'border-mint bg-mint-soft text-mint-dark' : i === picked ? 'anim-shake border-peach-dark bg-peach-soft text-peach-dark' : 'border-line bg-white opacity-50';
  };
  const hasArt = q.grid && q.options.every((o) => o.art);
  return (
    <div className="flex flex-1 flex-col pt-3">
      {radio && <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-peach-dark"><span className="rounded bg-peach-dark px-1.5 py-0.5 text-white">ON AIR</span> Radio TOPIK</p>}
      <h1 className="text-center text-[20px] font-bold leading-snug">{t(q.prompt)}</h1>
      {q.ko && <p className={`kr mt-3 text-center font-bold ${q.ko.length > 10 ? 'text-[24px]' : 'text-[40px]'}`}>{q.ko}</p>}
      {q.art && <p className="mt-3 flex justify-center"><Emo art={q.art} ko={q.ko} size={64} /></p>}
      {q.audio && <div className="mt-5"><AudioBtn big onClick={() => say(q.audio!)} label={T('Putar suara', 'Play audio')} /></div>}
      {radio && !q.audio && <button onClick={() => playLines(radio.lines)} className="mx-auto mt-3 flex min-h-[40px] items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white"><I.volume cls="h-4 w-4" />{T('Dengar lagi', 'Listen again')}</button>}
      <div className={`mt-6 ${hasArt ? 'grid grid-cols-2 gap-3' : 'space-y-3'}`}>
        {q.options.map((o, i) => hasArt ? (
          <button key={i} onClick={() => choose(i)} className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl border-2 ${st(i)}`}>
            <Emo art={o.art} ko={typeof o.t === 'string' ? o.t : undefined} size={56} /><span className="text-sm font-semibold">{optText(o, lang)}</span>
          </button>
        ) : (
          <button key={i} onClick={() => choose(i)} className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[17px] font-semibold ${st(i)} ${typeof o.t === 'string' ? 'kr' : ''}`}>
            {o.art && <Emo art={o.art} ko={typeof o.t === 'string' ? o.t : undefined} size={26} />}<span className="flex-1">{optText(o, lang)}</span>
            {!exam && picked !== null && i === q.answer && <I.check cls="h-5 w-5" />}
          </button>
        ))}
      </div>
    </div>
  );
}
