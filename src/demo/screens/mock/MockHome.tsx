// Tab Tryout: ujian simulasi EPS-TOPIK, TOPIK I, dan mini TOPIK II.
// - Dibuka berurutan: Tryout 1 dulu, selesai → Tryout 2 terbuka, dst.
// - Kartu "Hasil saya": berapa yang selesai, nilai terbaik/terakhir/rata-rata, target.
// - "Latih semua soal salah": soal salah dari semua Tryout jenis ini; yang dijawab benar keluar dari daftar.
import { useState } from 'react';
import { KIND_INFO, KIND_NAME, MOCKS, grade, type MockKind } from '../../data/mock';
import { Art, B, Bar, Segments } from '../../ui';
import type { Go } from '../routes';
import { useText } from '../shared';

const TARGET: Record<MockKind, number> = { eps: 110, topik1: 140, topik2: 100 };

export default function MockHome({ go }: { go: Go }) {
  const { s, T, t } = useText();
  const [kind, setKind] = useState<MockKind>(s.track === 'eps' ? 'eps' : s.level === 3 ? 'topik2' : 'topik1');
  const sets = MOCKS.filter((m) => m.kind === kind);
  const recs = sets.map((m) => s.mocks[m.id]).filter((r): r is NonNullable<typeof r> => !!r);
  const lasts = recs.map((r) => r.last ?? r.best);
  const best = recs.length ? Math.max(...recs.map((r) => r.best)) : 0;
  const avg = lasts.length ? Math.round(lasts.reduce((a, b) => a + b, 0) / lasts.length) : 0;
  const wrongN = new Set(recs.flatMap((r) => r.wrong)).size;
  const target = TARGET[kind];
  return (
    <div className="px-5 pb-6 pt-3">
      <h1 className="text-[24px] font-bold">Tryout</h1>
      <p className="text-sm text-ink-soft">{T('Ujian simulasi dengan waktu, format seperti ujian asli.', 'Timed mock exams in the real exam format.')}</p>
      <div className="mt-4"><Segments value={kind} onChange={setKind} items={(['eps', 'topik1', 'topik2'] as const).map((k) => [k, t(KIND_NAME[k])])} /></div>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-lav-soft p-3"><Art n="test" cls="h-12 w-12" /><p className="text-sm">{t(KIND_INFO[kind])}</p></div>

      <section className="mt-4 rounded-[24px] bg-white p-4 shadow-card">
        <h2 className="font-bold">📊 {T('Hasil saya', 'My results')}</h2>
        {recs.length ? <>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-mint-soft p-2"><p className="text-xs text-ink-soft">{T('Terbaik', 'Best')}</p><b className="text-xl">{best}</b></div>
            <div className="rounded-2xl bg-peach-soft p-2"><p className="text-xs text-ink-soft">{T('Rata-rata', 'Average')}</p><b className="text-xl">{avg}</b></div>
            <div className="rounded-2xl bg-lav-soft p-2"><p className="text-xs text-ink-soft">{T('Selesai', 'Done')}</p><b className="text-xl">{recs.length}/{sets.length}</b></div>
          </div>
          <div className="mt-3"><Bar v={Math.min(1, avg / 200)} h={10} /></div>
          <p className={`mt-2 text-sm font-semibold ${avg >= target ? 'text-mint-dark' : 'text-peach-dark'}`}>
            {avg >= target ? T(`Rata-rata sudah di atas target ${target}. Pertahankan!`, `Your average is above the ${target} target. Keep it up!`)
              : T(`Target ${target} · kurang ${target - avg} poin lagi (rata-rata)`, `Target ${target} · ${target - avg} points to go (average)`)}
          </p>
          {wrongN > 0 && <B cls="mt-3 min-h-[44px] text-[15px]" v="line" onClick={() => go({ r: 'mock', id: `wrong:${kind}`, retry: true })}>{T(`✍️ Latih semua soal salah (${wrongN})`, `✍️ Practice all mistakes (${wrongN})`)}</B>}
        </> : <p className="mt-2 text-sm text-ink-soft">{T('Nilai muncul di sini setelah Tryout 1 selesai.', 'Your scores appear here after you finish Mock 1.')}</p>}
      </section>

      <div className="mt-4 space-y-3">{sets.map((m, k) => {
        const r = s.mocks[m.id]; const g = r ? grade(m.kind, r.best) : null;
        const open = k === 0 || !!s.mocks[sets[k - 1].id];
        return (
          <div key={m.id} className={`rounded-[24px] bg-white p-4 shadow-card ${open ? '' : 'opacity-60'}`}>
            <div className="flex items-center gap-3">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-bold ${open ? 'bg-mint-soft text-mint-dark' : 'bg-[#E6E6E6] text-ink-mute'}`}>{open ? m.n : '🔒'}</span>
              <div className="min-w-0 flex-1"><b className="block">{t(m.title)}</b>
                <span className="text-xs text-ink-soft">{r ? `${T('Pertama', 'First')} ${r.first} · ${T('Terakhir', 'Last')} ${r.last ?? r.best} · ${r.tries}×` : open ? T('Belum dicoba', 'Not taken yet') : T(`Selesaikan Tryout ${m.n - 1} dulu`, `Finish Mock ${m.n - 1} first`)}</span>
              </div>
              {r && <div className="text-right"><b className={`block text-2xl leading-none ${g!.ok ? 'text-mint-dark' : 'text-peach-dark'}`}>{r.best}</b><span className="text-[11px] text-ink-mute">{T('terbaik', 'best')}</span></div>}
            </div>
            {r && <p className={`mt-2 text-xs font-semibold ${g!.ok ? 'text-mint-dark' : 'text-peach-dark'}`}>{t(g!.label)}</p>}
            <div className="mt-3 flex gap-2">
              <B cls="min-h-[44px] flex-1 text-[15px]" disabled={!open} onClick={() => go({ r: 'mock', id: m.id })}>{!open ? T('Terkunci', 'Locked') : r ? T('Ulangi', 'Retake') : T('Mulai', 'Start')}</B>
              {r && r.wrong.length > 0 && <B v="line" cls="min-h-[44px] flex-1 text-[15px]" onClick={() => go({ r: 'mock', id: m.id, retry: true })}>{T(`Ulang yang salah (${r.wrong.length})`, `Redo mistakes (${r.wrong.length})`)}</B>}
            </div>
          </div>
        );
      })}</div>
      <p className="mt-4 text-center text-xs text-ink-mute">{T('Soal buatan Jalan Korea dengan gaya ujian asli, bukan soal resmi.', 'Original Jalan Korea questions in the exam style, not official papers.')}</p>
    </div>
  );
}
