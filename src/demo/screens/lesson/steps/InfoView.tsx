// Info budaya / penjelasan singkat.
import type { Info } from '../../../data/types';
import { B, Emo } from '../../../ui';
import { useText } from '../../shared';

export default function InfoView({ inf, onNext }: { inf: Info; onNext: () => void }) {
  const { T, t } = useText();
  return (
    <>
      <div className="flex flex-1 flex-col pt-3">
        <p className="text-center text-xs font-bold uppercase tracking-wide text-lav-dark">{T('Info', 'Info')}</p>
        <h1 className="mt-1 text-center text-[22px] font-bold">{t(inf.title)}</h1>
        <div className="mt-6 flex h-40 items-center justify-center rounded-[28px] bg-lav-soft "><Emo art={inf.art} size={80} /></div>
        <p className="mt-5 whitespace-pre-line rounded-2xl bg-white p-4 text-[15px] leading-relaxed shadow-card">{t(inf.body)}</p>
      </div>
      <B onClick={onNext}>{T('Mengerti', 'Got it')}</B>
    </>
  );
}
