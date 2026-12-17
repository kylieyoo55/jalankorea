// Pilihan ganda (dipakai di pelajaran, ujian, latihan, dan situasi).
// exam = jangan tunjukkan benar/salah langsung di tombol.
import { useEffect, useState } from 'react';
import type { Char, Choice, Radio } from '../../../data/types';
import { optText } from '../../../state/text';
import { AudioBtn, Emo, I } from '../../../ui';
import { say, useText } from '../../shared';
import { playLines } from '../radioPlayer';
import { CardHead, Peek } from './Peek';

/** Soal pilihan; lines = percakapan (diputar per tokoh dengan suara masing-masing). */
type Q = Choice & { lines?: Radio['lines'] };
const listen = (q: Q) => (q.lines?.length ? playLines(q.lines) : say(q.audio!));

export default function ChoiceView({ q, onAnswer, exam, radio, mascot, num }: { q: Q; onAnswer: (ok: boolean, picked: number) => void; exam?: boolean; radio?: Radio; mascot?: Char; num?: number }) {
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
  if (mascot && !hasArt && !radio) return <CardChoice q={q} mascot={mascot} num={num} picked={picked} choose={choose} exam={exam} />;
  return (
    <div className="flex flex-1 flex-col pt-3">
      {radio && <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-peach-dark"><span className="rounded bg-peach-dark px-1.5 py-0.5 text-white">ON AIR</span> Radio TOPIK</p>}
      <h1 className="text-center text-[20px] font-bold leading-snug">{t(q.prompt)}</h1>
      {q.ko && <p className={`kr mt-3 text-center font-bold ${q.ko.length > 10 ? 'text-[24px]' : 'text-[40px]'}`}>{q.ko}</p>}
      {q.art && <p className="mt-3 flex justify-center"><Emo art={q.art} ko={q.ko} size={64} /></p>}
      {q.audio && <div className="mt-5"><AudioBtn big onClick={() => listen(q)} label={T('Putar suara', 'Play audio')} /></div>}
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

/** Gaya kartu: maskot mengintip di atas kartu soal, pilihan bernomor di bawahnya. */
function CardChoice({ q, mascot, num, picked, choose, exam }: { q: Q; mascot: Char; num?: number; picked: number | null; choose: (i: number) => void; exam?: boolean }) {
  const { lang, T, t } = useText();
  const tag = q.audio || q.skill === 'listen' ? T('DENGAR & PILIH', 'LISTEN & CHOOSE')
    : q.skill === 'sentence' ? T('ARTI KALIMAT', 'SENTENCE') : T('TERJEMAHKAN KATA', 'TRANSLATE THE WORD');
  const done = (i: number) => picked !== null && !exam && i === q.answer;
  const wrong = (i: number) => picked !== null && !exam && i === picked && i !== q.answer;
  const sel = (i: number) => picked !== null && exam && i === picked;
  return (
    <div className="flex flex-1 flex-col pt-1">
      <Peek c={mascot}>
        <CardHead tag={tag} badge={num} />
        <h1 className="mt-3 text-[19px] font-bold leading-snug">{t(q.prompt)}</h1>
        {q.ko && <div className="mt-2 flex items-center gap-2">
          <p className={`kr flex-1 font-bold leading-tight ${q.ko.length > 10 ? 'text-[24px]' : 'text-[36px]'}`}>{q.ko}</p>
          {q.audio && <button onClick={() => listen(q)} aria-label={T('Putar suara', 'Play audio')} className="text-ink-soft"><I.volume cls="h-7 w-7" /></button>}
        </div>}
        {q.art && <p className="mt-3 flex justify-center"><Emo art={q.art} ko={q.ko} size={64} /></p>}
        {q.audio && !q.ko && <div className="mt-4"><AudioBtn big onClick={() => listen(q)} label={T('Putar suara', 'Play audio')} /></div>}
      </Peek>
      <div className="mt-5 space-y-3">
        {q.options.map((o, i) => (
          <button key={i} onClick={() => choose(i)}
            className={`flex min-h-[58px] w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left text-[17px] font-semibold transition
              ${done(i) || sel(i) ? 'border-mint bg-mint-soft' : wrong(i) ? 'anim-shake border-peach-dark bg-peach-soft' : 'border-line bg-white'}
              ${picked !== null && !done(i) && !wrong(i) && !sel(i) ? 'opacity-50' : ''}`}>
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold
              ${done(i) || sel(i) ? 'bg-mint text-white' : wrong(i) ? 'bg-peach-dark text-white' : 'bg-cream text-ink-mute'}`}>{i + 1}</span>
            {o.art && <Emo art={o.art} ko={typeof o.t === 'string' ? o.t : undefined} size={26} />}
            <span className={`flex-1 ${typeof o.t === 'string' ? 'kr' : ''}`}>{optText(o, lang)}</span>
            {done(i) && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-mint text-white"><I.check cls="h-4 w-4" /></span>}
          </button>
        ))}
      </div>
    </div>
  );
}
