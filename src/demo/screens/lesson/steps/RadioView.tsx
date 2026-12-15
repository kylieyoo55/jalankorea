// Radio TOPIK: dengar percakapan (layar gelap "ON AIR"), lalu jawab pertanyaan.
import { useEffect, useState } from 'react';
import { CHAR_NAME, NPC, isNpc } from '../../../data/characters';
import type { L, Speaker } from '../../../data/types';
import { Art, B, I, SpeakerPic } from '../../../ui';
import { useText } from '../../shared';
import { playLines, stopLines } from '../radioPlayer';

export interface RadioLine { who: Speaker; ko: string; tr: L }

export default function RadioView({ title, lines, onNext, nextLabel, label = 'Radio TOPIK' }: { title: L; lines: RadioLine[]; onNext: () => void; nextLabel?: string; label?: string }) {
  const { T, t } = useText();
  const [line, setLine] = useState(-1); const [played, setPlayed] = useState(false); const [showTr, setShowTr] = useState(false);
  const play = () => { setPlayed(false); playLines(lines, setLine, () => setPlayed(true)); };
  useEffect(() => () => stopLines(), []);
  const who = (w: Speaker) => (isNpc(w) ? t(NPC[w].name) : CHAR_NAME[w]);
  const speakers = [...new Set(lines.map((l) => l.who))].slice(0, 2);
  return (
    <div className="-mx-5 -mb-5 flex min-h-full flex-1 flex-col bg-[#242528] px-5 pb-5 pt-3 text-white">
      <div className="text-center">
        <span className="inline-block rounded-lg bg-[#E5484D] px-4 py-1.5 text-2xl font-black tracking-wider shadow-[0_0_24px_rgba(229,72,77,.55)]">ON AIR</span>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-[.2em] text-white/60"><Art n="listen" cls="h-6 w-6" />{label}</p>
        <h1 className="mt-1 text-lg font-bold">{t(title)}</h1>
      </div>
      <div className="mt-5 flex items-end justify-center gap-2">{speakers.map((c) => <SpeakerPic key={c} who={c} cls={`h-28 w-28 transition ${lines[line]?.who === c ? 'scale-110' : line >= 0 ? 'opacity-60' : ''}`} />)}</div>
      <div className="mt-3 flex h-10 items-center justify-center gap-1" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => <span key={i} className="w-1 rounded-full bg-mint" style={{ height: line >= 0 ? `${20 + ((i * 53) % 80)}%` : '12%', animation: line >= 0 ? `wave ${0.5 + (i % 5) * 0.12}s ${(i % 7) * 0.05}s ease-in-out infinite alternate` : undefined }} />)}
      </div>
      <div className="mt-4 flex-1 space-y-2">
        {lines.map((l, i) => (line >= i || played) && (
          <div key={i} className={`anim-pop rounded-2xl px-4 py-2.5 ${l.who === speakers[0] ? 'mr-8 bg-white/10' : 'ml-8 bg-mint/25'}`}>
            <p className="text-[11px] font-bold text-white/60">{who(l.who)}</p>
            <p className="kr text-[16px]">{l.ko}</p>
            {showTr && <p className="text-[13px] text-white/70">{t(l.tr)}</p>}
          </div>
        ))}
        {line < 0 && !played && <p className="pt-6 text-center text-sm text-white/70">{T('Dengarkan percakapannya, lalu jawab pertanyaan.', 'Listen to the conversation, then answer the questions.')}</p>}
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex gap-3">
          <B v="dark" onClick={play} cls="flex-1"><I.play cls="h-5 w-5" />{played ? T('Putar lagi', 'Replay') : T('Putar', 'Play')}</B>
          <B v="dark" onClick={() => setShowTr(!showTr)} cls="flex-1">{showTr ? T('Sembunyikan arti', 'Hide meaning') : T('Lihat arti', 'Show meaning')}</B>
        </div>
        <B onClick={() => { stopLines(); onNext(); }} disabled={!played}>{nextLabel ?? T('Jawab pertanyaan', 'Answer questions')}</B>
      </div>
    </div>
  );
}
