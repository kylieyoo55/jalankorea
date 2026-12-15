// Bintang kesalahan: tiap salah, satu bintang jadi kuning. 4 kuning = ujian berhenti.
export const MAX_WRONG = 4;

export default function Stars({ n }: { n: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${n} / ${MAX_WRONG}`}>{Array.from({ length: MAX_WRONG }, (_, k) => (
      <svg key={k} viewBox="0 0 24 24" className={`h-6 w-6 transition ${k < n ? 'anim-pop' : ''}`} fill={k < n ? '#F7C948' : 'none'} stroke={k < n ? '#E0A800' : '#CFC8BC'} strokeWidth="1.8" strokeLinejoin="round"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z" /></svg>
    ))}</div>
  );
}
