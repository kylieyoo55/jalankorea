import type { ReactNode } from 'react';
import type { Lang } from '../types';
import { Btn as UiBtn, Full } from './Ui';

// Pembungkus lama, kini memakai sistem desain baru (Ui.tsx).
export const Card = ({ children, cls = '' }: { children: ReactNode; cls?: string }) => (
  <section className={`rounded-card border border-line bg-white p-5 shadow-card ${cls}`}>{children}</section>
);
export const Btn = ({ children, onClick, primary, disabled, cls = '' }: { children: ReactNode; onClick?: () => void; primary?: boolean; disabled?: boolean; cls?: string }) => (
  <UiBtn onClick={onClick} v={primary ? 'primary' : 'secondary'} disabled={disabled} full={false} cls={cls}>{children}</UiBtn>
);
export function Page({ title, onBack, children, foot }: { title: string; lang?: Lang; onBack: () => void; children: ReactNode; foot?: ReactNode }) {
  return <Full onBack={onBack} title={title} foot={foot} cls="space-y-4 pt-2">{children}</Full>;
}
