import { useEffect, useState } from 'react';
import { initAuth, needsLogin, useAuth } from './lib/auth';
import Login from './pages/Login';
import { actions, useStore } from './lib/store';
import { tr } from './lib/i18n';
import { VOCAB } from './lib/data';
import { access } from './lib/access';
import { getTopic, topicWords, units, TOPICS } from './lib/topics';
import type { NextLesson, Plan } from './lib/onboarding';
import Today from './pages/Today';
import Task from './pages/Task';
import Home from './pages/Home';
import TopicPage from './pages/TopicPage';
import Study from './pages/Study';
import { LanguagePick, Onboarding, Splash, Welcome } from './pages/Start';
import { CharactersTab, Paywall, PayResult, ProfileTab, ReviewTab, Settings } from './pages/Tabs';
import { Clinic, Exam, HangulPage, Placement, Review, Roadmap } from './pages/Others';
import { Anim, Btn, Modal, OfflineBanner, TabBar, useOnline, type Tab } from './components/Ui';
import type { Vocab } from './types';

type View =
  | { name: 'tabs' }
  | { name: 'topic'; topic: string }
  | { name: 'study'; words: Vocab[]; pool: Vocab[]; char: string; color: string; title: string; mode: 'learn' | 'review'; from: View; next?: { topic: string; unit: number } }
  | { name: 'paywall' } | { name: 'paid'; ok: boolean } | { name: 'settings' }
  | { name: 'task'; task: string }
  | { name: 'review' | 'clinic' | 'exam' | 'road' | 'place' | 'hangul' };

/** Layar belajar yang memerlukan akses (uji coba atau langganan). */
const GATED = new Set(['study', 'task', 'review', 'clinic', 'exam', 'place', 'hangul']);

export default function App() {
  const s = useStore(); const t = tr(s.lang);
  const a = useAuth(); const online = useOnline();
  useEffect(() => { void initAuth(); }, []);
  const [splash, setSplash] = useState(true);
  useEffect(() => { const id = setTimeout(() => setSplash(false), 1000); return () => clearTimeout(id); }, []);
  const [tab, setTab] = useState<Tab>('home');
  const [view, setView] = useState<View>({ name: 'tabs' });
  const [trialEnd, setTrialEnd] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [view, tab]);

  const open = (v: View) => { if (GATED.has(v.name) && !access(s.trialStart, s.paidUntil).allowed) setTrialEnd(true); else setView(v); };
  const toTabs = () => setView({ name: 'tabs' });
  const openTopic = (topic: string) => setView({ name: 'topic', topic });
  const legacy = (name: string, task?: string) => open(name === 'task' ? { name: 'task', task: task! } : name === 'today' ? { name: 'tabs' } : { name } as View);
  const studyUnit = (id: string, u: number, from: View): View => {
    const tp = getTopic(id)!; const us = units(tp);
    return { name: 'study', words: us[u], pool: topicWords(tp), char: tp.char, color: tp.bar, title: `${tp.name} · Unit ${u + 1}`, mode: 'learn', from, next: u + 1 < us.length ? { topic: id, unit: u + 1 } : undefined };
  };
  const startNext = (n: NextLesson) => {
    if (n.kind === 'hangul') open({ name: 'hangul' });
    else if (n.kind === 'topic') open(studyUnit(n.topic, n.unit, { name: 'tabs' }));
    else setTab('topik');
  };
  const onPlan = (p: Plan) => {
    setTab('home');
    if (p.first === 'hangul') setView({ name: 'hangul' });
    else if (p.first === 'topic') setView(studyUnit(TOPICS[0].id, 0, { name: 'tabs' }));
    else { setTab('topik'); setView({ name: 'tabs' }); }
  };

  const offline = !online && <OfflineBanner text={t('Tidak ada koneksi internet. Progres disimpan di perangkat ini.', 'No internet connection. Progress is saved on this device.')} />;
  if (splash || a.status === 'loading') return <Splash />;
  if (!s.langChosen) return <LanguagePick />;
  if (!s.welcomed && a.status !== 'signedIn' && !a.guest) return <Welcome next={() => actions.setWelcomed()} />;
  if (needsLogin(a) || a.recovery) return <Login />;
  if (!s.onboard.done) return <>{offline}<Onboarding onStart={onPlan} /></>;

  const page = (() => {
    switch (view.name) {
      case 'topic': return <TopicPage topicId={view.topic} back={toTabs} study={(id, u) => open(studyUnit(id, u, { name: 'topic', topic: id }))} />;
      case 'study': {
        const nx = view.next;
        return <Study key={view.title} words={view.words} pool={view.pool} char={view.char} color={view.color} title={view.title} mode={view.mode} onExit={() => setView(view.from)}
          onNext={nx ? () => open(studyUnit(nx.topic, nx.unit, view.from)) : undefined} />;
      }
      case 'paywall': return <Paywall back={toTabs} onPaid={() => setView({ name: 'paid', ok: true })} />;
      case 'paid': return <PayResult ok={view.ok} done={toTabs} retry={() => setView({ name: 'paywall' })} />;
      case 'settings': return <Settings back={toTabs} redo={toTabs} />;
      case 'task': return <Task taskId={view.task} back={toTabs} />;
      case 'review': return <Review back={toTabs} />;
      case 'clinic': return <Clinic back={toTabs} />;
      case 'exam': return <Exam back={toTabs} />;
      case 'road': return <Roadmap back={toTabs} />;
      case 'place': return <Placement back={toTabs} />;
      case 'hangul': return <HangulPage back={toTabs} />;
    }
    const labels: Record<Tab, string> = { home: t('Belajar', 'Learn'), topik: 'TOPIK', review: t('Ulang', 'Review'), chars: t('Karakter', 'Characters'), profile: t('Profil', 'Profile') };
    const settings = () => setView({ name: 'settings' }), paywall = () => setView({ name: 'paywall' });
    return (
      <>
        {tab === 'home' && <Home openTopic={openTopic} openPaywall={paywall} openSettings={settings} startNext={startNext} />}
        {tab === 'topik' && <Today go={legacy} />}
        {tab === 'review' && <ReviewTab go={legacy} startWords={(words, title) => open({ name: 'study', words, pool: VOCAB, char: 'bear', color: '#7D6BC0', title, mode: 'review', from: { name: 'tabs' } })} />}
        {tab === 'chars' && <CharactersTab openTopic={openTopic} />}
        {tab === 'profile' && <ProfileTab openPaywall={paywall} openSettings={settings} />}
        <TabBar tab={tab} onTab={setTab} labels={labels} />
      </>
    );
  })();

  return (
    <>
      {offline}
      {page}
      {trialEnd && (
        <Modal label={t('Uji coba selesai', 'Trial ended')} onClose={() => setTrialEnd(false)}>
          <Anim name="party" cls="mx-auto h-28 w-28" />
          <h2 className="mt-2 text-xl font-bold">{t('Uji coba gratis 7 hari selesai', 'Your 7-day free trial has ended')}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t('Progresmu tetap tersimpan. Berlangganan untuk lanjut belajar.', 'Your progress is kept. Subscribe to keep learning.')}</p>
          <Btn cls="mt-6" onClick={() => { setTrialEnd(false); setView({ name: 'paywall' }); }}>{t('Lihat paket', 'See plans')}</Btn>
          <Btn cls="mt-2" v="ghost" onClick={() => setTrialEnd(false)}>{t('Nanti saja', 'Not now')}</Btn>
        </Modal>
      )}
    </>
  );
}
