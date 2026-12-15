import { useEffect, useMemo, useRef, useState } from 'react';
import type { AnswerLog, Lang, Question } from '../types';
import { answer as queueAnswer, current, finished, initQueue } from '../lib/queue';
import { getQuestion } from '../lib/data';
import { explain, tr } from '../lib/i18n';
import { speak, stop } from '../lib/speech';
import { Anim, Bar, Btn, ExitConfirm, I, Pill, Sheet } from './Ui';

// S21 Latihan soal: kuis kosakata, latihan, membaca, mendengar, ujian mini, catatan kesalahan,
// ulangan pintar, klinik, dan tes level memakai pemutar ini.
export interface LessonResult { correct: number; firstTry: number; total: number; sec: number; logs: AnswerLog[] }
interface Props {
  title: string;
  questions: Question[];
  lang: Lang;
  /** 'exam': tanpa penjelasan langsung, tanpa soal diulang, suara maksimal 2 kali (seperti ujian asli). */
  mode?: 'lesson' | 'exam';
  onAnswer?: (q: Question, correct: boolean, timeSec: number) => void;
  onComplete: (r: LessonResult) => void;
  onExit: () => void;
}
const MAX_PLAYS = 2;

export default function MicroLessonPlayer({ title, questions, lang, mode = 'lesson', onAnswer, onComplete, onExit }: Props) {
  const t = tr(lang);
  const exam = mode === 'exam';
  const [queue, setQueue] = useState(() => initQueue(questions.map((q) => q.id)));
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [logs, setLogs] = useState<AnswerLog[]>([]);
  const [result, setResult] = useState<LessonResult | null>(null);
  const [confirm, setConfirm] = useState(false);
  const started = useRef(Date.now());
  const qStart = useRef(Date.now());

  const head = current(queue);
  const q = head ? getQuestion(head.id) ?? questions.find((x) => x.id === head.id) : undefined;
  const order = useMemo(() => (q ? [0, 1, 2, 3].sort(() => Math.random() - 0.5) : []), [q?.id, head?.fails]); // eslint-disable-line react-hooks/exhaustive-deps
  const correct = !!q && selected === q.correct;

  useEffect(() => { setSelected(null); setSubmitted(false); setPlays(0); setPlaying(false); qStart.current = Date.now(); stop(); }, [q?.id, head?.fails]);
  useEffect(() => () => stop(), []);

  if (result) {
    const acc = Math.round((result.firstTry / result.total) * 100);
    return (
      <div className="rise mx-auto flex min-h-[100dvh] max-w-xl flex-col items-center bg-cream px-5 text-center" style={{ paddingTop: 'max(2.5rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
        <Anim name={acc >= 60 ? 'trophy' : 'medal'} cls="anim-pop h-32 w-32" />
        <h2 className="mt-4 text-2xl font-bold">{t('Latihan selesai!', 'Lesson complete!')}</h2>
        <p className="mt-1 text-sm text-ink-soft">{title}</p>
        <div className="mt-8 grid w-full grid-cols-3 gap-3">
          <Stat label={t('Benar pertama', 'First try')} value={`${acc}%`} tone="text-mint-dark" />
          <Stat label={t('Soal', 'Questions')} value={`${result.firstTry}/${result.total}`} />
          <Stat label={t('Waktu', 'Time')} value={`${Math.max(1, Math.round(result.sec / 60))} ${t('mnt', 'min')}`} />
        </div>
        <div className="mt-auto w-full pt-8"><Btn onClick={() => onComplete(result)}>{t('Lanjut', 'Continue')}</Btn></div>
      </div>
    );
  }
  if (!q || !head) return null;

  const listening = q.section === 'LISTENING' && !!q.audioText;
  const playsLeft = MAX_PLAYS - plays;
  const limited = exam && listening;
  const optText = (o: Question['options'][number]) => (lang === 'en' && o.textEn ? o.textEn : o.text);

  const play = () => {
    if (playing || (limited && playsLeft <= 0) || !q.audioText) return;
    setPlaying(true);
    if (limited) setPlays((p) => p + 1);
    if (!speak(q.audioText, { url: q.audioUrl, onEnd: () => setPlaying(false) })) setPlaying(false);
  };
  const check = () => {
    if (selected === null || submitted) return;
    stop(); setPlaying(false);
    const sec = Math.max(1, Math.round((Date.now() - qStart.current) / 1000));
    const ok = selected === q.correct;
    setLogs((l) => [...l, { questionId: q.id, selected, correct: ok, timeSec: sec }]);
    onAnswer?.(q, ok, sec);
    if (exam) { advance(ok); return; }
    setSubmitted(true);
  };
  const advance = (ok: boolean) => {
    const next = queueAnswer(queue, ok, exam ? 0 : 2);
    if (finished(next)) {
      setResult({ correct: logs.filter((l) => l.correct).length + (ok ? 1 : 0), firstTry: next.firstTryCorrect, total: next.total, sec: Math.round((Date.now() - started.current) / 1000), logs: [...logs] });
    }
    setQueue(next);
  };
  const exit = () => (queue.done > 0 || selected !== null ? setConfirm(true) : onExit());

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-xl select-none flex-col bg-cream">
      <header className="sticky top-0 z-10 bg-cream px-5" style={{ paddingTop: 'max(.75rem, env(safe-area-inset-top))' }}>
        <div className="flex min-h-[48px] items-center gap-3">
          <button onClick={exit} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink" aria-label={t('Keluar', 'Exit')}><I.close /></button>
          <div className="flex-1"><Bar value={queue.done / queue.total} /></div>
          <span className="text-sm font-semibold tabular-nums text-ink-mute">{queue.done}/{queue.total}</span>
        </div>
        <p className="truncate pb-2 text-center text-xs font-semibold uppercase tracking-wide text-ink-mute">{title}</p>
      </header>

      <main key={`${q.id}-${head.fails}`} className="rise flex-1 px-5 pb-56 pt-2">
        <div className="mb-3 flex items-center gap-2">
          <Pill tone={q.section === 'LISTENING' ? 'lav' : 'peach'}>{q.section === 'LISTENING' ? t('Mendengar', 'Listening') : t('Membaca', 'Reading')}</Pill>
          {head.fails > 0 && <Pill tone="gray">{t('Ulangi', 'Retry')}</Pill>}
        </div>
        <h1 className="kr mb-5 text-lg font-bold leading-snug">{q.prompt}</h1>

        {listening && (
          <div className="mb-5 rounded-card border border-line bg-white p-4 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <button onClick={play} disabled={playing || (limited && playsLeft <= 0)}
                className={`flex min-h-[48px] items-center gap-2 rounded-card px-5 text-sm font-semibold text-white ${limited && playsLeft <= 0 ? 'cursor-not-allowed bg-ink-mute' : playing ? 'animate-pulse bg-lav-dark' : 'bg-lav-dark'}`}>
                <I.volume cls="h-5 w-5" />
                {playing ? t('Memutar...', 'Playing...') : limited && playsLeft <= 0 ? t('Batas 2x sudah dipakai', '2-play limit used') : plays === 0 ? t('Putar suara', 'Play audio') : t('Putar lagi (terakhir)', 'Play again (last)')}
              </button>
              {limited && <div className="flex gap-1.5" aria-label={t('Sisa putaran', 'Plays left')}>{[1, 2].map((n) => <span key={n} className={`h-3 w-3 rounded-full ${n <= playsLeft ? 'bg-lav-dark' : 'bg-line'}`} />)}</div>}
            </div>
            {limited && playsLeft <= 0 && <p className="mt-3 flex items-center gap-1.5 text-xs text-peach-dark"><I.clock cls="h-4 w-4" />{t('Seperti ujian asli, suara hanya bisa diputar 2 kali.', 'Like the real exam, audio can be played only twice.')}</p>}
          </div>
        )}

        {q.passage && (q.section === 'READING' || submitted) && (
          <div className="kr mb-5 rounded-card border border-line bg-white p-4 text-base leading-relaxed shadow-card">{q.passage}</div>
        )}

        <div className="space-y-3">
          {order.map((oi) => {
            const o = q.options[oi]; const isSel = selected === o.no; const isRight = o.no === q.correct;
            let cls = 'border-line bg-white';
            if (!submitted && isSel) cls = 'border-mint bg-mint-soft';
            else if (submitted) cls = isRight ? 'border-mint bg-mint-soft font-semibold' : isSel ? 'anim-shake border-peach-dark bg-peach-soft' : 'border-line bg-white opacity-50';
            return (
              <button key={o.no} disabled={submitted} onClick={() => setSelected(o.no)} aria-pressed={isSel} className={`kr flex min-h-[56px] w-full items-center justify-between gap-3 rounded-card border-2 px-4 py-3 text-left text-base ${cls}`}>
                <span>{optText(o)}</span>
                {submitted && isRight && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint text-white"><I.check cls="h-4 w-4" /></span>}
                {submitted && isSel && !isRight && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-peach-dark text-white"><I.x cls="h-4 w-4" /></span>}
              </button>
            );
          })}
        </div>
      </main>

      {submitted ? (
        <Sheet label={correct ? t('Benar!', 'Correct!') : t('Kurang tepat', 'Not quite')} tone={correct ? 'good' : 'bad'}>
          <div role="status">
            <p className={`flex items-center gap-2 text-lg font-bold ${correct ? 'text-mint-dark' : 'text-peach-dark'}`}>{correct ? <I.check cls="h-6 w-6" /> : <I.x cls="h-6 w-6" />}{correct ? t('Benar!', 'Correct!') : t('Kurang tepat', 'Not quite')}{correct && <span className="ml-auto text-sm">+10 XP</span>}</p>
            {!correct && <p className="kr mt-1 text-sm font-semibold">{t('Jawaban benar: ', 'Correct answer: ')}{optText(q.options[q.correct - 1])}</p>}
            {q.audioText && <p className="kr mt-1 text-sm">{q.audioText}</p>}
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{explain(q.explanation, lang)}</p>
            <Btn cls="mt-4" v={correct ? 'primary' : 'danger'} onClick={() => advance(correct)}>{t('Lanjut', 'Continue')}</Btn>
          </div>
        </Sheet>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-cream">
          <div className="mx-auto max-w-xl px-5 pt-3" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
            <Btn onClick={check} disabled={selected === null}>{exam ? t('Jawab', 'Answer') : t('Periksa', 'Check')}</Btn>
          </div>
        </footer>
      )}
      {confirm && <ExitConfirm lang={lang} exam={exam} onStay={() => setConfirm(false)} onLeave={() => { stop(); onExit(); }} />}
    </div>
  );
}
const Stat = ({ label, value, tone = 'text-ink' }: { label: string; value: string; tone?: string }) => (
  <div className="rounded-card border border-line bg-white p-3"><p className="mb-1 text-xs text-ink-mute">{label}</p><p className={`text-xl font-bold ${tone}`}>{value}</p></div>
);
