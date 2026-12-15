// Layar tunggu saat materi dimuat, atau pesan bila materi belum ada.
import { B, Ch, Screen } from '../ui';
import { useText } from './shared';

export function Loading() {
  const { T } = useText();
  return <Screen><div className="flex flex-1 flex-col items-center justify-center text-center"><Ch c="tiger" pose="think" cls="anim-float h-36" /><p className="mt-3 font-semibold text-ink-soft">{T('Memuat materi...', 'Loading lesson...')}</p></div></Screen>;
}
export function Missing({ onBack }: { onBack: () => void }) {
  const { T } = useText();
  return <Screen foot={<B onClick={onBack}>{T('Kembali', 'Back')}</B>}><div className="flex flex-1 flex-col items-center justify-center text-center"><Ch c="rabbit" pose="sad" cls="h-36" /><p className="mt-3 text-lg font-bold">{T('Materi hari ini sedang disiapkan', "This day's lesson is being prepared")}</p><p className="mt-1 text-sm text-ink-soft">{T('Segera hadir!', 'Coming soon!')}</p></div></Screen>;
}
