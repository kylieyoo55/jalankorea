// Mengubah satu hari menjadi daftar layar pelajaran. Radio dipecah: putar dulu, lalu soal-soalnya.
import type { Choice, Day, Radio, Step } from '../data/types';

export type Item =
  | { kind: 'intro' }
  | Exclude<Step, { kind: 'radio' }>
  | { kind: 'radioPlay'; radio: Radio }
  | (Choice & { radio?: Radio });

export function lessonItems(d: Day): Item[] {
  const out: Item[] = [{ kind: 'intro' }];
  for (const s of d.steps) {
    if (s.kind === 'radio') { out.push({ kind: 'radioPlay', radio: s }); s.qs.forEach((q) => out.push({ ...q, radio: s })); }
    else out.push(s);
  }
  return out;
}

export const isQuiz = (it: Item) => it.kind === 'choice' || it.kind === 'build' || it.kind === 'match' || it.kind === 'speak';
