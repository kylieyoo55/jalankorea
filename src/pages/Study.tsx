import { useEffect, useMemo, useRef, useState } from 'react';
import { actions, useStore } from '../lib/store';
import { example, meaning, tr } from '../lib/i18n';
import { shuffle } from '../lib/data';
import { speak, stop } from '../lib/speech';
import { addDays, dstr } from '../lib/srs';
import { levelOf } from '../lib/topics';
import { Anim, Btn, CharImg, ExitConfirm, Full, I, Modal, Sheet } from '../components/Ui';
import type { Lang, Vocab } from '../types';

interface Props {
  words: Vocab[]; pool: Vocab[]; char: string; color: string; title: string;
  /** learn = kartu dulu lalu latihan; review = langsung latihan */
  mode: 'learn' | 'review';
  onExit: () => void;
  /** Unit berikutnya (tombol "Unit berikutnya" di hasil). */
  onNext?: () => void;
}
type Phase = 'cards' | 'quiz' | 'result';
interface Q { w: Vocab; dir: 'ko' | 'mean'; options: Vocab[] }

export function buildQuiz(words: Vocab[], pool: Vocab[], lang: Lang, rnd: () => number = Math.random): Q[] {
  return shuffle(words, rnd).map((w, i) => {
    const seen = new Set([meaning(w, lang), w.ko]);
    const others: Vocab[] = [];
    for (const c of shuffle(pool.length >= 8 ? pool : pool.concat(words), rnd)) {
      if (others.length === 3) break;
      if (c.id === w.id || seen.has(meaning(c, lang)) || seen.has(c.ko)) continue;
      seen.add(meaning(c, lang)); seen.add(c.ko); others.push(c);
    }
    return { w, dir: i % 2 === 0 ? 'ko' : 'mean', options: shuffle([w, ...others], rnd) };
  });
}

/** S15 kartu kata → S16/S17 kuis 4 pilihan → hasil, dengan P3 (keluar), P4 (naik level), P5 (beruntun). */
export default function Study({ words, pool, char, title, mode, onExit, onNext }: Props) {
  const s = useStore(); const t = tr(s.lang);
  const [phase, setPhase] = useState<Phase>(mode === 'learn' ? 'cards' : 'quiz');
  const [i, setI] = useState(0);
  const quiz = useMemo(() => buildQuiz(words, pool, s.lang), [words, pool, s.lang]);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [exit, setExit] = useState(false);
  const [pop, setPop] = useState<'level' | 'streak' | null>(null);
  const start = useRef({ level: levelOf(s.xp).level, todayXp: s.days[dstr()] ?? 0 });
  const touch = useRef<number | null>(null);
  useEffect(() => () => stop(), []);
  useEffect(() => { if (phase === 'cards' && s.autoplay && words[i]) speak(words[i].ko, { rate: 0.85 }); }, [phase, i]); // eslint-disable-line

  const say = (text: string) => speak(text, { rate: 0.85 });
  const started = phase !== 'cards' || i > 0;
  const close = () => (started && phase !== 'result' ? setExit(true) : onExit());
  const exitModal = exit && <ExitConfirm lang={s.lang} onStay={() => setExit(false)} onLeave={() => { stop(); onExit(); }} />;

  // ---------- S15 Kartu kata ----------
  if (phase === 'cards') {
    const w = words[i]; const last = i === words.length - 1;
    const next = () => (last ? (setPhase('quiz'), stop()) : setI(i + 1));
    const prev = () => i > 0 && setI(i - 1);
    return (
      <Full onClose={close} progress={(i + 1) / words.length} label={`${i + 1}/${words.length}`} title={title}
        foot={<div className="flex gap-3">
          <Btn v="secondary" full={false} onClick={prev} disabled={i === 0} label={t('Sebelumnya', 'Previous')}><I.back cls="h-5 w-5" /></Btn>
          <Btn onClick={next}>{last ? t('Mulai latihan', 'Start practice') : t('Berikutnya', 'Next')}</Btn>
        </div>}>
        <div key={w.id} className="rise flex flex-1 flex-col items-center justify-center py-4 text-center"
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const x0 = touch.current; touch.current = null; if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (dx < -50) next(); else if (dx > 50) prev(); }}>
          <div className="w-full rounded-[24px] border border-line bg-white px-6 pb-8 pt-6 shadow-card">
            <CharImg char={char} cls="mx-auto mb-3 h-20" />
            <button onClick={() => say(w.ko)} className="kr text-[44px] font-bold leading-tight">{w.ko}</button>
            <p className="mt-3 text-lg font-medium text-ink-soft">{meaning(w, s.lang)}</p>
            <div className="mt-6 rounded-card bg-cream p-4 text-left">
              <p className="kr text-[16px]">{w.exampleKo}</p>
              <p className="mt-1 text-sm text-ink-mute">{example(w, s.lang)}</p>
            </div>
          </div>
          <div className="mt-6 flex gap-4">
            <RoundBtn label={t('Dengarkan', 'Listen')} onClick={() => say(w.ko)}><I.volume /></RoundBtn>
            <RoundBtn label={t('Dengarkan contoh', 'Listen to example')} onClick={() => say(w.exampleKo)}><I.play /></RoundBtn>
            <RoundBtn label={t('Favorit', 'Favourite')} on={!!s.fav[w.id]} onClick={() => actions.toggleFav(w.id)}><I.heart fill={!!s.fav[w.id]} /></RoundBtn>
          </div>
          <p className="mt-5 text-xs text-ink-mute">{t('Geser ke kiri untuk kata berikutnya', 'Swipe left for the next word')}</p>
        </div>
        {exitModal}
      </Full>
    );
  }

  // ---------- Hasil ----------
  if (phase === 'result') {
    const n = quiz.length; const pct = n ? score / n : 0;
    const week = Array.from({ length: 7 }, (_, k) => addDays(k - 6));
    const r = 52, c = 2 * Math.PI * r;
    return (
      <Full foot={<div className="flex gap-3">
        <Btn v="secondary" onClick={() => { setQi(0); setScore(0); setPicked(null); setPhase('quiz'); }}>{t('Ulangi', 'Try again')}</Btn>
        {onNext ? <Btn onClick={onNext}>{t('Unit berikutnya', 'Next unit')}</Btn> : <Btn onClick={onExit}>{t('Selesai', 'Done')}</Btn>}
      </div>}>
        <div className="flex flex-1 flex-col items-center pt-6 text-center">
          <Anim name={pct >= 0.8 ? 'trophy' : pct >= 0.5 ? 'medal' : 'target'} cls="anim-pop h-28 w-28" />
          <h1 className="mt-3 text-[26px] font-bold">{pct >= 0.8 ? t('Kerja bagus!', 'Great job!') : pct >= 0.5 ? t('Lumayan!', 'Not bad!') : t('Terus berlatih!', 'Keep practising!')}</h1>
          <svg viewBox="0 0 120 120" className="mt-4 h-32 w-32" role="img" aria-label={`${score}/${n}`}>
            <circle cx="60" cy="60" r={r} fill="none" stroke="#FFEDE5" strokeWidth="12" />
            <circle cx="60" cy="60" r={r} fill="none" stroke="#48BCA2" strokeWidth="12" strokeDasharray={`${c * pct} ${c}`} strokeLinecap="round" transform="rotate(-90 60 60)" />
            <text x="60" y="68" textAnchor="middle" fontSize="24" fontWeight="700" fill="#242528">{score}/{n}</text>
          </svg>
          <p className="mt-2 rounded-full bg-mint-soft px-3 py-1 text-sm font-semibold text-mint-dark">+{score * 10} XP</p>
          <div className="mt-6 w-full rounded-card border border-line bg-white p-4 shadow-card">
            <p className="flex items-center justify-center gap-1 font-semibold"><I.flame cls="h-5 w-5 text-peach-dark" />{s.streak} {t('hari beruntun', s.streak === 1 ? 'day streak' : 'days streak')}</p>
            <div className="mt-3 flex justify-center gap-2">
              {week.map((d) => <span key={d} className={`flex h-9 w-9 items-center justify-center rounded-full ${s.days[d] ? 'bg-mint text-white' : 'border-2 border-line'}`}>{s.days[d] ? <I.check cls="h-4 w-4" /> : null}</span>)}
            </div>
          </div>
        </div>
        {pop === 'level' && <Modal label="Level up" onClose={() => setPop(start.current.todayXp === 0 ? 'streak' : null)}>
          <Anim name="medal" cls="anim-pop mx-auto h-28 w-28" />
          <h2 className="mt-3 text-2xl font-bold">Level Up!</h2>
          <p className="mt-1 text-ink-soft">{t('Kamu naik ke ', 'You reached ')}Level {levelOf(s.xp).level}</p>
          <Btn cls="mt-6" onClick={() => setPop(start.current.todayXp === 0 ? 'streak' : null)}>{t('Lanjut', 'Continue')}</Btn>
        </Modal>}
        {pop === 'streak' && <Modal label={t('Beruntun', 'Streak')} onClose={() => setPop(null)}>
          <Anim name="fire" cls="anim-pop mx-auto h-28 w-28" />
          <h2 className="mt-3 text-2xl font-bold">{t(`${s.streak} Hari Beruntun`, `${s.streak}-Day Streak`)}</h2>
          <p className="mt-1 text-ink-soft">{t('Belajar sedikit setiap hari. Sampai besok!', 'A little every day. See you tomorrow!')}</p>
          <Btn cls="mt-6" onClick={() => setPop(null)}>{t('Oke', 'OK')}</Btn>
        </Modal>}
      </Full>
    );
  }

  // ---------- S16/S17 Kuis pilihan ganda ----------
  const q = quiz[qi];
  if (!q) return <Full onBack={onExit} title={title}><p className="mt-10 text-center text-ink-soft">{t('Belum ada kata untuk dilatih.', 'No words to practise yet.')}</p></Full>;
  const answered = picked !== null; const right = picked === q.w.id;
  const choose = (o: Vocab) => {
    if (answered) return;
    setPicked(o.id); const ok = o.id === q.w.id;
    if (ok) setScore(score + 1);
    actions.answerWord(q.w.id, ok);
    say(q.w.ko);
  };
  const nextQ = () => {
    setPicked(null);
    if (qi + 1 >= quiz.length) {
      setPhase('result');
      const st = getLevelAndDay();
      setPop(st.level > start.current.level ? 'level' : start.current.todayXp === 0 && st.todayXp > 0 ? 'streak' : null);
    } else setQi(qi + 1);
  };
  const getLevelAndDay = () => ({ level: levelOf(s.xp).level, todayXp: s.days[dstr()] ?? 0 });
  return (
    <Full onClose={close} progress={qi / quiz.length} label={`${qi + 1}/${quiz.length}`} title={title}>
      <div key={qi} className="rise flex flex-1 flex-col pt-6">
        <div className="rounded-[24px] border border-line bg-white px-5 py-10 text-center shadow-card">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-mute">{q.dir === 'ko' ? t('Apa artinya?', 'What does it mean?') : t('Pilih kata Koreanya', 'Pick the Korean word')}</p>
          {q.dir === 'ko'
            ? <button onClick={() => say(q.w.ko)} className="kr inline-flex items-center gap-2 text-[40px] font-bold">{q.w.ko}<I.volume cls="h-6 w-6 text-ink-mute" /></button>
            : <p className="text-2xl font-semibold">{meaning(q.w, s.lang)}</p>}
        </div>
        <div className="mt-6 space-y-3">
          {q.options.map((o) => {
            const isRight = o.id === q.w.id, isPicked = o.id === picked;
            const st = !answered ? 'border-line bg-white' : isRight ? 'border-mint bg-mint-soft text-mint-dark' : isPicked ? 'anim-shake border-peach-dark bg-peach-soft text-peach-dark' : 'border-line bg-white text-ink-mute opacity-60';
            return (
              <button key={o.id} onClick={() => choose(o)} disabled={answered} className={`flex min-h-[56px] w-full items-center justify-between gap-2 rounded-card border-2 px-4 py-3 text-left text-[17px] font-medium ${st}`}>
                {q.dir === 'ko' ? meaning(o, s.lang) : <span className="kr">{o.ko}</span>}
                {answered && isRight && <I.check cls="h-5 w-5" />}{answered && isPicked && !isRight && <I.x cls="h-5 w-5" />}
              </button>
            );
          })}
        </div>
      </div>
      {answered && (
        <Sheet tone={right ? 'good' : 'bad'} label={right ? t('Benar', 'Correct') : t('Belum tepat', 'Not quite')}>
          <div className="mx-auto max-w-xl" role="status">
            <p className={`flex items-center gap-2 text-xl font-bold ${right ? 'text-mint-dark' : 'text-peach-dark'}`}>{right ? <><I.check />{t('Benar!', 'Correct!')} <span className="text-sm font-semibold">+10 XP</span></> : <><I.x />{t('Belum tepat', 'Not quite')}</>}</p>
            {!right && <p className="mt-1 text-[15px]"><b className="kr">{q.w.ko}</b> = {meaning(q.w, s.lang)}</p>}
            <p className="kr mt-2 text-sm">{q.w.exampleKo}</p>
            <p className="text-sm text-ink-soft">{example(q.w, s.lang)}</p>
            <Btn cls="mt-4" v={right ? 'primary' : 'danger'} onClick={nextQ}>{qi + 1 >= quiz.length ? t('Lihat hasil', 'See results') : t('Lanjut', 'Continue')}</Btn>
          </div>
        </Sheet>
      )}
      {exitModal}
    </Full>
  );
}

const RoundBtn = ({ label, onClick, children, on }: { label: string; onClick: () => void; children: React.ReactNode; on?: boolean }) => (
  <button onClick={onClick} aria-label={label} aria-pressed={on} className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${on ? 'border-peach bg-peach-soft text-peach-dark' : 'border-line bg-white text-ink'}`}>{children}</button>
);
