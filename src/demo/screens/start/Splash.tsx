// Layar pembuka (± 1 detik).
import { Ch } from '../../ui';

export default function Splash() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-mint px-8 text-center text-white" style={{ minHeight: '100%' }}>
      <Ch c="tiger" cls="anim-pop h-44" />
      <p className="mt-4 text-[34px] font-bold tracking-tight">Jalan Korea</p>
      <p className="kr text-white/85">한국으로 가는 길</p>
      <div className="mt-8 h-1.5 w-32 overflow-hidden rounded-full bg-white/30"><div className="h-full rounded-full bg-white" style={{ animation: 'splash-bar 1.2s ease forwards' }} /></div>
    </div>
  );
}
