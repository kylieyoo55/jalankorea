// Pintu masuk aplikasi demo: pembuka → bahasa → masuk → pertanyaan awal → aplikasi utama.
import { useEffect, useState } from 'react';
import { getClient, getRemember, supabaseConfigured } from '../lib/supabase';
import { act, useDemo } from './state/store';
import { startSync } from './state/sync';
import MainTabs from './screens/MainTabs';
import Onboard from './screens/onboarding/Onboard';
import Auth from './screens/start/Auth';
import LangPick from './screens/start/LangPick';
import Splash from './screens/start/Splash';

export default function App() {
  const s = useDemo();
  const [splash, setSplash] = useState(true);
  // "Ingat saya" mati + browser sempat ditutup → keluar dari akun (kemajuan tetap tersimpan di akun).
  useState(() => {
    try {
      if (!getRemember() && !sessionStorage.getItem('jalanAlive') && s.auth && s.auth !== 'guest') act.set({ auth: null, email: undefined });
      sessionStorage.setItem('jalanAlive', '1');
    } catch { /* abaikan */ }
  });
  useEffect(() => { const id = setTimeout(() => setSplash(false), 1300); return () => clearTimeout(id); }, []);
  // Kembali dari login Google: ambil sesi Supabase, lalu mulai sinkron kemajuan.
  useEffect(() => {
    startSync();
    if (!supabaseConfigured()) return;
    getClient().then(async (c) => {
      if (!c) return;
      const { data } = await c.auth.getSession();
      const u = data.session?.user;
      if (u && (!s.auth || s.auth === 'guest')) act.set({ auth: u.app_metadata?.provider === 'google' ? 'google' : 'email', email: u.email, name: s.name || u.user_metadata?.full_name?.split(' ')[0] || '' });
    }).catch(() => { /* abaikan */ });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.documentElement.lang = s.lang; }, [s.lang]);

  if (splash) return <Splash />;
  if (!s.langChosen) return <LangPick />;
  if (!s.auth) return <Auth />;
  if (!s.onboarded) return <Onboard />;
  return <MainTabs />;
}
