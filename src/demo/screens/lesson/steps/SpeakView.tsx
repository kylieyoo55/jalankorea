// 단계 5 발음 연습: dengar contoh → tekan 🎤 → ucapkan → nilai kemiripan (pengenalan suara perangkat, gratis).
import { useEffect, useState } from 'react';
import { listenOnce, recognitionSupported, stopListening } from '../../../../lib/recognize';
import type { Speak } from '../../../data/types';
import { AudioBtn, B, Ring } from '../../../ui';
import { say, useText } from '../../shared';

/** Nilai minimal dianggap "bagus". */
export const SPEAK_OK = 0.7;

export default function SpeakView({ sp, onDone }: { sp: Speak; onDone: (score: number | null) => void }) {
  const { T, t } = useText();
  const supported = recognitionSupported();
  const [state, setState] = useState<'idle' | 'listening' | 'done' | 'error'>('idle');
  const [res, setRes] = useState<{ text: string; score: number } | null>(null);
  const [best, setBest] = useState<number | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => () => stopListening(), []);
  const rec = () => {
    setState('listening'); setErr('');
    listenOnce(sp.ko).then((r) => { setRes(r); setBest((b) => Math.max(b ?? 0, r.score)); setState('done'); })
      .catch((e: Error) => { setErr(e.message); setState('error'); });
  };
  const pct = res ? Math.round(res.score * 100) : 0;
  const verdict = !res ? '' : res.score >= 0.9 ? T('Sempurna! 🎉', 'Perfect! 🎉') : res.score >= SPEAK_OK ? T('Bagus! 👍', 'Good! 👍') : res.score >= 0.4 ? T('Hampir! Coba lagi.', 'Almost! Try again.') : T('Belum tepat. Dengar contoh lalu coba lagi.', 'Not yet. Listen and try again.');
  return (
    <>
      <div className="flex flex-1 flex-col items-center pt-3 text-center">
        <p className="rounded-full bg-lav-soft px-3 py-1 text-xs font-bold text-lav-dark">{T('Ucapkan kalimat ini', 'Say this sentence')}</p>
        <h1 className={`kr mt-4 font-bold leading-snug ${sp.ko.length > 14 ? 'text-[24px]' : 'text-[30px]'}`}>{sp.ko}</h1>
        <p className="mt-1 text-ink-soft">{t(sp.tr)}</p>
        <div className="mt-5"><AudioBtn onClick={() => say(sp.ko)} label={T('Dengar contoh', 'Hear example')} /></div>
        <p className="mt-1 text-xs text-ink-mute">{T('Dengar contoh', 'Hear the example')}</p>

        {supported ? <>
          <button onClick={state === 'listening' ? undefined : rec} aria-label={T('Rekam suara', 'Record')}
            className={`mt-6 flex h-24 w-24 items-center justify-center rounded-full text-4xl text-white shadow-[0_5px_0_#C9603F] transition active:translate-y-[2px] ${state === 'listening' ? 'anim-float bg-peach-dark ring-8 ring-peach-soft' : 'bg-peach-dark'}`}>🎤</button>
          <p className="mt-2 text-sm font-semibold text-ink-soft">{state === 'listening' ? T('Mendengarkan… bicara sekarang', 'Listening… speak now') : T('Tekan lalu ucapkan', 'Tap, then speak')}</p>
          {state === 'done' && res && (
            <div className="anim-pop mt-4 flex w-full items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-card">
              <Ring v={res.score} size={72} color={res.score >= SPEAK_OK ? '#48BCA2' : '#EE7D5C'}><b className="text-lg">{pct}%</b></Ring>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{verdict}</p>
                <p className="text-xs text-ink-mute">{T('Yang terdengar:', 'We heard:')}</p>
                <p className="kr truncate">{res.text || '—'}</p>
              </div>
            </div>
          )}
          {state === 'error' && <p className="mt-4 rounded-2xl bg-peach-soft px-4 py-3 text-sm">{err === 'not-allowed' || err === 'service-not-allowed' ? T('Izinkan mikrofon di pengaturan browser, lalu coba lagi.', 'Allow the microphone in your browser settings, then try again.') : T('Suara tidak terdengar. Coba lagi lebih dekat ke mikrofon.', 'We didn’t catch that. Try again closer to the mic.')}</p>}
        </> : (
          <p className="mt-6 rounded-2xl bg-cream px-4 py-3 text-sm">{T('Perangkat/browser ini belum mendukung pengenalan suara (coba Chrome). Dengarkan contoh, lalu ucapkan dengan keras.', 'This device/browser doesn’t support speech recognition (try Chrome). Listen, then say it out loud.')}</p>
        )}
      </div>
      <div className="mt-5 space-y-2">
        <B onClick={() => { stopListening(); onDone(supported ? best : null); }} disabled={supported && state === 'listening'}>{T('Lanjut', 'Continue')}</B>
      </div>
    </>
  );
}
