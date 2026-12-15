// Pertanyaan awal: jalur ujian → tingkat → waktu harian → nama & teman → rencana.
import { useEffect, useState } from 'react';
import { START_DAY, type Level, type Track } from '../../data/catalog';
import { CHAR_NAME, CHARS } from '../../data/characters';
import { act } from '../../state/store';
import { Art, B, Bar, Ch, I, OptionCard, Screen, scrollTop } from '../../ui';
import { useText } from '../shared';
import PlanPreview from './PlanPreview';
import Question from './Question';

const N = 5;

export default function Onboard() {
  const { s, T } = useText();
  const [step, setStep] = useState(0); const [name, setName] = useState(s.name);
  const [track, setTrack] = useState<Track | null>(s.prog[s.track] ? s.track : null);
  const [level, setLevel] = useState<Level | null>(null);
  useEffect(() => { scrollTop(); }, [step]);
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
  if (step === 1) return (
    <Question top={top} onNext={next} c="rabbit" title={T('Seberapa jauh kamu tahu bahasa Korea?', 'How much Korean do you know?')} sub={T('Kami mulai dari tempat yang pas.', "We'll start you in the right place.")} can={!!level}>
      <OptionCard on={level === 1} onClick={() => setLevel(1)} icon={<Art n="sprout" cls="h-11 w-11" />} title={T('Belum bisa membaca Hangul', "I can't read Hangul yet")} sub={T('Mulai dari Hari 1: huruf dasar', 'Start at Day 1: the alphabet')} />
      <OptionCard on={level === 2} onClick={() => setLevel(2)} icon={<Art n="canread" cls="h-11 w-11" />} title={T('Bisa membaca Hangul', 'I can read Hangul')} sub={T(`Mulai dari Hari ${START_DAY[2]}: kata & kalimat pertama`, `Start at Day ${START_DAY[2]}: first words & sentences`)} />
      <OptionCard on={level === 3} onClick={() => setLevel(3)} icon={<Art n="words" cls="h-11 w-11" />} title={track === 'life' ? T('Menengah (bisa ngobrol sederhana)', 'Intermediate (can hold simple chats)') : T('Menengah (persiapan TOPIK II 3–4급)', 'Intermediate (aiming for TOPIK II level 3–4)')} sub={T(`Mulai dari Hari ${START_DAY[3]}: tata bahasa menengah`, `Start at Day ${START_DAY[3]}: intermediate grammar`)} />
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
  return (
    <Screen top={top} foot={<B onClick={() => { act.startTrack(t2, lv); act.set({ onboarded: true }); }}>{T(`Mulai Hari ${START_DAY[lv]}`, `Start Day ${START_DAY[lv]}`)}</B>}>
      <PlanPreview track={t2} level={lv} daily={s.daily} />
    </Screen>
  );
}
