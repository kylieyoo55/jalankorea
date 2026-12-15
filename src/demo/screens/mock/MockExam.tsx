// Ujian simulasi: bagian demi bagian dengan timer (habis = pindah otomatis), papan nomor soal, kirim.
// Mode `retry`: hanya soal yang salah terakhir kali, dengan pembahasan langsung.
import { useEffect, useMemo, useState } from 'react';
import { stop } from '../../../lib/speech';
import { MOCKS, loadMock, mockById, score, type MockKind, type MockQ, type MockSpec } from '../../data/mock';
import { act } from '../../state/store';
import { L } from '../../data/types';
import { sfx } from '../../sound/sfx';
import { B, Ch, I, Pop, Screen, scrollTop } from '../../ui';
import { Loading, Missing } from '../Loading';
import { useText } from '../shared';
import MockQuestion from './MockQuestion';
import MockResult from './MockResult';

/** id 'wrong:eps' = latihan semua soal salah dari semua Tryout jenis itu. */
export default function MockExam({ id, retry, onExit }: { id: string; retry?: boolean; onExit: () => void }) {
  const { s } = useText();
  const all = id.startsWith('wrong:') ? (id.slice(6) as MockKind) : null;
  const spec = all ? { id, kind: all, n: 0, title: L('Semua soal salah', 'All mistakes'), sections: [] } as MockSpec : mockById(id);
  const [qs, setQs] = useState<MockQ[] | null>(null);
  const [only] = useState(() => (all ? [...new Set(MOCKS.filter((m) => m.kind === all).flatMap((m) => s.mocks[m.id]?.wrong ?? []))] : undefined));
  useEffect(() => {
    if (all) Promise.all(MOCKS.filter((m) => m.kind === all && s.mocks[m.id]?.wrong.length).map(loadMock)).then((l) => { const seen = new Set<string>(); setQs(l.flat().filter((q) => !seen.has(q.id) && seen.add(q.id))); }).catch(() => setQs([]));
    else if (spec) loadMock(spec).then(setQs).catch(() => setQs([]));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (all && qs) return <RetryWrong spec={spec!} qs={qs} only={only} onExit={onExit} />;
  if (!spec) return <Missing onBack={onExit} />;
  if (!qs) return <Loading />;
  if (!qs.length) return <Missing onBack={onExit} />;
  return retry ? <RetryWrong spec={spec} qs={qs} onExit={onExit} /> : <Exam spec={spec} qs={qs} onExit={onExit} />;
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function Exam({ spec, qs, onExit }: { spec: MockSpec; qs: MockQ[]; onExit: () => void }) {
  const { T, t } = useText();
  const parts = useMemo(() => spec.sections.map((sec) => ({ ...sec, qs: qs.filter((q) => q.sec === sec.sec) })), [spec, qs]);
  const [phase, setPhase] = useState<'intro' | 'run' | 'result' | 'retry'>('intro');
  const [part, setPart] = useState(0); const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({}); const [plays, setPlays] = useState<Record<string, number>>({});
  const [left, setLeft] = useState(parts[0].min * 60);
  const [grid, setGrid] = useState(false); const [confirm, setConfirm] = useState(false); const [exit, setExit] = useState(false);
  const cur = parts[part]; const q = cur?.qs[i];
  useEffect(() => { scrollTop(); }, [part, i, phase]);
  useEffect(() => () => stop(), []);
  useEffect(() => {
    if (phase !== 'run') return;
    const h = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(h);
  }, [phase, part]);
  const nextPart = () => { stop(); setConfirm(false); if (part + 1 < parts.length) { setPart(part + 1); setI(0); setLeft(parts[part + 1].min * 60); } else submit(); };
  useEffect(() => { if (phase === 'run' && left <= 0) nextPart(); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = () => {
    const correct = qs.filter((x) => answers[x.id] === x.answer).length;
    act.mockResult(spec.id, score(spec.kind, correct, qs.length), qs.filter((x) => answers[x.id] !== x.answer).map((x) => x.id));
    setPhase('result');
  };
  const offset = parts.slice(0, part).reduce((a, p) => a + p.qs.length, 0);

  if (phase === 'intro') return (
    <Screen top={<div className="flex min-h-[48px] items-center"><button onClick={onExit} aria-label={T('Tutup', 'Close')} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full"><I.close /></button></div>} foot={<B onClick={() => setPhase('run')}>{T('Mulai Tryout', 'Start the mock exam')}</B>}>
      <div className="flex flex-col items-center text-center"><Ch c="tiger" pose="think" cls="h-36" /><h1 className="mt-2 text-[24px] font-bold">{t(spec.title)}</h1></div>
      <div className="mt-4 space-y-2">{parts.map((p) => <div key={p.sec} className="flex justify-between rounded-2xl bg-white p-4 shadow-card"><b>{t(p.name)}</b><span className="text-ink-soft">{p.qs.length} {T('soal', 'questions')} · {p.min} {T('menit', 'min')}</span></div>)}</div>
      <div className="mt-4 space-y-1 rounded-2xl bg-lav-soft p-4 text-sm">
        <p>⏱️ {T('Waktu habis = otomatis pindah ke bagian berikutnya.', 'When time runs out you move to the next part.')}</p>
        <p>🔊 {T('Audio mendengar bisa diputar maksimal 2 kali.', 'Listening audio can be played at most twice.')}</p>
        <p>🔢 {T('Tekan nomor di atas untuk pindah soal.', 'Tap the number at the top to jump between questions.')}</p>
      </div>
    </Screen>
  );
  if (phase === 'result') return <MockResult spec={spec} qs={qs} answers={answers} onExit={onExit} onRetryWrong={() => setPhase('retry')} />;
  if (phase === 'retry') return <RetryWrong spec={spec} qs={qs} only={qs.filter((x) => answers[x.id] !== x.answer).map((x) => x.id)} onExit={onExit} />;

  const answeredHere = cur.qs.filter((x) => answers[x.id] !== undefined).length;
  return (
    <Screen top={<>
      <div className="flex min-h-[48px] items-center gap-2">
        <button onClick={() => setExit(true)} aria-label={T('Keluar', 'Leave')} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full"><I.close /></button>
        <b className="flex-1 truncate">{t(cur.name)}</b>
        <span className={`rounded-full px-3 py-1 font-mono text-sm font-bold ${left < 60 ? 'bg-peach-soft text-peach-dark' : 'bg-cream'}`}>⏱ {mmss(Math.max(0, left))}</span>
        <button onClick={() => setGrid(!grid)} className="rounded-full bg-mint-soft px-3 py-1 text-sm font-bold text-mint-dark">{offset + i + 1}/{qs.length}</button>
      </div>
      {grid && <div className="mt-2 grid grid-cols-10 gap-1">{cur.qs.map((x, k) => <button key={x.id} onClick={() => { setI(k); setGrid(false); }} className={`h-7 rounded-md text-[11px] font-bold ${k === i ? 'bg-mint text-white' : answers[x.id] !== undefined ? 'bg-mint-soft text-mint-dark' : 'border border-line text-ink-mute'}`}>{offset + k + 1}</button>)}</div>}
    </>} foot={<div className="flex gap-2">
      <B v="line" cls="flex-1" disabled={i === 0} onClick={() => { stop(); setI(i - 1); }}>{T('Sebelumnya', 'Previous')}</B>
      {i + 1 < cur.qs.length ? <B cls="flex-1" onClick={() => { stop(); setI(i + 1); }}>{T('Berikutnya', 'Next')}</B>
        : <B cls="flex-1" onClick={() => setConfirm(true)}>{part + 1 < parts.length ? T('Bagian berikutnya', 'Next part') : T('Kirim', 'Submit')}</B>}
    </div>}>
      <div key={q.id} className="rise flex flex-1 flex-col">
        <MockQuestion q={q} no={offset + i + 1} picked={answers[q.id]} onPick={(k) => { sfx.tap(); setAnswers({ ...answers, [q.id]: k }); }} plays={plays[q.id] ?? 0} onPlay={() => setPlays((p) => ({ ...p, [q.id]: (p[q.id] ?? 0) + 1 }))} />
      </div>
      {confirm && <Pop onClose={() => setConfirm(false)}>
        <h2 className="mt-2 text-xl font-bold">{part + 1 < parts.length ? T('Lanjut ke bagian berikutnya?', 'Go to the next part?') : T('Kirim jawaban?', 'Submit your answers?')}</h2>
        <p className="mt-1 text-sm text-ink-soft">{T(`${answeredHere}/${cur.qs.length} soal di bagian ini sudah dijawab. Anda tidak bisa kembali ke bagian ini.`, `${answeredHere}/${cur.qs.length} questions answered in this part. You can't come back to it.`)}</p>
        <B cls="mt-5" onClick={nextPart}>{T('Ya, lanjut', 'Yes, continue')}</B>
        <B cls="mt-2" v="line" onClick={() => setConfirm(false)}>{T('Periksa lagi', 'Check again')}</B>
      </Pop>}
      {exit && <Pop onClose={() => setExit(false)}>
        <h2 className="mt-2 text-xl font-bold">{T('Keluar dari Tryout?', 'Leave the mock exam?')}</h2>
        <p className="mt-1 text-sm text-ink-soft">{T('Jawaban tidak disimpan.', 'Answers will not be saved.')}</p>
        <B cls="mt-5" onClick={() => setExit(false)}>{T('Lanjut ujian', 'Keep going')}</B>
        <B cls="mt-2" v="line" onClick={() => { stop(); onExit(); }}>{T('Keluar', 'Leave')}</B>
      </Pop>}
    </Screen>
  );
}

/** Latih ulang soal yang salah, dengan jawaban & pembahasan langsung. */
function RetryWrong({ spec, qs, only, onExit }: { spec: MockSpec; qs: MockQ[]; only?: string[]; onExit: () => void }) {
  const { s, T } = useText();
  const ids = only ?? s.mocks[spec.id]?.wrong ?? [];
  const list = useMemo(() => qs.filter((q) => ids.includes(q.id)), [qs]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0); const [picked, setPicked] = useState<number | undefined>(); const [ok, setOk] = useState(0); const [plays, setPlays] = useState(0);
  useEffect(() => { scrollTop(); }, [i]);
  useEffect(() => () => stop(), []);
  if (!list.length || i >= list.length) return (
    <Screen foot={<B onClick={onExit}>{T('Selesai', 'Done')}</B>}>
      <div className="flex flex-1 flex-col items-center justify-center text-center"><Ch c={s.avatar} pose="thumbs" cls="anim-pop h-40" /><h1 className="mt-3 text-2xl font-bold">{list.length ? `${ok}/${list.length} ${T('benar', 'correct')}` : T('Tidak ada soal salah', 'No mistakes to practice')}</h1></div>
    </Screen>
  );
  const q = list[i];
  return (
    <Screen top={<div className="flex min-h-[48px] items-center gap-2"><button onClick={onExit} aria-label={T('Tutup', 'Close')} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full"><I.close /></button><b className="flex-1">{T('Latih yang salah', 'Practice mistakes')}</b><span className="text-sm font-bold text-ink-mute">{i + 1}/{list.length}</span></div>}
      foot={picked !== undefined && <B onClick={() => { stop(); setPicked(undefined); setPlays(0); setI(i + 1); }}>{T('Lanjut', 'Continue')}</B>}>
      <div key={q.id} className="rise flex flex-1 flex-col">
        <MockQuestion q={q} no={i + 1} picked={picked} reveal={picked !== undefined} plays={plays} onPlay={() => setPlays(plays + 1)} onPick={(k) => { setPicked(k); if (k === q.answer) { setOk(ok + 1); sfx.ok(); act.mockFixWrong(q.id); } else sfx.bad(); }} />
      </div>
    </Screen>
  );
}
