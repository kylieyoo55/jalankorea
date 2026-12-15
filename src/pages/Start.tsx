import { useState, type ReactNode } from 'react';
import { actions, useStore } from '../lib/store';
import { tr } from '../lib/i18n';
import { planFor, recommendDaily, recommendPath, type Daily, type ExamWhen, type Goal, type Plan, type SelfLevel, type StartPath } from '../lib/onboarding';
import { NSTEP } from '../lib/data';
import { Anim, Btn, CharImg, Choice, Full, I, Pill } from '../components/Ui';
import { Placement } from './Others';

// ---------------- S00 Pilih bahasa (sekali, sebelum sambutan) ----------------
/** Bahasa perangkat: Indonesia/Melayu → id, bahasa lain → en. */
export function deviceLang(): 'id' | 'en' {
  if (typeof navigator === 'undefined') return 'id';
  const ls = [...(navigator.languages ?? []), navigator.language].filter(Boolean);
  if (!ls.length) return 'id';
  return /^(id|in|ms)\b/i.test(ls[0]) ? 'id' : 'en';
}
export function LanguagePick() {
  const [pick, setPick] = useState<'id' | 'en'>(deviceLang);
  const opts = [['id', 'ID', 'Bahasa Indonesia', 'Belajar bahasa Korea dalam bahasa Indonesia'], ['en', 'EN', 'English', 'Learn Korean in English']] as const;
  return (
    <Full foot={<Btn onClick={() => actions.chooseLang(pick)}>{pick === 'id' ? 'Lanjut' : 'Continue'}</Btn>}>
      <div className="flex flex-1 flex-col justify-center">
        <div className="text-center">
          <CharImg char="tiger" cls="anim-float mx-auto h-32" />
          <h1 className="mt-4 text-[24px] font-bold">Pilih bahasa</h1>
          <p className="text-[15px] text-ink-soft">Choose your language</p>
        </div>
        <div className="mt-8 space-y-3">
          {opts.map(([id, flag, title, sub]) => <Choice key={id} on={pick === id} onClick={() => setPick(id)} icon={<span className="text-sm font-bold">{flag}</span>} title={title} sub={sub} />)}
        </div>
        <p className="mt-4 text-center text-xs text-ink-mute">{pick === 'id' ? 'Bisa diubah nanti di Pengaturan.' : 'You can change this later in Settings.'}</p>
      </div>
    </Full>
  );
}

// ---------------- S01 Splash ----------------
export function Splash() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-cream px-8 text-center" role="status" aria-label="Jalan Korea">
      <CharImg char="tiger" cls="anim-float h-40" />
      <p className="mt-5 text-[30px] font-bold tracking-tight">Jalan Korea</p>
      <p className="mt-1 text-sm text-ink-soft">Belajar bahasa Korea untuk EPS-TOPIK</p>
      <div className="mt-8 h-1.5 w-28 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-mint" style={{ animation: 'splash-bar 1.2s ease-in-out both' }} /></div>
    </div>
  );
}

// ---------------- S02 Selamat datang + bahasa ----------------
export function Welcome({ next }: { next: () => void }) {
  const s = useStore(); const t = tr(s.lang);
  const [i, setI] = useState(0);
  const slides: { char: string; bg: string; title: string; sub: string }[] = [
    { char: 'magpie', bg: '#D9F2EA', title: t('Selamat datang!', 'Welcome!'), sub: t('Jalan-jalan di Korea bersama 6 teman: minimarket, kurir, kantor, jajanan, kereta, dan kafe.', 'Walk around Korea with 6 friends: the minimarket, deliveries, the office, street food, the subway and a café.') },
    { char: 'otter', bg: '#FFE3D8', title: t('15 kata sehari', '15 words a day'), sub: t('Lihat kartu kata, lalu jawab kuis singkat. Kata yang hampir lupa muncul lagi.', 'Look at word cards, then take a short quiz. Words you are about to forget come back.') },
    { char: 'rabbit', bg: '#ECE6FA', title: t('Siap EPS-TOPIK', 'Ready for EPS-TOPIK'), sub: t('1.000+ soal latihan dan ujian percobaan seperti ujian asli.', '1,000+ practice questions and mock exams like the real test.') },
  ];
  const sl = slides[i];
  return (
    <Full foot={<div className="space-y-2">
      <Btn onClick={() => (i < slides.length - 1 ? setI(i + 1) : (actions.setWelcomed(), next()))}>{i < slides.length - 1 ? t('Lanjut', 'Next') : t('Mulai', 'Get started')}</Btn>
      <Btn v="ghost" onClick={() => { actions.setWelcomed(); next(); }}>{t('Saya sudah punya akun', 'I already have an account')}</Btn>
    </div>}>
      <div className="flex justify-end">
        <div className="flex rounded-full border border-line bg-white p-1 text-xs font-semibold" role="group" aria-label={t('Bahasa', 'Language')}>
          {(['id', 'en'] as const).map((l) => <button key={l} onClick={() => actions.setLang(l)} className={`min-h-[36px] rounded-full px-3 ${s.lang === l ? 'bg-ink text-white' : 'text-ink-soft'}`}>{l === 'id' ? 'Indonesia' : 'English'}</button>)}
        </div>
      </div>
      <div key={i} className="rise flex flex-1 flex-col items-center justify-center text-center">
        <div className="flex h-56 w-56 items-end justify-center rounded-full" style={{ background: sl.bg }}><CharImg char={sl.char} cls="anim-float h-52" /></div>
        <h1 className="mt-8 text-[26px] font-bold">{sl.title}</h1>
        <p className="mt-2 max-w-xs text-[15px] text-ink-soft">{sl.sub}</p>
        <div className="mt-6 flex gap-2" aria-hidden="true">{slides.map((_, k) => <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-mint' : 'w-2 bg-line'}`} />)}</div>
      </div>
    </Full>
  );
}

// ---------------- S06–S10 Onboarding, S11 tes, S12 rencana ----------------
type QId = 'goal' | 'exam' | 'level' | 'path' | 'daily';
export function Onboarding({ onStart }: { onStart: (p: Plan) => void }) {
  const s = useStore(); const t = tr(s.lang); const o = s.onboard;
  const order: QId[] = o.goal === 'exam' ? ['goal', 'exam', 'level', 'path', 'daily'] : ['goal', 'level', 'path', 'daily'];
  const [q, setQ] = useState<QId | 'test' | 'plan'>('goal');
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const idx = order.indexOf(q as QId);
  const pick = (k: QId, p: Parameters<typeof actions.setOnboard>[0]) => { actions.setOnboard(p); setPicked({ ...picked, [k]: true }); };
  const next = () => {
    if (q === 'daily') { setQ(o.path === 'test' ? 'test' : 'plan'); return; }
    const n = order[idx + 1];
    // saran otomatis untuk pertanyaan berikutnya, kecuali sudah dipilih
    if (n === 'path' && !picked.path) actions.setOnboard({ path: recommendPath(o.level) });
    if (n === 'daily' && !picked.daily) actions.setOnboard({ daily: recommendDaily(o) });
    setQ(n);
  };
  const back = () => (q === 'plan' ? setQ('daily') : idx > 0 ? setQ(order[idx - 1]) : undefined);

  if (q === 'test') return <Placement back={() => setQ('plan')} onResult={(start) => { actions.setOnboard({ placedStep: start }); setQ('plan'); }} />;
  if (q === 'plan') return <PlanScreen back={back} redo={() => setQ('goal')} start={(p) => { actions.completeOnboard(p.step, p.needHangul); onStart(p); }} />;

  const ask = (art: Parameters<typeof Anim>[0]['name'], title: string, body: ReactNode) => (
    <Full onBack={idx > 0 ? back : undefined} progress={(idx + 1) / order.length} label={`${idx + 1}/${order.length}`}
      foot={<Btn onClick={next} disabled={!picked[q] && q !== 'path' && q !== 'daily'}>{t('Lanjut', 'Next')}</Btn>}>
      <div className="flex flex-col items-center pt-4 text-center"><Anim name={art} cls="anim-float h-28 w-28" /><h1 className="mt-4 text-[22px] font-bold leading-snug">{title}</h1></div>
      <div className="mt-6 space-y-3">{body}</div>
    </Full>
  );
  const rec = t('Disarankan', 'Recommended');
  switch (q) {
    case 'goal': {
      const opts: [Goal, string, string][] = [
        ['exam', t('Lulus EPS-TOPIK dan kerja di Korea', 'Pass EPS-TOPIK and work in Korea'), t('Latihan soal dan ujian percobaan', 'Practice questions and mock exams')],
        ['passed', t('Sudah lulus, bersiap berangkat', 'Already passed, getting ready to go'), t('Bahasa kerja dan sehari-hari', 'Work and everyday Korean')],
        ['life', t('Hidup, jalan-jalan, K-culture', 'Living, travel, K-culture'), t('Kata dan ungkapan sehari-hari', 'Everyday words and phrases')],
      ];
      return ask('target', t('Kenapa kamu belajar bahasa Korea?', 'Why are you learning Korean?'), opts.map(([v, a, b]) => <Choice key={v} on={picked.goal && o.goal === v} onClick={() => pick('goal', { goal: v })} title={a} sub={b} />));
    }
    case 'exam': {
      const opts: [ExamWhen, string][] = [['1m', t('Kurang dari 1 bulan', 'Within 1 month')], ['3m', t('1 sampai 3 bulan', '1 to 3 months')], ['6m', t('3 sampai 6 bulan', '3 to 6 months')], ['later', t('Lebih dari 6 bulan', 'More than 6 months')], ['unknown', t('Belum tahu', 'Not sure yet')]];
      return ask('calendar', t('Kapan ujian EPS-TOPIK-mu?', 'When is your EPS-TOPIK exam?'), <>
        {opts.map(([v, a]) => <Choice key={v} on={picked.exam && o.exam === v && !o.examDate} onClick={() => pick('exam', { exam: v, examDate: null })} title={a} />)}
        <label className="flex min-h-[52px] items-center gap-3 rounded-card border-2 border-dashed border-line bg-white px-4 text-sm text-ink-soft">
          <I.cal cls="h-5 w-5 shrink-0" />
          {t('Tanggal pasti', 'Exact date')}
          <input type="date" value={o.examDate ?? ''} min={new Date().toISOString().slice(0, 10)} onChange={(e) => pick('exam', { examDate: e.target.value || null })} className="ml-auto bg-transparent text-ink outline-none" aria-label={t('Tanggal ujian', 'Exam date')} />
        </label>
      </>);
    }
    case 'level': {
      const opts: [SelfLevel, string, string | undefined][] = [
        [0, t('Baru mulai. Belum bisa baca Hangul', 'Brand new. I can’t read Hangul'), t('Contoh: belum bisa membaca 안녕하세요', 'e.g. can’t read 안녕하세요 yet')],
        [1, t('Bisa baca Hangul, tahu sedikit kata', 'I can read Hangul and know a few words'), t('Contoh: 사과, 물, 감사합니다', 'e.g. 사과, 물, 감사합니다')],
        [2, t('Bisa baca kalimat mudah dan ngobrol singkat', 'I can read easy sentences and chat a little'), t('Contoh: bisa menjawab 어디에 가요?', 'e.g. can answer 어디에 가요?')],
        [3, t('Pernah belajar atau ikut ujian EPS-TOPIK', 'I have studied for or taken EPS-TOPIK'), undefined],
      ];
      return ask('level', t('Seberapa jauh bahasa Korea-mu sekarang?', 'How much Korean do you know now?'), opts.map(([v, a, b]) => <Choice key={v} on={picked.level && o.level === v} onClick={() => pick('level', { level: v })} title={a} sub={b && <span className="kr">{b}</span>} />));
    }
    case 'path': {
      const r = recommendPath(o.level);
      const opts: [StartPath, string, string][] = [
        ['basic', t('Dari dasar, pelan-pelan', 'From the basics, step by step'), o.level === 0 ? t('Hangul → kata minimarket → TOPIK langkah 1', 'Hangul → minimarket words → TOPIK step 1') : t('Kata minimarket → TOPIK langkah 1', 'Minimarket words → TOPIK step 1')],
        ['test', t('Tentukan lewat tes level', 'Decide with a level test'), t('Sekitar 10 menit. Hasilnya menentukan langkah awal TOPIK.', 'About 10 minutes. The result sets your TOPIK starting step.')],
        ['topik', t('Langsung kursus TOPIK langkah 1', 'Go straight to TOPIK step 1'), o.level === 0 ? t('Kami tetap sarankan Hangul dulu, jauh lebih mudah', 'We still suggest Hangul first, it makes things much easier') : t('84 langkah persiapan ujian', '84-step exam course')],
      ];
      return ask('test', t('Mau mulai dari mana?', 'Where do you want to start?'), opts.map(([v, a, b]) => <Choice key={v} on={o.path === v} onClick={() => pick('path', { path: v })} title={a} sub={b} badge={v === r ? rec : undefined} />));
    }
    case 'daily': {
      const r = recommendDaily(o);
      const opts: [Daily, string, string][] = [
        [15, t('15 menit, santai', '15 min, relaxed'), t('1 unit kata', '1 word unit')],
        [30, t('30 menit, rutin', '30 min, steady'), t('1 unit kata + ulangan', '1 word unit + review')],
        [60, t('1 jam, serius', '1 hour, focused'), t('1 sesi kursus TOPIK', '1 TOPIK course session')],
        [120, t('2 jam, persiapan ujian', '2 hours, exam prep'), t('2 sesi TOPIK (kecepatan standar, 96 minggu)', '2 TOPIK sessions (standard pace, 96 weeks)')],
      ];
      return ask('clock', t('Berapa lama belajar setiap hari?', 'How long will you study each day?'), opts.map(([v, a, b]) => <Choice key={v} on={o.daily === v} onClick={() => pick('daily', { daily: v })} title={a} sub={b} badge={v === r ? rec : undefined} />));
    }
  }
}

// ---------------- S12 Rencana belajar ----------------
function PlanScreen({ back, redo, start }: { back: () => void; redo: () => void; start: (p: Plan) => void }) {
  const s = useStore(); const t = tr(s.lang); const o = s.onboard;
  const p = planFor(o);
  const lvl = [t('Pemula', 'Beginner'), t('Dasar', 'Basic'), t('Dasar atas', 'Upper basic'), t('Menengah', 'Intermediate')][o.level];
  const routeName = { hangul: t('Dasar Hangul', 'Hangul basics'), store: t('Kata minimarket', 'Minimarket words'), topik: `TOPIK ${t('langkah', 'step')} ${p.step}` };
  const dailyTxt = { 15: t('15 menit', '15 min'), 30: t('30 menit', '30 min'), 60: t('1 jam', '1 hour'), 120: t('2 jam', '2 hours') }[o.daily];
  return (
    <Full onBack={back} foot={<div className="space-y-2"><Btn onClick={() => start(p)}>{t('Mulai pelajaran pertama', 'Start my first lesson')}</Btn><Btn v="ghost" onClick={redo}>{t('Ubah jawaban', 'Change answers')}</Btn></div>}>
      <div className="flex flex-col items-center text-center"><Anim name="trophy" cls="anim-pop h-28 w-28" /><h1 className="mt-3 text-[24px] font-bold">{t('Rencana belajarmu', 'Your study plan')}</h1></div>
      <div className="mt-5 space-y-3">
        <div className="rounded-card border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-mute">{t('Titik mulai', 'Starting point')}</p>
          <p className="mt-1 text-lg font-semibold">{lvl} · TOPIK {t('langkah', 'step')} {p.step} / {NSTEP}</p>
          {o.placedStep !== null && <p className="text-sm text-ink-soft">{t('Dari hasil tes level', 'From your level test')}</p>}
        </div>
        <div className="rounded-card border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-mute">{t('Jalurmu', 'Your path')}</p>
          <ol className="mt-3 flex items-center gap-2">
            {p.route.map((r, k) => <li key={r} className="flex flex-1 items-center gap-2"><span className={`flex-1 rounded-xl px-2 py-2.5 text-center text-[13px] font-semibold ${k === 0 ? 'bg-mint text-white' : 'bg-cream-deep text-ink-soft'}`}>{routeName[r]}</span>{k < p.route.length - 1 && <I.chev cls="h-4 w-4 shrink-0 text-ink-mute" />}</li>)}
          </ol>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-card border border-line bg-white p-4"><p className="text-xs text-ink-mute">{t('Target harian', 'Daily goal')}</p><p className="mt-1 text-lg font-semibold">{dailyTxt}</p></div>
          <div className="rounded-card border border-line bg-white p-4"><p className="text-xs text-ink-mute">{t('Sampai ujian', 'Until the exam')}</p><p className="mt-1 text-lg font-semibold">{p.weeks === null ? '–' : t(`${p.weeks} minggu`, `${p.weeks} weeks`)}</p>{p.reach !== null && <p className="text-xs text-ink-soft">{t(`≈ ${Math.round(p.reach * 100)}% kursus`, `≈ ${Math.round(p.reach * 100)}% of the course`)}</p>}</div>
        </div>
        {p.tight && <p className="rounded-card bg-peach-soft p-4 text-sm text-ink">{t('Ujianmu sudah dekat. Tambah waktu belajar harian, atau fokus ke ujian percobaan dan klinik titik lemah.', 'Your exam is close. Study more each day, or focus on mock exams and the weak-spot clinic.')}</p>}
        {p.needHangul && p.first !== 'hangul' && <p className="rounded-card bg-lav-soft p-4 text-sm">{t('Belajar Hangul dulu akan membuat semuanya jauh lebih mudah. Tombolnya ada di atas kursus TOPIK.', 'Learning Hangul first makes everything much easier. You’ll find it at the top of the TOPIK course.')}</p>}
        <div className="flex justify-center"><Pill>{t('7 hari pertama gratis semua', 'Everything is free for the first 7 days')}</Pill></div>
      </div>
    </Full>
  );
}
