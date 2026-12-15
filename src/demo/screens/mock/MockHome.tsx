// Tab Tryout: ujian simulasi EPS-TOPIK, TOPIK I, dan mini TOPIK II. Nilai pertama vs. terbaik.
import { useState } from 'react';
import { KIND_INFO, KIND_NAME, MOCKS, grade, type MockKind } from '../../data/mock';
import { Art, B, Segments } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';

export default function MockHome({ go }: { go: Go }) {
  const { s, T, t } = useText();
  const [kind, setKind] = useState<MockKind>(s.track === 'eps' ? 'eps' : s.level === 3 ? 'topik2' : 'topik1');
  const sets = MOCKS.filter((m) => m.kind === kind);
  return (
    <div className="px-5 pb-6 pt-3">
      <h1 className="text-[24px] font-bold">Tryout</h1>
      <p className="text-sm text-ink-soft">{T('Ujian simulasi dengan waktu, format seperti ujian asli.', 'Timed mock exams in the real exam format.')}</p>
      <div className="mt-4"><Segments value={kind} onChange={setKind} items={(['eps', 'topik1', 'topik2'] as const).map((k) => [k, t(KIND_NAME[k])])} /></div>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-lav-soft p-3"><Art n="test" cls="h-12 w-12" /><p className="text-sm">{t(KIND_INFO[kind])}</p></div>
      <div className="mt-4 space-y-3">{sets.map((m) => {
        const r = s.mocks[m.id]; const g = r ? grade(m.kind, r.best) : null;
        return (
          <div key={m.id} className="rounded-[24px] bg-white p-4 shadow-card">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mint-soft font-bold text-mint-dark">{m.n}</span>
              <div className="min-w-0 flex-1"><b className="block">{t(m.title)}</b>
                <span className="text-xs text-ink-soft">{r ? `${T('Pertama', 'First')} ${r.first} → ${T('Terbaik', 'Best')} ${r.best} · ${r.tries}× · ${t(g!.label)}` : T('Belum dicoba', 'Not taken yet')}</span>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <B cls="min-h-[44px] flex-1 text-[15px]" onClick={() => go({ r: 'mock', id: m.id })}>{r ? T('Ulangi', 'Retake') : T('Mulai', 'Start')}</B>
              {r && r.wrong.length > 0 && <B v="line" cls="min-h-[44px] flex-1 text-[15px]" onClick={() => go({ r: 'mock', id: m.id, retry: true })}>{T(`Ulang yang salah (${r.wrong.length})`, `Redo mistakes (${r.wrong.length})`)}</B>}
            </div>
          </div>
        );
      })}</div>
      <p className="mt-4 text-center text-xs text-ink-mute">{T('Soal buatan Jalan Korea dengan gaya ujian asli, bukan soal resmi.', 'Original Jalan Korea questions in the exam style, not official papers.')}</p>
    </div>
  );
}
