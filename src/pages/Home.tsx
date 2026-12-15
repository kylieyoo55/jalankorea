import { useState } from 'react';
import { useStore } from '../lib/store';
import { meaning, tr } from '../lib/i18n';
import { HANGUL, VOCAB } from '../lib/data';
import { dstr } from '../lib/srs';
import { speak } from '../lib/speech';
import { TOPICS, units, currentUnit, knownCount, levelOf, getTopic } from '../lib/topics';
import { access, PAYMENTS_READY } from '../lib/access';
import { dailyXpGoal, nextLesson, type NextLesson } from '../lib/onboarding';
import { Bar, Btn, CharImg, I, IconBtn, Pill, Screen, Sheet, TabHeader } from '../components/Ui';
import { TASKS } from './Today';

/** S13 Beranda "Belajar". */
export default function Home({ openTopic, openPaywall, openSettings, startNext }: {
  openTopic: (id: string) => void; openPaywall: () => void; openSettings?: () => void; startNext?: (n: NextLesson) => void;
}) {
  const s = useStore(); const t = tr(s.lang);
  const lv = levelOf(s.xp);
  const learned = Object.keys(s.known).length;
  const acc = access(s.trialStart, s.paidUntil);
  const goal = dailyXpGoal(s.onboard.daily); const today = s.days[dstr()] ?? 0;
  const nx = nextLesson(s);
  const [search, setSearch] = useState(false);

  const nxInfo = (() => {
    if (nx.kind === 'hangul') return { char: 'rabbit', title: t('Dasar Hangul', 'Hangul basics'), sub: `${HANGUL[nx.lesson].t} · ${HANGUL[nx.lesson].ko}` };
    if (nx.kind === 'topic') { const tp = getTopic(nx.topic)!; return { char: tp.char, title: `${t(tp.id_, tp.en)} · Unit ${nx.unit + 1}`, sub: `${tp.name} · ${units(tp)[nx.unit].length} ${t('kata', 'words')}` }; }
    const next = TASKS[Math.min(nx.done, TASKS.length - 1)];
    return { char: 'bear', title: `TOPIK · ${t('Langkah', 'Step')} ${nx.step}`, sub: `${nx.done}/9 · ${t(next.id_, next.en)}` };
  })();

  return (
    <Screen>
      <TabHeader title={t('Belajar', 'Learn')} right={<>
        <IconBtn label={t('Cari kata', 'Search words')} onClick={() => setSearch(true)}><I.search /></IconBtn>
        {openSettings && <IconBtn label={t('Pengaturan', 'Settings')} onClick={openSettings}><I.gear /></IconBtn>}
      </>} />

      <section className="rounded-card border border-line bg-white p-4 shadow-card">
        <div className="flex items-center gap-4">
          <XpRing value={today} goal={goal} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Level {lv.level} <span className="font-normal text-ink-mute">· {s.xp} XP</span></p>
            <div className="mt-1.5"><Bar value={lv.into / lv.need} h={8} /></div>
            <div className="mt-2.5 flex gap-4 text-[13px] text-ink-soft">
              <span className="flex items-center gap-1"><I.flame cls="h-4 w-4 text-peach-dark" />{s.streak} {t('hari', s.streak === 1 ? 'day' : 'days')}</span>
              <span className="flex items-center gap-1"><I.book cls="h-4 w-4 text-mint" />{learned} {t('kata', 'words')}</span>
            </div>
          </div>
        </div>
      </section>

      {startNext && (
        <section className="flex items-center gap-3 rounded-card bg-mint p-4 text-white shadow-card">
          <CharImg char={nxInfo.char} cls="h-16 w-16 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-white/80">{t('Belajar hari ini', "Today's lesson")}</p>
            <p className="truncate font-semibold">{nxInfo.title}</p>
            <p className="kr truncate text-xs text-white/80">{nxInfo.sub}</p>
          </div>
          <button onClick={() => startNext(nx)} className="min-h-[44px] shrink-0 rounded-xl bg-white px-4 text-sm font-semibold text-mint-dark">{t('Mulai', 'Start')}</button>
        </section>
      )}

      {acc.paid ? null : acc.inTrial ? (
        <button onClick={openPaywall} className="flex min-h-[48px] w-full items-center justify-between rounded-card bg-lav-soft px-4 py-3 text-left text-sm">
          <span className="font-semibold text-lav-dark">{t(`Uji coba gratis: sisa ${acc.daysLeft} hari`, `Free trial: ${acc.daysLeft} ${acc.daysLeft === 1 ? 'day' : 'days'} left`)}</span>
          <span className="flex items-center text-ink-soft">{t('Lihat paket', 'See plans')}<I.chev cls="h-4 w-4" /></span>
        </button>
      ) : PAYMENTS_READY ? (
        <Btn v="danger" onClick={openPaywall}>{t('Uji coba selesai. Berlangganan untuk lanjut', 'Trial ended. Subscribe to continue')}</Btn>
      ) : null}

      <h2 className="pt-1 text-base font-semibold">{t('Situasi di Korea', 'Situations in Korea')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {TOPICS.map((tp) => {
          const us = units(tp); const ui = currentUnit(tp, s.known);
          const all = us.reduce((a, u) => a + u.length, 0), k = us.reduce((a, u) => a + knownCount(u, s.known), 0);
          const done = k === all;
          return (
            <button key={tp.id} onClick={() => openTopic(tp.id)} className="overflow-hidden rounded-card text-left shadow-card" style={{ background: tp.bg }}>
              <div className="flex h-32 items-end justify-center pt-3">
                <CharImg char={tp.char} cls="h-[116px] translate-y-1" alt={tp.name} />
              </div>
              <div className="space-y-1.5 bg-white/70 p-3">
                <p className="flex items-center justify-between text-[15px] font-semibold">{tp.name}{done && <I.star cls="h-4 w-4 text-peach-dark" />}</p>
                <p className="truncate text-xs text-ink-soft">{t(tp.id_, tp.en)} · <span className="kr">{tp.ko}</span></p>
                <Bar value={k / all} color={tp.bar} track="rgba(255,255,255,.9)" h={6} />
                <p className="text-[11px] font-medium text-ink-mute">{done ? t('Selesai!', 'Completed!') : `Unit ${ui + 1} · ${Math.round((k / all) * 100)}%`}</p>
              </div>
            </button>
          );
        })}
      </div>
      {search && <SearchSheet lang={s.lang} onClose={() => setSearch(false)} />}
    </Screen>
  );
}

/** Cincin target XP harian. */
function XpRing({ value, goal }: { value: number; goal: number }) {
  const r = 26, c = 2 * Math.PI * r, p = Math.min(1, value / goal);
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" role="img" aria-label={`${value}/${goal} XP`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke="#E3F5EF" strokeWidth="7" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="#48BCA2" strokeWidth="7" strokeDasharray={`${c * p} ${c}`} strokeLinecap="round" transform="rotate(-90 32 32)" />
      <text x="32" y="31" textAnchor="middle" fontSize="13" fontWeight="700" fill="#242528">{value}</text>
      <text x="32" y="43" textAnchor="middle" fontSize="8" fill="#9A958E">/{goal}</text>
    </svg>
  );
}

function SearchSheet({ lang, onClose }: { lang: 'id' | 'en'; onClose: () => void }) {
  const t = tr(lang); const [q, setQ] = useState('');
  const k = q.trim().toLowerCase();
  const hits = k ? VOCAB.filter((w) => w.ko.includes(k) || meaning(w, lang).toLowerCase().includes(k)).slice(0, 30) : [];
  return (
    <Sheet label={t('Cari kata', 'Search words')} onClose={onClose}>
      <div className="flex items-center gap-2 rounded-card border-2 border-line bg-white px-3">
        <I.search cls="h-5 w-5 text-ink-mute" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Kata Korea atau artinya', 'Korean word or meaning')} className="min-h-[48px] flex-1 bg-transparent outline-none" />
      </div>
      <ul className="mt-3 max-h-[50vh] divide-y divide-line overflow-y-auto">
        {hits.map((w) => (
          <li key={w.id}><button onClick={() => speak(w.ko)} className="flex min-h-[48px] w-full items-center gap-3 text-left"><b className="kr text-lg">{w.ko}</b><span className="flex-1 truncate text-sm text-ink-soft">{meaning(w, lang)}</span><I.volume cls="h-5 w-5 text-ink-mute" /></button></li>
        ))}
        {k && !hits.length && <li className="py-6 text-center text-sm text-ink-mute">{t('Tidak ditemukan', 'No results')}</li>}
      </ul>
      {!k && <p className="py-4 text-center"><Pill tone="gray">{VOCAB.length} {t('kata', 'words')}</Pill></p>}
    </Sheet>
  );
}
