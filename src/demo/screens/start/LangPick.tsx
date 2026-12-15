// Pilih bahasa (pertama kali). Bahasa perangkat sudah terpilih.
import { useState } from 'react';
import { act, useDemo } from '../../state/store';
import type { Lang } from '../../state/text';
import { B, Ch, OptionCard, Screen } from '../../ui';

export default function LangPick() {
  const s = useDemo(); const [l, setL] = useState<Lang>(s.lang);
  return (
    <Screen foot={<B onClick={() => act.chooseLang(l)}>{l === 'en' ? 'Continue' : 'Lanjut'}</B>}>
      <div className="flex flex-1 flex-col pt-6">
        <Ch c="rabbit" cls="anim-float mx-auto h-36" />
        <h1 className="mt-4 text-center text-[24px] font-bold leading-tight">Pilih bahasa<br /><span className="text-ink-soft">Choose your language</span></h1>
        <div className="mt-6 space-y-3">
          <OptionCard on={l === 'id'} onClick={() => setL('id')} icon={<b className="text-base">ID</b>} title="Bahasa Indonesia" />
          <OptionCard on={l === 'en'} onClick={() => setL('en')} icon={<b className="text-base">EN</b>} title="English" />
        </div>
      </div>
    </Screen>
  );
}
