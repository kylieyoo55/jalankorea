import { useEffect, useMemo, useRef, useState } from 'react';
import { actions, useStore } from '../lib/store';
import { HANGUL, NSTEP, WEEKS, getQuestion, shuffle, weekOf } from '../lib/data';
import { dueIds } from '../lib/srs';
import { TAG_NAMES, clinicQuestions, weakTags } from '../lib/mastery';
import { BANDS, HANGUL_CHECK, pickBand, placementResult } from '../lib/placement';
import { tr } from '../lib/i18n';
import { speak, stop } from '../lib/speech';
import { syncLogs } from '../lib/supabase';
import MicroLessonPlayer from '../components/MicroLessonPlayer';
import Radar from '../components/Radar';
import { Anim, Bar, Btn, Card, ExitConfirm, Full, I, Modal, Pill } from '../components/Ui';
import { byCategory, freshCount, newExam, type ExamRecord } from '../lib/exam';
import type { Question } from '../types';

type Nav = { back: () => void };
const Empty = ({ art, title, sub, action }: { art: Parameters<typeof Anim>[0]['name']; title: string; sub?: string; action?: React.ReactNode }) => (
  <div className="flex flex-1 flex-col items-center justify-center py-10 text-center"><Anim name={art} cls="h-28 w-28" /><h2 className="mt-4 text-lg font-bold">{title}</h2>{sub && <p className="mt-1 max-w-xs text-sm text-ink-soft">{sub}</p>}{action && <div className="mt-6 w-full">{action}</div>}</div>
);

// ---------------- Ulangan pintar (S21) ----------------
export function Review({ back }: Nav) {
  const s = useStore(); const t = tr(s.lang);
  const qs = useMemo(() => dueIds(s.srs).map((id) => getQuestion(id)).filter((q): q is Question => !!q).slice(0, 15), []); // eslint-disable-line
  if (!qs.length) return <Full onBack={back} title={t('Ulangan pintar', 'Smart review')}><Empty art="success" title={t('Tidak ada ulangan hari ini.', 'Nothing to review today.')} sub={t('Soal yang hampir terlupa akan muncul di sini.', 'Questions you are about to forget will appear here.')} /></Full>;
  return <MicroLessonPlayer title={t('Ulangan pintar', 'Smart review')} questions={qs} lang={s.lang} onAnswer={(q, ok) => actions.answer(q.id, ok)} onExit={back} onComplete={(r) => { void syncLogs(r.logs, 'SRS_REVIEW'); back(); }} />;
}

// ---------------- S28 Klinik titik lemah ----------------
export function Clinic({ back }: Nav) {
  const s = useStore(); const t = tr(s.lang);
  const qs = useMemo(() => clinicQuestions(s.tags, s.step), []); // eslint-disable-line
  const weak = weakTags(s.tags).slice(0, 6);
  const [start, setStart] = useState(false);
  if (!qs.length) return <Full onBack={back} title={t('Klinik titik lemah', 'Weak-spot clinic')}><Empty art="sad" title={t('Belum ada titik lemah.', 'No weak spots yet.')} sub={t('Kerjakan beberapa latihan dulu.', 'Do some practice first.')} /></Full>;
  if (start) return <MicroLessonPlayer title={t('Klinik titik lemah', 'Weak-spot clinic')} questions={qs} lang={s.lang} onAnswer={(q, ok) => actions.answer(q.id, ok)} onExit={back} onComplete={(r) => { void syncLogs(r.logs, 'LESSON'); back(); }} />;
  return (
    <Full onBack={back} title={t('Klinik titik lemah', 'Weak-spot clinic')} foot={<Btn onClick={() => setStart(true)}>{t('Mulai latihan', 'Start practice')} ({qs.length})</Btn>}>
      <p className="mt-2 text-sm text-ink-soft">{t('Topik yang perlu diperkuat', 'Topics to strengthen')}</p>
      <Card cls="mt-3 divide-y divide-line p-0">
        {weak.map((w) => (
          <div key={w.tag} className="px-4 py-3">
            <div className="flex justify-between text-sm"><span className="font-medium">{TAG_NAMES[w.tag]?.[s.lang] ?? w.tag}</span><b className={w.pct < 50 ? 'text-peach-dark' : 'text-ink'}>{w.pct}%</b></div>
            <div className="mt-2"><Bar value={w.pct / 100} color={w.pct < 50 ? '#EE7D5C' : '#48BCA2'} h={6} /></div>
          </div>
        ))}
      </Card>
    </Full>
  );
}

// ---------------- S23 Daftar ujian, S24 ujian, S25 hasil ----------------
export function Exam({ back }: Nav) {
  const s = useStore(); const t = tr(s.lang);
  const [qs, setQs] = useState<Question[] | null>(null);
  const [res, setRes] = useState<ExamRecord | null>(null);
  const begin = (list?: Question[]) => { setRes(null); setQs(list ? shuffle(list) : newExam(s.step, s.seen)); };
  const toList = () => { setRes(null); setQs(null); };
  if (res) return <ExamResult res={res} prev={s.exh.filter((r) => r.id < res.id).at(-1)} lang={s.lang} back={toList} again={(list) => begin(list)} fresh={() => begin()} />;
  if (qs) return <ExamRunner qs={qs} lang={s.lang} onExit={() => setQs(null)} onSubmit={(picks, logs) => {
    logs.forEach((l) => { const q = getQuestion(l.questionId); if (q) actions.answer(q.id, l.correct); });
    const ok = logs.filter((l) => l.correct).length;
    const rec = { d: new Date().toISOString().slice(0, 10), score: Math.round((ok / qs.length) * 100), ok, n: qs.length, qs: qs.map((q) => q.id), picks };
    const id = actions.saveExam(rec);
    void syncLogs(logs, 'MOCK_EXAM'); setQs(null); setRes({ ...rec, id });
  }} />;
  const fc = freshCount(s.step, s.seen);
  return (
    <Full onBack={back} title={t('Ujian percobaan', 'Mock exams')} cls="space-y-4 pt-2">
      <Card cls="flex items-center gap-4">
        <Anim name="test" cls="h-20 w-20 shrink-0" />
        <div><p className="font-semibold">{t('Ujian penuh EPS-TOPIK', 'Full EPS-TOPIK exam')}</p><p className="mt-1 text-sm text-ink-soft">{t('40 soal (20 membaca, 20 mendengar), 50 menit. Suara hanya bisa diputar 2 kali.', '40 questions (20 reading, 20 listening), 50 minutes. Audio plays at most twice.')}</p></div>
      </Card>
      <Btn onClick={() => begin()}>{t('Ujian baru', 'New exam')}</Btn>
      <p className="text-center text-xs text-ink-mute"><b>{fc}</b> {t('ujian baru masih tersedia dari soal yang belum pernah keluar.', 'new exams are still available from questions you have not seen.')}</p>
      <h2 className="pt-2 text-base font-semibold">{t('Riwayat ujian', 'Exam history')}</h2>
      {s.exh.length === 0 ? <p className="text-sm text-ink-soft">{t('Belum ada ujian. Coba ujian pertamamu!', 'No exams yet. Try your first one!')}</p> : (
        <Card cls="divide-y divide-line p-0">
          {s.exh.slice().reverse().slice(0, 20).map((r) => (
            <div key={r.id} className="flex items-center gap-3 px-4 py-3">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-bold ${r.score >= 60 ? 'bg-mint-soft text-mint-dark' : 'bg-peach-soft text-peach-dark'}`}>{r.score}</span>
              <div className="min-w-0 flex-1"><p className="font-medium">{t('Ujian', 'Exam')} #{r.id}</p><p className="text-xs text-ink-mute">{r.d} · {r.ok}/{r.n}</p></div>
              <button onClick={() => setRes(r)} className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-mint-dark">{t('Hasil', 'Result')}</button>
              <button onClick={() => begin(r.qs.map((id) => getQuestion(id)).filter((q): q is Question => !!q))} className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-ink-soft">{t('Ulangi', 'Retake')}</button>
            </div>
          ))}
        </Card>
      )}
    </Full>
  );
}

const EXAM_SEC = 50 * 60;
/** S24 Ujian: pindah bebas antar soal, tabel nomor, sisa waktu, suara 2 kali, tanpa jawaban saat mengerjakan. */
function ExamRunner({ qs, lang, onExit, onSubmit }: { qs: Question[]; lang: 'id' | 'en'; onExit: () => void; onSubmit: (picks: (number | null)[], logs: { questionId: string; selected: number; correct: boolean; timeSec: number }[]) => void }) {
  const t = tr(lang);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => qs.map(() => null));
  const [plays, setPlays] = useState<number[]>(() => qs.map(() => 0));
  const [left, setLeft] = useState(EXAM_SEC);
  const [grid, setGrid] = useState(false); const [confirm, setConfirm] = useState(false); const [exit, setExit] = useState(false);
  const spent = useRef<number[]>(qs.map(() => 0)); const since = useRef(Date.now());
  const order = useMemo(() => qs.map(() => shuffle([0, 1, 2, 3])), [qs]);
  const submit = () => {
    spent.current[i] += (Date.now() - since.current) / 1000; stop();
    onSubmit(picks, qs.flatMap((q, k) => (picks[k] === null ? [] : [{ questionId: q.id, selected: picks[k] as number, correct: picks[k] === q.correct, timeSec: Math.max(1, Math.round(spent.current[k])) }])));
  };
  const submitRef = useRef(submit); submitRef.current = submit;
  useEffect(() => { const id = setInterval(() => setLeft((x) => { if (x <= 1) { clearInterval(id); setTimeout(() => submitRef.current(), 0); return 0; } return x - 1; }), 1000); return () => clearInterval(id); }, []);
  useEffect(() => () => stop(), []);
  const go = (k: number) => { spent.current[i] += (Date.now() - since.current) / 1000; since.current = Date.now(); stop(); setI(k); setGrid(false); };
  const q = qs[i]; const answered = picks.filter((p) => p !== null).length;
  const listening = q.section === 'LISTENING' && !!q.audioText; const pl = 2 - plays[i];
  const play = () => { if (pl <= 0 || !q.audioText) return; setPlays(plays.map((v, k) => (k === i ? v + 1 : v))); speak(q.audioText, { url: q.audioUrl }); };
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  return (
    <Full onClose={() => setExit(true)} title={`${i + 1} / ${qs.length}`}
      right={<span className={`flex min-h-[36px] items-center gap-1 rounded-full px-3 text-sm font-semibold tabular-nums ${left < 300 ? 'bg-peach-soft text-peach-dark' : 'bg-white text-ink'}`}><I.clock cls="h-4 w-4" />{mm}:{ss}</span>}
      foot={<div className="flex gap-2">
        <Btn v="secondary" full={false} disabled={i === 0} onClick={() => go(i - 1)} label={t('Sebelumnya', 'Previous')}><I.back cls="h-5 w-5" /></Btn>
        <Btn v="secondary" full={false} onClick={() => setGrid(true)}>{answered}/{qs.length}</Btn>
        {i < qs.length - 1 ? <Btn onClick={() => go(i + 1)}>{t('Berikutnya', 'Next')}</Btn> : <Btn onClick={() => setConfirm(true)}>{t('Kumpulkan', 'Submit')}</Btn>}
      </div>}>
      <div key={i} className="rise pt-2">
        <Pill tone={q.section === 'LISTENING' ? 'lav' : 'peach'}>{q.section === 'LISTENING' ? t('Mendengar', 'Listening') : t('Membaca', 'Reading')}</Pill>
        <h1 className="kr mt-3 text-lg font-bold leading-snug">{q.prompt}</h1>
        {listening && <button onClick={play} disabled={pl <= 0} className="mt-4 flex min-h-[48px] items-center gap-2 rounded-card bg-lav-dark px-5 text-sm font-semibold text-white disabled:bg-ink-mute"><I.volume cls="h-5 w-5" />{pl <= 0 ? t('Batas 2x sudah dipakai', '2-play limit used') : t(`Putar suara (${pl}x lagi)`, `Play audio (${pl} left)`)}</button>}
        {q.passage && q.section === 'READING' && <div className="kr mt-4 rounded-card border border-line bg-white p-4 leading-relaxed">{q.passage}</div>}
        <div className="mt-5 space-y-3">
          {order[i].map((oi) => { const o = q.options[oi]; const on = picks[i] === o.no; return (
            <button key={o.no} onClick={() => setPicks(picks.map((v, k) => (k === i ? o.no : v)))} aria-pressed={on} className={`kr flex min-h-[56px] w-full items-center rounded-card border-2 px-4 py-3 text-left ${on ? 'border-mint bg-mint-soft font-semibold' : 'border-line bg-white'}`}>{lang === 'en' && o.textEn ? o.textEn : o.text}</button>
          ); })}
        </div>
      </div>
      {grid && <Modal label={t('Nomor soal', 'Questions')} onClose={() => setGrid(false)}>
        <h2 className="text-lg font-bold">{t('Nomor soal', 'Questions')}</h2>
        <div className="mt-4 grid grid-cols-8 gap-1.5">{qs.map((_, k) => <button key={k} onClick={() => go(k)} className={`h-9 rounded-lg text-xs font-semibold ${k === i ? 'ring-2 ring-ink' : ''} ${picks[k] !== null ? 'bg-mint text-white' : 'bg-cream-deep text-ink-soft'}`}>{k + 1}</button>)}</div>
        <p className="mt-3 text-xs text-ink-mute">1–20 {t('membaca', 'reading')} · 21–40 {t('mendengar', 'listening')}</p>
      </Modal>}
      {confirm && <Modal label={t('Kumpulkan ujian?', 'Submit the exam?')} onClose={() => setConfirm(false)}>
        <h2 className="mt-2 text-xl font-bold">{t('Kumpulkan ujian?', 'Submit the exam?')}</h2>
        <p className="mt-2 text-sm text-ink-soft">{answered < qs.length ? t(`${qs.length - answered} soal belum dijawab.`, `${qs.length - answered} questions are unanswered.`) : t('Semua soal sudah dijawab.', 'All questions are answered.')}</p>
        <div className="mt-6 grid grid-cols-2 gap-3"><Btn v="secondary" onClick={() => setConfirm(false)}>{t('Periksa lagi', 'Review')}</Btn><Btn onClick={submit}>{t('Kumpulkan', 'Submit')}</Btn></div>
      </Modal>}
      {exit && <ExitConfirm lang={lang} exam onStay={() => setExit(false)} onLeave={() => { stop(); onExit(); }} />}
    </Full>
  );
}

function ExamResult({ res, prev, lang, back, again, fresh }: { res: ExamRecord; prev?: ExamRecord; lang: 'id' | 'en'; back: () => void; again: (qs: Question[]) => void; fresh: () => void }) {
  const t = tr(lang);
  const rq = res.qs.map((id) => getQuestion(id)).filter((q): q is Question => !!q);
  const by = byCategory(rq, res.picks);
  const labels = [t('Kosakata', 'Vocabulary'), t('Tata bahasa', 'Grammar'), t('Membaca', 'Reading'), t('Mendengar', 'Listening')];
  const vals = ['kosakata', 'tata', 'bacaan', 'dengar'].map((k) => { const [o, a] = by[k] ?? [0, 0]; return a ? Math.round((o / a) * 100) : 0; });
  const sec = (s: Question['section']) => { const k = rq.map((q, i) => [q, i] as const).filter(([q]) => q.section === s); return [k.filter(([q, i]) => res.picks[i] === q.correct).length, k.length]; };
  const [rOk, rN] = sec('READING'), [lOk, lN] = sec('LISTENING');
  const r = 46, c = 2 * Math.PI * r;
  const [open, setOpen] = useState(false);
  return (
    <Full onBack={back} title={`${t('Hasil ujian', 'Exam result')} #${res.id}`} cls="space-y-4 pt-2">
      <Card cls="flex flex-col items-center text-center">
        <svg viewBox="0 0 110 110" className="h-32 w-32" role="img" aria-label={`${res.score}`}>
          <circle cx="55" cy="55" r={r} fill="none" stroke="#ECE6DC" strokeWidth="10" />
          <circle cx="55" cy="55" r={r} fill="none" stroke="#48BCA2" strokeWidth="10" strokeDasharray={`${(c * res.score) / 100} ${c}`} strokeLinecap="round" transform="rotate(-90 55 55)" />
          <text x="55" y="62" textAnchor="middle" fontSize="24" fontWeight="700" fill="#242528">{res.score}</text>
        </svg>
        <p className="mt-2 font-semibold">{t('Benar ', 'Correct ')}{res.ok} / {res.n}</p>
        <p className="text-sm text-ink-soft">{t('Perkiraan kasar: ', 'Rough estimate: ')}{Math.round((res.ok / res.n) * 200)}/200 {t('(bukan nilai resmi)', '(not an official score)')}</p>
        {prev && <Pill tone={res.score >= prev.score ? 'mint' : 'peach'}>{res.score >= prev.score ? '▲' : '▼'} {Math.abs(res.score - prev.score)} {t('dari ujian sebelumnya', 'vs. last exam')}</Pill>}
      </Card>
      <div className="grid grid-cols-2 gap-3">
        <Card><p className="text-xs text-ink-mute">{t('Membaca', 'Reading')}</p><p className="mt-1 text-xl font-bold">{rOk}/{rN}</p></Card>
        <Card><p className="text-xs text-ink-mute">{t('Mendengar', 'Listening')}</p><p className="mt-1 text-xl font-bold">{lOk}/{lN}</p></Card>
      </div>
      <Card><Radar values={vals} labels={labels} /></Card>
      <div className="grid grid-cols-2 gap-3"><Btn v="secondary" onClick={() => again(rq)}>{t('Ulangi ujian ini', 'Retake this exam')}</Btn><Btn onClick={fresh}>{t('Ujian baru', 'New exam')}</Btn></div>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-[48px] w-full items-center justify-between text-base font-semibold">{t('Soal yang salah', 'Wrong answers')} ({rq.filter((q, i) => res.picks[i] !== q.correct).length})<I.chev cls={`h-5 w-5 transition ${open ? 'rotate-90' : ''}`} /></button>
      {open && rq.map((q, i) => res.picks[i] === q.correct ? null : (
        <Card key={q.id}><p className="kr font-semibold">{q.prompt}</p>
          <p className="kr mt-2 text-sm text-peach-dark">{t('Jawabanmu: ', 'Your answer: ')}{res.picks[i] == null ? t('(kosong)', '(blank)') : q.options[(res.picks[i] as number) - 1]?.text}</p>
          <p className="kr text-sm text-mint-dark">{t('Jawaban benar: ', 'Correct answer: ')}{q.options[q.correct - 1].text}</p>
          <p className="mt-1 text-sm text-ink-soft">{lang === 'en' && q.explanation.en ? q.explanation.en : q.explanation.id}</p></Card>
      ))}
    </Full>
  );
}

// ---------------- S27 Peta 96 minggu ----------------
export function Roadmap({ back }: Nav) {
  const s = useStore(); const t = tr(s.lang); const cur = weekOf(s.cur); const ready = weekOf(NSTEP);
  const examWeek = (() => { const o = s.onboard; if (!o.examDate) return null; const d = Math.ceil((new Date(o.examDate).getTime() - Date.now()) / (7 * 86400000)); return d > 0 ? cur + d : null; })();
  const stages = [['Level 1', 1, 24], ['Level 2', 25, 48], ['Level 3', 49, 72], ['Level 4', 73, 96]] as const;
  return (
    <Full onBack={back} title={t('Peta 96 minggu', '96-week map')} cls="space-y-4 pt-2">
      <p className="rounded-card bg-mint-soft p-4 text-sm">{t('2 jam sehari: 2 sesi per hari, 6 hari per minggu (12 sesi).', '2 hours a day: 2 sessions a day, 6 days a week (12 sessions).')} {t('Minggu 1 sampai ', 'Weeks 1 to ')}{ready}{t(' sudah berisi materi.', ' have content.')}</p>
      {stages.map(([name, a, b]) => (
        <section key={name}>
          <h3 className="mb-2 text-sm font-semibold text-ink-soft">{name} · {t('minggu', 'weeks')} {a}–{b}</h3>
          <ol className="relative ml-4 border-l-2 border-dashed border-line">
            {WEEKS.slice(a - 1, b).map((w) => {
              const st = w.week > ready ? 'soon' : w.week < cur ? 'done' : w.week === cur ? 'now' : 'ready';
              return (
                <li key={w.week} className="relative pb-3 pl-6">
                  <span className={`absolute -left-[11px] top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 ${st === 'done' ? 'border-mint bg-mint text-white' : st === 'now' ? 'border-mint bg-white ring-4 ring-mint-soft' : 'border-line bg-white'}`}>{st === 'done' && <I.check cls="h-3 w-3" />}</span>
                  <button onClick={st === 'now' ? back : undefined} disabled={st !== 'now'} className={`w-full rounded-card border px-3 py-2 text-left disabled:cursor-default ${st === 'now' ? 'border-mint bg-white shadow-card' : 'border-transparent'}`}>
                    <span className="flex items-center justify-between gap-2"><span className="kr text-sm font-semibold">{w.week}. {w.ko}</span>
                      {st === 'now' ? <Pill>{t('Sekarang', 'Now')}</Pill> : st === 'soon' ? <Pill tone="gray">{t('Segera', 'Soon')}</Pill> : examWeek === w.week ? <Pill tone="peach">{t('Ujian', 'Exam')}</Pill> : null}</span>
                    <span className="block text-xs text-ink-mute">{w.id}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </Full>
  );
}

// ---------------- S11 Tes level ----------------
export function Placement({ back, onResult }: Nav & { onResult?: (start: number, needHangul: boolean) => void }) {
  const s = useStore(); const t = tr(s.lang);
  const [unit, setUnit] = useState(-1); const [hg, setHg] = useState<number[]>([]); const [hgOk, setHgOk] = useState(0); const [bands, setBands] = useState<number[]>([]);
  const [exit, setExit] = useState(false);
  const finish = (h: number, b: number[]) => { const r = placementResult(h, b); if (onResult) onResult(r.start, r.needHangul); else { actions.finishPlacement(r.start, r.needHangul); back(); } };
  if (unit === -1) return (
    <Full onBack={back} foot={<div className="space-y-2"><Btn onClick={() => setUnit(0)}>{t('Mulai tes', 'Start the test')}</Btn>{onResult && <Btn v="ghost" onClick={back}>{t('Lewati tes', 'Skip the test')}</Btn>}</div>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <Anim name="test" cls="anim-float h-32 w-32" />
        <h1 className="mt-4 text-[24px] font-bold">{t('Tes level', 'Level test')}</h1>
        <p className="mt-2 max-w-xs text-sm text-ink-soft">{t('Sekitar 10 menit, paling banyak 25 soal. Hasilnya menentukan langkah awal kursus TOPIK.', 'About 10 minutes, at most 25 questions. The result sets your starting step in the TOPIK course.')}</p>
        <p className="mt-4 flex items-center gap-2 rounded-full bg-lav-soft px-4 py-2 text-sm"><I.volume cls="h-4 w-4" />{t('Ada soal mendengar. Nyalakan suara.', 'There are listening questions. Turn your sound on.')}</p>
      </div>
    </Full>
  );
  if (unit === 0) {
    const i = hg.length; const q = HANGUL_CHECK[i];
    const answer = (j: number) => { const ok = hgOk + (j === q.a ? 1 : 0); const next = [...hg, j]; if (next.length === HANGUL_CHECK.length) { if (ok < 4) finish(ok, []); else { setHgOk(ok); setHg([]); setUnit(1); } } else { setHgOk(ok); setHg(next); } };
    return (
      <Full onClose={() => setExit(true)} progress={i / HANGUL_CHECK.length} label={`${i + 1}/${HANGUL_CHECK.length}`} title={t('Bagian 1 · Membaca Hangul', 'Part 1 · Reading Hangul')}>
        <div key={i} className="rise pt-6">
          <h1 className="kr text-center text-xl font-bold">{q.q}</h1>
          <div className="mt-6 space-y-3">{q.o.map((o, j) => <button key={o} onClick={() => answer(j)} className="flex min-h-[56px] w-full items-center rounded-card border-2 border-line bg-white px-4 text-left text-base font-medium">{o}</button>)}</div>
          <button onClick={() => answer(-1)} className="mt-4 min-h-[44px] w-full text-sm font-semibold text-ink-soft">{t('Saya tidak tahu', 'I don’t know')}</button>
        </div>
        {exit && <ExitConfirm lang={s.lang} onStay={() => setExit(false)} onLeave={back} />}
      </Full>
    );
  }
  const band = unit - 1;
  return <PlacementBand key={band} band={band} lang={s.lang} onExit={back} onDone={(ok) => { const b = [...bands, ok]; if (ok < 3 || band === BANDS.length - 1) finish(HANGUL_CHECK.length, b); else { setBands(b); setUnit(unit + 1); } }} />;
}
function PlacementBand({ band, lang, onExit, onDone }: { band: number; lang: 'id' | 'en'; onExit: () => void; onDone: (ok: number) => void }) {
  const qs = useMemo(() => pickBand(band), [band]);
  return <MicroLessonPlayer title={`${tr(lang)('Tes level', 'Level test')} · ${band + 2}/${BANDS.length + 1}`} questions={qs} lang={lang} mode="exam" onExit={onExit} onComplete={(r) => onDone(r.correct)} />;
}

// ---------------- S26 Dasar Hangul ----------------
export function HangulPage({ back }: Nav) {
  const s = useStore(); const t = tr(s.lang); const [open, setOpen] = useState<number | null>(null); const [quiz, setQuiz] = useState(false);
  const [done, setDone] = useState(false);
  if (done) return (
    <Full foot={<Btn onClick={back}>{t('Lanjut belajar', 'Keep learning')}</Btn>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center"><Anim name="party" cls="anim-pop h-36 w-36" /><h1 className="mt-4 text-2xl font-bold">{t('Hangul selesai!', 'Hangul complete!')}</h1><p className="mt-2 text-sm text-ink-soft">{t('Sekarang kamu bisa membaca huruf Korea. Saatnya belajar kata.', 'You can read Korean letters now. Time to learn words.')}</p></div>
    </Full>
  );
  if (open !== null) {
    const L = HANGUL[open];
    if (quiz) {
      const qs: Question[] = shuffle(L.it).slice(0, 8).map((x, i) => {
        const wrong = shuffle(HANGUL.flatMap((l) => l.it).filter((y) => y.r !== x.r)).slice(0, 3).map((y) => y.r);
        const opts = shuffle([x.r, ...wrong]);
        return { id: `hg-${open}-${i}`, section: 'READING', category: 'kosakata', type: 'V', targetLevel: 1, step: 0, tag: 'VOCAB_BASIC_NUM', prompt: `Bunyi «${x.q}» adalah...`, passage: null, audioText: null,
          options: opts.map((o, k) => ({ no: k + 1, text: o })), correct: opts.indexOf(x.r) + 1, explanation: { id: `${x.q} = ${x.r}` } };
      });
      return <MicroLessonPlayer title={`Hangul · ${L.t}`} questions={qs} lang={s.lang} onExit={() => setQuiz(false)} onComplete={(r) => {
        const passed = r.firstTry >= Math.min(6, qs.length);
        if (passed) actions.hangulProgress(Math.max(s.hangulLesson, open + 1), HANGUL.length);
        setQuiz(false); setOpen(null); if (passed && open + 1 >= HANGUL.length) setDone(true);
      }} />;
    }
    return (
      <Full onBack={() => setOpen(null)} title={`${L.t} · ${L.ko}`} foot={<Btn onClick={() => setQuiz(true)}>{t('Kuis 8 soal', '8-question quiz')}</Btn>}>
        <p className="mt-2 rounded-card bg-mint-soft p-4 text-sm">{L.tip}</p>
        <div className="mt-4 grid grid-cols-3 gap-3">{L.it.map((x) => <button key={x.q} onClick={() => speak(x.say)} className="kr flex aspect-square flex-col items-center justify-center rounded-card border border-line bg-white shadow-card"><span className="text-4xl font-bold">{x.big}</span><span className="mt-1 text-sm text-ink-mute">{x.r}</span></button>)}</div>
        <p className="mt-3 text-center text-xs text-ink-mute">{t('Tekan huruf untuk mendengar bunyinya', 'Tap a letter to hear it')}</p>
      </Full>
    );
  }
  return (
    <Full onBack={back} title={t('Dasar Hangul', 'Hangul basics')} cls="space-y-3 pt-2">
      <div className="flex items-center gap-4 rounded-card bg-lav-soft p-4"><span className="kr text-4xl font-bold">ㅏ ㄱ</span><div><p className="font-semibold">{s.hangulLesson} / {HANGUL.length} {t('pelajaran', 'lessons')}</p><Bar value={s.hangulLesson / HANGUL.length} color="#7D6BC0" h={6} /></div></div>
      {HANGUL.map((l, i) => {
        const fin = i < s.hangulLesson, nowL = i === s.hangulLesson;
        return (
          <button key={l.t} onClick={() => setOpen(i)} className={`flex min-h-[64px] w-full items-center gap-3 rounded-card border bg-white px-4 py-3 text-left shadow-card ${nowL ? 'border-mint' : 'border-line'}`}>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${fin ? 'bg-mint text-white' : 'bg-cream-deep text-ink-soft'}`}>{fin ? <I.check cls="h-5 w-5" /> : i + 1}</span>
            <span className="flex-1"><span className="block font-semibold">{l.t}</span><span className="kr text-sm text-ink-mute">{l.ko}</span></span>
            {nowL ? <Pill>{t('Mulai', 'Start')}</Pill> : <I.chev cls="h-5 w-5 text-ink-mute" />}
          </button>
        );
      })}
    </Full>
  );
}
