import { useMemo, useState } from 'react';
import { actions, useStore } from '../lib/store';
import { getQuestion, shuffle, stepQuestions, stepVocab } from '../lib/data';
import { dstr } from '../lib/srs';
import { example, explain, meaning, tr } from '../lib/i18n';
import { speak } from '../lib/speech';
import { syncLogs } from '../lib/supabase';
import MicroLessonPlayer from '../components/MicroLessonPlayer';
import { Anim, Btn, Card, Full, I, Pill } from '../components/Ui';
import { TASKS } from './Today';
import type { Question } from '../types';

export default function Task({ taskId, back }: { taskId: string; back: () => void }) {
  const s = useStore(); const t = tr(s.lang); const step = s.cur;
  const info = TASKS.find((x) => x.id === taskId)!;
  const finish = () => { actions.markTask(step, taskId); back(); };
  const qs = useMemo<Question[]>(() => {
    const take = (type: Question['type']) => shuffle(stepQuestions(step, type)).slice(0, 10);
    switch (taskId) {
      case 't2': return take('V');
      case 't4': return take('G');
      case 't5': return take('R');
      case 't6': return take('L');
      case 't7': return shuffle(stepQuestions(step)).slice(0, 12);
      case 't8': return Object.keys(s.wrong).map((id) => getQuestion(id)).filter((q): q is Question => !!q && q.step <= s.step).slice(0, 10);
      default: return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId, step]);

  if (['t2', 't4', 't5', 't6', 't7', 't8'].includes(taskId)) {
    if (!qs.length) return (
      <Full onBack={back} title={t(info.id_, info.en)} foot={<Btn onClick={finish}>{t('Selesai', 'Done')}</Btn>}>
        <div className="flex flex-1 flex-col items-center justify-center text-center"><Anim name="success" cls="h-28 w-28" /><p className="mt-4 font-semibold">{t('Belum ada soal salah. Bagus!', 'No mistakes to review yet. Nice!')}</p></div>
      </Full>
    );
    return <MicroLessonPlayer title={`${t('Langkah', 'Step')} ${step} · ${t(info.id_, info.en)}`} questions={qs} lang={s.lang} mode={taskId === 't7' ? 'exam' : 'lesson'}
      onAnswer={(q, ok) => actions.answer(q.id, ok)} onExit={back}
      onComplete={(r) => { void syncLogs(r.logs, 'LESSON'); finish(); }} />;
  }
  if (taskId === 't1') return <VocabTask step={step} lang={s.lang} onDone={finish} onBack={back} />;
  if (taskId === 't3') return <GrammarTask step={step} lang={s.lang} onDone={finish} onBack={back} />;
  return <Summary step={step} onDone={finish} onBack={back} />;
}

/** S19 Kosakata baru: kartu balik. */
function VocabTask({ step, lang, onDone, onBack }: { step: number; lang: 'id' | 'en'; onDone: () => void; onBack: () => void }) {
  const t = tr(lang); const words = stepVocab(step); const [i, setI] = useState(0); const [flip, setFlip] = useState(false);
  const w = words[i];
  if (!w) return <Full onBack={onBack} title={t('Kosakata baru', 'New vocabulary')} foot={<Btn onClick={onDone}>{t('Selesai', 'Done')}</Btn>}><p className="mt-10 text-center text-ink-soft">{t('Tidak ada kata baru di langkah ini.', 'No new words in this step.')}</p></Full>;
  const go = (k: number) => { setI(k); setFlip(false); };
  return (
    <Full onBack={onBack} progress={(i + 1) / words.length} label={`${i + 1}/${words.length}`} title={t('Kosakata baru', 'New vocabulary')}
      foot={<div className="flex gap-3">
        <Btn v="secondary" full={false} onClick={() => go(Math.max(0, i - 1))} disabled={i === 0} label={t('Sebelumnya', 'Previous')}><I.back cls="h-5 w-5" /></Btn>
        {i < words.length - 1 ? <Btn onClick={() => go(i + 1)}>{t('Berikutnya', 'Next')}</Btn> : <Btn onClick={onDone}>{t('Selesai', 'Done')}</Btn>}
      </div>}>
      <div key={w.id} className="rise flex flex-1 flex-col justify-center py-4">
        <button onClick={() => setFlip(!flip)} aria-label={t('Balik kartu', 'Flip card')} className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-[24px] border border-line bg-white p-6 text-center shadow-card">
          {flip ? <span className="text-2xl font-semibold">{meaning(w, lang)}</span> : <span className="kr text-[44px] font-bold">{w.ko}</span>}
          <span className="mt-4 text-xs text-ink-mute">{flip ? t('Tekan untuk lihat kata', 'Tap to see the word') : t('Tekan untuk lihat arti', 'Tap to see the meaning')}</span>
        </button>
        <div className="mt-4 rounded-card bg-mint-soft p-4">
          <p className="kr">{w.exampleKo}</p><p className="mt-1 text-sm text-ink-soft">{example(w, lang)}</p>
        </div>
        <button onClick={() => speak(w.ko)} className="mx-auto mt-5 flex min-h-[48px] items-center gap-2 rounded-full border-2 border-line bg-white px-5 text-sm font-semibold"><I.volume cls="h-5 w-5" />{t('Dengarkan', 'Listen')}</button>
      </div>
    </Full>
  );
}

/** S20 Tata bahasa: pola, tabel contoh, penjelasan. */
function GrammarTask({ step, lang, onDone, onBack }: { step: number; lang: 'id' | 'en'; onDone: () => void; onBack: () => void }) {
  const t = tr(lang);
  const groups = new Map<string, Question[]>();
  stepQuestions(step, 'G').forEach((q) => { const k = q.pattern ?? q.tag; groups.set(k, [...(groups.get(k) ?? []), q]); });
  const fill = (q: Question) => q.prompt.replace('( )', q.options[q.correct - 1].text);
  return (
    <Full onBack={onBack} title={t('Tata bahasa', 'Grammar')} cls="space-y-4 pt-2" foot={<Btn onClick={onDone}>{t('Saya sudah paham', 'I understand')}</Btn>}>
      {groups.size === 0 && <p className="mt-10 text-center text-ink-soft">{t('Tidak ada tata bahasa baru di langkah ini.', 'No new grammar in this step.')}</p>}
      {[...groups.entries()].map(([pattern, list]) => (
        <Card key={pattern}>
          <div className="flex items-center justify-between"><Pill tone="lav"><span className="kr text-sm">{pattern}</span></Pill><span className="text-xs text-ink-mute">{list.length} {t('contoh', 'examples')}</span></div>
          <p className="mt-3 text-sm text-ink-soft">{explain(list[0].explanation, lang)}</p>
          <table className="mt-3 w-full overflow-hidden rounded-xl text-left text-sm">
            <tbody className="divide-y divide-line">
              {list.slice(0, 4).map((q) => (
                <tr key={q.id} className="bg-cream">
                  <td className="kr px-3 py-2.5">{fill(q)}</td>
                  <td className="w-12 px-2 text-right"><button onClick={() => speak(fill(q))} aria-label={t('Dengarkan', 'Listen')} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft"><I.volume cls="h-5 w-5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ))}
    </Full>
  );
}

/** S22 Rangkuman langkah. */
function Summary({ step, onDone, onBack }: { step: number; onDone: () => void; onBack: () => void }) {
  const s = useStore(); const t = tr(s.lang);
  const prog = s.prog[step] ?? {}; const done = TASKS.filter((x) => prog[x.id] || x.id === 't9').length;
  const xp = s.days[dstr()] ?? 0; const words = stepVocab(step);
  return (
    <Full onBack={onBack} title={t('Rangkuman', 'Summary')} cls="space-y-4 pt-2" foot={<Btn onClick={onDone}>{t('Selesaikan langkah', 'Finish this step')}</Btn>}>
      <div className="flex flex-col items-center pt-2 text-center"><Anim name="trophy" cls="anim-pop h-28 w-28" /><h1 className="mt-2 text-2xl font-bold">{t(`Langkah ${step} hampir selesai!`, `Step ${step} is almost done!`)}</h1></div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <Card cls="px-2"><b className="block text-xl">{done}/9</b><span className="text-xs text-ink-mute">{t('Tugas', 'Tasks')}</span></Card>
        <Card cls="px-2"><b className="block text-xl">{xp}</b><span className="text-xs text-ink-mute">{t('XP hari ini', 'XP today')}</span></Card>
        <Card cls="px-2"><b className="block text-xl">{words.length}</b><span className="text-xs text-ink-mute">{t('Kata baru', 'New words')}</span></Card>
      </div>
      {words.length > 0 && <Card cls="divide-y divide-line p-0">
        {words.slice(0, 12).map((w) => <button key={w.id} onClick={() => speak(w.ko)} className="flex min-h-[48px] w-full items-center gap-3 px-4 text-left"><b className="kr">{w.ko}</b><span className="flex-1 truncate text-sm text-ink-soft">{meaning(w, s.lang)}</span><I.volume cls="h-4 w-4 text-ink-mute" /></button>)}
      </Card>}
    </Full>
  );
}
