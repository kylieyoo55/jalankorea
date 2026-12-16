// Halaman kartu kata: 3 kata dalam satu layar, tiap kata dengan artinya dan tombol suara.
import type { CardPage } from '../../../data/types';
import { act } from '../../../state/store';
import { B, Emo, I } from '../../../ui';
import { say, useText } from '../../shared';

export default function CardPageView({ p, onNext }: { p: CardPage; onNext: () => void }) {
  const { s, T, t } = useText();
  return (
    <>
      <div className="flex flex-1 flex-col pt-3">
        <h1 className="text-center text-[20px] font-bold">{t(p.title)}</h1>
        <p className="mt-1 text-center text-sm text-ink-mute">{T('Sentuh kartu untuk mendengar', 'Tap a card to hear it')}</p>
        <div className="mt-5 space-y-3">
          {p.cards.map((c) => (
            <div key={c.ko} className="flex items-center gap-3 rounded-[24px] bg-white p-3 shadow-card">
              <button onClick={() => say(c.say ?? c.ko)} className="flex flex-1 items-center gap-3 text-left" aria-label={`${c.ko}: ${t(c.m)}`}>
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-cream"><Emo art={c.art} ko={c.ko} size={38} /></span>
                <span className="min-w-0 flex-1">
                  <span className="kr block text-[26px] font-bold leading-tight">{c.ko}</span>
                  <span className="block text-[15px] text-ink-soft">{t(c.m)}</span>
                </span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint text-white"><I.volume cls="h-5 w-5" /></span>
              </button>
              <button onClick={() => act.fav(c.ko)} aria-label="Favorit" aria-pressed={!!s.fav[c.ko]} className="flex h-10 w-8 items-center justify-center text-peach-dark"><I.heart fill={!!s.fav[c.ko]} /></button>
            </div>
          ))}
        </div>
      </div>
      <B cls="mt-5" onClick={onNext}>{T('Lanjut', 'Continue')}</B>
    </>
  );
}
