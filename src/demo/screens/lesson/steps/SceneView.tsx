// Foto situasi + kalimat bersuara. dialog = percakapan dua tokoh (단계 3 상황극).
// Gambar latar diambil dari scene.bg: ganti path itu dengan gambar sendiri bila sudah ada.
import { useEffect, useState } from 'react';
import { CHAR_NAME, CHAR_VOICE, NPC, isNpc } from '../../../data/characters';
import type { Scene, Speaker } from '../../../data/types';
import { B, I, SpeakerPic } from '../../../ui';
import { say, useText } from '../../shared';
import { playLines, stopLines } from '../radioPlayer';

export default function SceneView({ sc, onNext }: { sc: Scene; onNext: () => void }) {
  const { T, t } = useText();
  const [line, setLine] = useState(-1); const [showTr, setShowTr] = useState(!sc.dialog);
  useEffect(() => () => stopLines(), []);
  const chars = sc.chars ?? [];
  const lines = sc.lines.map((l) => ({ ...l, who: l.who ?? (chars[0] as Speaker | undefined) ?? 'otter' }));
  const name = (w: Speaker) => (isNpc(w) ? t(NPC[w].name) : CHAR_NAME[w]);
  const playAll = () => playLines(lines, setLine);
  return (
    <>
      <div className="flex flex-1 flex-col pt-2">
        <p className="text-center text-xs font-bold uppercase tracking-wide text-mint-dark">{sc.dialog ? T('Percakapan', 'Role-play') : T('Situasi', 'Situation')}</p>
        <h1 className="text-center text-[20px] font-bold leading-snug">{t(sc.title)}</h1>
        <div className="relative mt-3 flex h-48 items-end justify-center gap-1 overflow-hidden rounded-[28px] bg-cream bg-cover bg-center shadow-card" style={{ backgroundImage: `url(${sc.bg})` }}>
          {chars.slice(0, 2).map((c) => <SpeakerPic key={c} who={c} cls={`h-32 w-32 transition ${lines[line]?.who === c ? 'anim-float scale-110' : ''}`} />)}
        </div>
        <div className="mt-3 flex gap-2">
          <B v="line" cls="flex-1 !min-h-[44px] text-[15px]" onClick={playAll}><I.play cls="h-4 w-4" />{T('Putar semua', 'Play all')}</B>
          <B v="line" cls="flex-1 !min-h-[44px] text-[15px]" onClick={() => setShowTr(!showTr)}>{showTr ? T('Sembunyikan arti', 'Hide meaning') : T('Lihat arti', 'Show meaning')}</B>
        </div>
        <div className="mt-3 space-y-2">
          {lines.map((l, i) => {
            const left = !sc.dialog || l.who === chars[0];
            return (
              <button key={i} onClick={() => { stopLines(); setLine(i); say(l.ko, CHAR_VOICE[l.who]); }}
                className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 text-left shadow-card transition ${sc.dialog ? (left ? 'mr-8 w-[calc(100%-2rem)] bg-white' : 'ml-8 w-[calc(100%-2rem)] bg-mint-soft') : 'w-full bg-white'} ${line === i ? 'ring-2 ring-mint' : ''}`}>
                <span className="min-w-0 flex-1">
                  {sc.dialog && <span className="block text-[11px] font-bold text-ink-mute">{name(l.who)}</span>}
                  <span className="kr block text-[17px] leading-snug">{l.ko}</span>
                  {showTr && <span className="block text-[13px] text-ink-mute">{t(l.tr)}</span>}
                </span>
                <I.volume cls="h-5 w-5 shrink-0 text-mint-dark" />
              </button>
            );
          })}
        </div>
      </div>
      <B cls="mt-5" onClick={() => { stopLines(); onNext(); }}>{T('Jawab pertanyaan', 'Answer the questions')}</B>
    </>
  );
}
