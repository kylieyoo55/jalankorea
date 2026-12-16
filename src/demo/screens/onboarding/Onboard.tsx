// Pertanyaan awal: jalur ujian → tingkat → waktu harian → nama & teman → rencana.
import { useEffect, useState } from 'react';
import { START_CH, type Level, type Track } from '../../data/catalog';
import { CHAR_NAME, CHARS } from '../../data/characters';
import { act } from '../../state/store';
import { Art, B, Bar, Ch, I, OptionCard, Screen, scrollTop } from '../../ui';
import { useText } from '../shared';
import Placement from './Placement';
import PlanPreview from './PlanPreview';
import Question from './Question';

const N = 5;

export default function Onboard() {
  const { s, T } = useText();
  const [step, setStep] = useState(0); const [name, setName] = useState(s.name);
  const [track, setTrack] = useState<Track | null>(s.prog[s.track] ? s.track : null);
  const [level, setLevel] = useState<Level | null>(null); const [placing, setPlacing] = useState(false);
  useEffect(() => { scrollTop(); }, [step, placing]);
  const next = () => setStep(step + 1);
  const top = <div className="flex min-h-[48px] items-center gap-3">
    {step > 0 ? <button onClick={() => setStep(step - 1)} aria-label={T('Kembali', 'Back')} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full"><I.back /></button> : <span className="w-9" />}
    <div className="flex-1"><Bar v={(step + 1) / N} /></div><span className="w-9 text-right text-sm font-semibold text-ink-mute">{step + 1}/{N}</span>
  </div>;

  if (step === 0) return (
    <Question top={top} onNext={next} c="tiger" title={T('Untuk apa kamu belajar bahasa Korea?', 'Why are you learning Korean?')} can={!!track}>
      <OptionCard on={track === 'eps'} onClick={() => setTrack('eps')} icon={<Art n="scooter" cls="h-11 w-11" />} title="EPS-TOPIK" sub={T('Untuk kerja di Korea (pabrik, pertanian, dll.)', 'To work in Korea (factory, farming, etc.)')} />
      <OptionCard on={track === 'topik'} onClick={() => setTrack('topik')} icon={<Art n="test" cls="h-11 w-11" />} title="TOPIK I → II" sub={T('Untuk kuliah, visa, atau naik level', 'For study, visas, or levelling up')} />
      <OptionCard on={track === 'life'} onClick={() => setTrack('life')} icon={<Art n="chat" cls="h-11 w-11" />} title={T('Sehari-hari & Hobi', 'Everyday & Hobby')} sub={T('Untuk jalan-jalan, K-drama, K-pop & teman Korea', 'For travel, K-dramas, K-pop & Korean friends')} />
    </Question>
  );
  if (step === 1 && placing) return <Placement top={top} onBack={() => setPlacing(false)} onDone={(lv) => { setLevel(lv); setPlacing(false); next(); }} />;
  if (step === 1) return (
    <Question top={top} onNext={next} c="rabbit" title={T('Seberapa jauh kamu tahu bahasa Korea?', 'How much Korean do you know?')} sub={T('Kami mulai dari tempat yang pas.', "We'll start you in the right place.")} can={!!level}>
      <OptionCard on={level === 1} onClick={() => setLevel(1)} icon={<Art n="sprout" cls="h-11 w-11" />} title={T('완전 처음 · Belum bisa membaca Hangul', "완전 처음 · I can't read Hangul yet")} sub={T('Mulai dari 챕터 1: huruf dasar', 'Start at 챕터 1: the alphabet')} />
      <OptionCard on={level === 2} onClick={() => setLevel(2)} icon={<Art n="canread" cls="h-11 w-11" />} title={T('초급 · Pemula (bisa membaca Hangul)', '초급 · Beginner (I can read Hangul)')} sub={T(`Mulai dari 챕터 ${START_CH[2]}: kata & kalimat pertama`, `Start at 챕터 ${START_CH[2]}: first words & sentences`)} />
      <OptionCard on={level === 3} onClick={() => setLevel(3)} icon={<Art n="words" cls="h-11 w-11" />} title={track === 'life' ? T('중급 · Menengah (bisa ngobrol sederhana)', '중급 · Intermediate (can hold simple chats)') : T('중급 · Menengah (TOPIK I 2급 / lulus EPS)', '중급 · Intermediate (TOPIK I level 2 / passed EPS)')} sub={T(`Mulai dari 챕터 ${START_CH[3]}: tata bahasa menengah`, `Start at 챕터 ${START_CH[3]}: intermediate grammar`)} />
      <OptionCard on={level === 4} onClick={() => setLevel(4)} icon={<Art n="badge" cls="h-11 w-11" />} title={track === 'life' ? T('고급 · Mahir (bisa ngobrol lancar)', '고급 · Advanced (I chat comfortably)') : T('고급 · Mahir (TOPIK II 3급 ke atas)', '고급 · Advanced (TOPIK II level 3+)')} sub={T(`Mulai dari 챕터 ${START_CH[4]}: ungkapan & tulisan mahir`, `Start at 챕터 ${START_CH[4]}: advanced expressions & writing`)} />
      <button onClick={() => setPlacing(true)} className="flex w-full items-center gap-4 rounded-2xl border-2 border-dashed border-mint bg-mint-soft p-4 text-left">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl">🤔</span>
        <span className="flex-1"><b className="block text-[16px]">{T('Tidak yakin? Ikuti tes level', 'Not sure? Take the level test')}</b><span className="text-sm text-ink-soft">{T('10 soal · kami pilihkan tingkat yang pas', '10 questions · we pick the right level for you')}</span></span>
        <I.chev cls="h-5 w-5 text-mint-dark" />
      </button>
    </Question>
  );
  if (step === 2) return (
    <Question top={top} onNext={next} c="otter" title={T('Berapa lama belajar setiap hari?', 'How long will you study each day?')} can>
      {([[15, 't15', T('Santai', 'Casual')], [30, 't30', T('Rutin (disarankan)', 'Regular (recommended)')], [60, 't60', T('Serius', 'Serious')]] as const).map(([m, ic, l]) => <OptionCard key={m} on={s.daily === m} onClick={() => act.set({ daily: m })} icon={<Art n={ic} cls="h-11 w-11" />} title={`${m} ${T('menit', 'minutes')}`} sub={l} />)}
    </Question>
  );
  if (step === 3) return (
    <Question top={top} c={s.avatar} title={T('Siapa namamu?', "What's your name?")} sub={T('Pilih juga teman belajarmu.', 'Also pick your study buddy.')} can={name.trim().length > 0} onNext={() => { act.set({ name: name.trim() }); next(); }}>
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder={T('Nama panggilan', 'Nickname')} className="h-14 w-full rounded-2xl border-2 border-line bg-white px-4 text-lg outline-none focus:border-mint" />
      <div className="grid grid-cols-3 gap-3">{CHARS.map((c) => (
        <button key={c} onClick={() => act.set({ avatar: c })} aria-pressed={s.avatar === c} className={`flex flex-col items-center rounded-2xl border-2 bg-white p-2 ${s.avatar === c ? 'border-mint bg-mint-soft' : 'border-line'}`}><Ch c={c} cls="h-16" /><span className="text-sm font-semibold">{CHAR_NAME[c]}</span></button>
      ))}</div>
    </Question>
  );
  const t2 = track ?? 'eps'; const lv = level ?? 1;
  const start = () => { act.startTrack(t2, lv); act.set({ onboarded: true }); };
  return (
    <Screen top={top} foot={<B onClick={start}>{T('Mulai ', 'Start ')}<span className="kr">챕터 {START_CH[lv]}</span></B>}>
      <PlanPreview track={t2} level={lv} daily={s.daily} onStart={start} />
    </Screen>
  );
}
