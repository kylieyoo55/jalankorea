// Aplikasi utama: 4 tab (Belajar · Tinjauan · Tryout · Profil) dan layar penuh (pelajaran, ujian, dst.).
import { useEffect, useState } from 'react';
import { act, getDemo } from '../state/store';
import { scrollTop } from '../ui';
import { TabBar, type Tab } from '../ui/TabBar';
import Home from './home/Home';
import Lesson from './lesson/Lesson';
import MockExam from './mock/MockExam';
import MockHome from './mock/MockHome';
import Profile from './profile/Profile';
import Practice from './review/Practice';
import Review from './review/Review';
import type { Route } from './routes';
import { useText } from './shared';
import EpisodePlayer from './situations/EpisodePlayer';
import Situations from './situations/Situations';
import Test from './test/Test';

export default function MainTabs() {
  const { s, T } = useText();
  // Aplikasi ditutup di tengah pelajaran/ujian → langsung kembali ke layar itu.
  const [tab, setTab] = useState<Tab>('learn'); const [route, setRoute] = useState<Route>(() => { const a = getDemo().active; return a ? (a.r === 'test' ? { r: 'test', n: a.n, skip: a.skip } : { r: 'lesson', n: a.n }) : { r: 'tabs' }; });
  useEffect(() => { scrollTop(); }, [tab, route]);
  useEffect(() => { act.setActive(route.r === 'lesson' ? { r: 'lesson', n: route.n } : route.r === 'test' ? { r: 'test', n: route.n, skip: route.skip } : undefined); }, [route]);
  const home = () => setRoute({ r: 'tabs' });
  switch (route.r) {
    case 'lesson': return <Lesson key={route.n} n={route.n} onExit={home} onDone={() => setRoute({ r: 'test', n: route.n })} onNext={(n) => setRoute({ r: 'lesson', n })} />;
    case 'test': return <Test key={route.n + (route.skip ? 's' : '')} n={route.n} skip={route.skip} onExit={home} onStudy={() => setRoute({ r: 'lesson', n: route.n })} onNextDay={(n) => setRoute({ r: 'lesson', n })} />;
    case 'practice': return <Practice onExit={home} />;
    case 'situations': return <Situations onBack={home} go={setRoute} />;
    case 'episode': return <EpisodePlayer key={route.no} no={route.no} onExit={() => setRoute({ r: 'situations' })} />;
    case 'mock': return <MockExam key={route.id + (route.retry ? 'r' : '')} id={route.id} retry={route.retry} onExit={() => { setTab('tryout'); home(); }} />;
  }
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1">
        {tab === 'learn' && <Home go={setRoute} />}
        {tab === 'review' && <Review go={setRoute} />}
        {tab === 'tryout' && <MockHome go={setRoute} />}
        {tab === 'me' && <Profile />}
      </div>
      <TabBar tab={tab} onTab={setTab} avatar={s.avatar} labels={{ learn: T('Belajar', 'Learn'), review: T('Tinjauan', 'Review'), tryout: 'Tryout', me: T('Profil', 'Profile') }} />
    </div>
  );
}
