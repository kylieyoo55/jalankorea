// Kartu kata / pola tata bahasa: bunyi, arti, contoh, simpan ♥.
import { useEffect } from 'react';
import type { Card } from '../../../data/types';
import { act } from '../../../state/store';
import { AudioBtn, B, Ch, I } from '../../../ui';
import { say, useText } from '../../shared';

export default function CardView({ c, onNext }: { c: Card; onNext: () => void }) {
  const { s, T, t } = useText();
  useEffect(() => { say(c.say ?? c.ko); }, [c]);
  return (
    <>
      <div className="flex flex-1 flex-col items-center pt-4 text-center">
        {c.gram && <p className="mb-1 rounded-full bg-lav-soft px-3 py-1 text-xs font-bold text-lav-dark">{T('Pola kalimat', 'Grammar pattern')}</p>}
        <h1 className={`kr font-bold leading-tight ${c.ko.length > 8 ? 'text-[32px]' : 'text-[46px]'}`}>{c.ko}</h1>
        <p className="mt-1 text-lg font-medium text-ink-soft">({t(c.m)}){c.rom && <span className="ml-2 text-sm text-ink-mute">[{c.rom}]</span>}</p>
        <div className="relative mt-6 flex h-44 w-full items-center justify-center rounded-[28px] bg-white shadow-card">
          <span className="text-[88px] leading-none" aria-hidden="true">{c.art}</span>
          {c.char && <Ch c={c.char} cls="anim-float absolute -bottom-3 right-2 h-24" />}
          {!c.gram && <button onClick={() => act.fav(c.ko)} aria-label="Favorit" aria-pressed={!!s.fav[c.ko]} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-peach-dark"><I.heart fill={!!s.fav[c.ko]} /></button>}
        </div>
        {c.ex && (
          <button onClick={() => say(c.ex!.ko)} className="mt-4 w-full rounded-2xl border border-line bg-white px-4 py-3 text-left">
            <span className="kr block text-[16px]">{c.ex.ko}</span><span className="block text-sm text-ink-mute">{t(c.ex.m)}</span>
          </button>
        )}
        <div className="mt-6"><AudioBtn big onClick={() => say(c.say ?? c.ko)} /></div>
      </div>
      <B onClick={onNext}>{T('Lanjut', 'Continue')}</B>
    </>
  );
}
