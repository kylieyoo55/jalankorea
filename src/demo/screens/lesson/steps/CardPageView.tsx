// Halaman kartu kata: 3 kata dalam satu kartu, maskot mengintip di atasnya.
import type { CardPage, Char } from '../../../data/types';
import { act } from '../../../state/store';
import { B, Emo, I } from '../../../ui';
import { say, useText } from '../../shared';
import { CardHead, Peek } from './Peek';

export default function CardPageView({ p, mascot, onNext }: { p: CardPage; mascot: Char; onNext: () => void }) {
  const { s, T, t } = useText();
  return (
    <>
      <div className="flex flex-1 flex-col pt-1">
        <Peek c={mascot}>
          <CardHead tag={T('KATA BARU', 'NEW WORDS')} badge={p.cards.length} />
          <h1 className="mt-3 text-[19px] font-bold leading-snug">{t(p.title)}</h1>
          <p className="text-sm text-ink-mute">{T('Sentuh kata untuk mendengar', 'Tap a word to hear it')}</p>
          <div className="mt-3 divide-y divide-line">
            {p.cards.map((c) => (
              <div key={c.ko} className="flex items-center gap-3 py-3">
                <button onClick={() => say(c.say ?? c.ko)} className="flex flex-1 items-center gap-3 text-left" aria-label={`${c.ko}: ${t(c.m)}`}>
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-cream"><Emo art={c.art} ko={c.ko} size={34} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5"><span className="kr text-[24px] font-bold leading-tight">{c.ko}</span><I.volume cls="h-5 w-5 shrink-0 text-ink-mute" /></span>
                    <span className="block text-[14px] text-ink-soft">{c.rom && <span className="text-ink-mute">/{c.rom}/ · </span>}{t(c.m)}</span>
                  </span>
                </button>
                <button onClick={() => act.fav(c.ko)} aria-label="Favorit" aria-pressed={!!s.fav[c.ko]} className="flex h-10 w-8 items-center justify-center text-peach-dark"><I.heart fill={!!s.fav[c.ko]} /></button>
              </div>
            ))}
          </div>
        </Peek>
      </div>
      <B cls="mt-5" onClick={onNext}>{T('Lanjut', 'Continue')}</B>
    </>
  );
}
