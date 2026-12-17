// Kartu kata / pola tata bahasa: maskot mengintip di atas kartu, bunyi, arti, contoh, simpan ♥.
import type { Card, Char } from '../../../data/types';
import { act } from '../../../state/store';
import { B, Emo, I } from '../../../ui';
import { say, useText } from '../../shared';
import { CardHead, Peek } from './Peek';

export default function CardView({ c, mascot, onNext }: { c: Card; mascot: Char; onNext: () => void }) {
  const { s, T, t } = useText();
  return (
    <>
      <div className="flex flex-1 flex-col pt-1">
        <Peek c={mascot}>
          <div className="flex items-center justify-between">
            <CardHead tag={c.gram ? T('POLA KALIMAT', 'GRAMMAR PATTERN') : T('KATA BARU', 'NEW WORD')} />
            {!c.gram && <button onClick={() => act.fav(c.ko)} aria-label="Favorit" aria-pressed={!!s.fav[c.ko]} className="flex h-8 w-8 items-center justify-center text-peach-dark"><I.heart fill={!!s.fav[c.ko]} /></button>}
          </div>
          <button onClick={() => say(c.say ?? c.ko)} className="mt-3 flex w-full items-center gap-2 text-left" aria-label={T('Putar suara', 'Play audio')}>
            <span className={`kr flex-1 font-bold leading-tight ${c.ko.length > 8 ? 'text-[30px]' : 'text-[40px]'}`}>{c.ko}</span>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint text-white shadow-[0_3px_0_#2F9A83]"><I.volume cls="h-5 w-5" /></span>
          </button>
          <p className="mt-1 text-[15px] text-ink-soft">{c.rom && <span className="text-ink-mute">/{c.rom}/ · </span>}{t(c.m)}</p>
          {c.art && <div className="mt-4 flex h-32 items-center justify-center rounded-2xl bg-cream"><Emo art={c.art} ko={c.ko} size={72} /></div>}
        </Peek>
        {c.ex && (
          <button onClick={() => say(c.ex!.ko)} className="mt-4 flex w-full items-center gap-3 rounded-2xl border-2 border-line bg-white px-4 py-3 text-left">
            <span className="flex-1"><span className="kr block text-[16px] font-semibold">{c.ex.ko}</span><span className="block text-sm text-ink-mute">{t(c.ex.m)}</span></span>
            <I.volume cls="h-5 w-5 shrink-0 text-ink-mute" />
          </button>
        )}
      </div>
      <B cls="mt-5" onClick={onNext}>{T('Lanjut', 'Continue')}</B>
    </>
  );
}
