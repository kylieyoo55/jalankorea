// Latihan 10 soal dari kata yang sudah dipelajari (dengan umpan balik).
import { useEffect, useMemo, useState } from 'react';
import { stop } from '../../../lib/speech';
import type { Choice } from '../../data/types';
import { act } from '../../state/store';
import { shuffle } from '../../state/random';
import { sfx } from '../../sound/sfx';
import { B, Ch, Screen } from '../../ui';
import Feedback from '../lesson/Feedback';
import LessonTop from '../lesson/LessonTop';
import ChoiceView from '../lesson/steps/ChoiceView';
import { useText } from '../shared';

export default function Practice({ onExit }: { onExit: () => void }) {
  const { s, T, t } = useText();
  const qs = useMemo<Choice[]>(() => {
    const all = Object.entries(s.words);
    return shuffle(all).slice(0, 10).map(([ko, w], k) => {
      const others = shuffle(all.filter(([o, x]) => o !== ko && x.m.id !== w.m.id)).slice(0, 3);
      const opts = shuffle([{ t: w.m, art: w.art }, ...others.map(([, o]) => ({ t: o.m, art: o.art }))]);
      const listen = k % 2 === 1;
      return { kind: 'choice', prompt: listen ? { id: 'Dengar & pilih artinya', en: 'Listen & pick the meaning' } : { id: `Apa arti "${ko}"?`, en: `What does "${ko}" mean?` }, ko: listen ? undefined : ko, audio: listen ? ko : undefined, options: opts, answer: opts.findIndex((o) => o.t === w.m) };
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0); const [fb, setFb] = useState<null | boolean>(null); const [ok, setOk] = useState(0);
  useEffect(() => () => stop(), []);
  if (i >= qs.length) return (
    <Screen foot={<B onClick={onExit}>{T('Selesai', 'Done')}</B>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center"><Ch c={s.avatar} pose={ok >= 7 ? 'cheer' : 'thumbs'} cls="anim-pop h-40" /><h1 className="mt-3 text-2xl font-bold">{ok}/{qs.length} {T('benar', 'correct')}</h1><p className="text-ink-soft">{T('Latihan selesai. Terus ulangi ya!', 'Practice done. Keep reviewing!')}</p></div>
    </Screen>
  );
  const q = qs[i];
  return (
    <Screen top={<LessonTop onClose={onExit} v={i / qs.length} />}>
      <div key={i} className="rise flex flex-1 flex-col"><ChoiceView q={q} onAnswer={(r) => { if (r) { setOk(ok + 1); act.xp(5); sfx.ok(); } else sfx.bad(); setFb(r); }} /></div>
      {fb !== null && <Feedback ok={fb} c={s.avatar} title={fb ? T('Benar! +5 XP', 'Correct! +5 XP') : undefined} onNext={() => { setFb(null); stop(); setI(i + 1); }}>
        {!fb && <p className="mt-1">{T('Jawaban: ', 'Answer: ')}<b>{t(q.options[q.answer].t)}</b></p>}
      </Feedback>}
    </Screen>
  );
}
