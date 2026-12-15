// Antrean ala Duolingo: jawaban salah muncul lagi di akhir sesi (maksimal 2 kali).
export interface QueueItem { id: string; fails: number }
export interface QueueState { items: QueueItem[]; done: number; total: number; firstTryCorrect: number; seen: Set<string> }

export const initQueue = (ids: string[]): QueueState => ({
  items: ids.map((id) => ({ id, fails: 0 })), done: 0, total: ids.length, firstTryCorrect: 0, seen: new Set(),
});
export const current = (s: QueueState) => s.items[0];
export function answer(s: QueueState, correct: boolean, maxRetry = 2): QueueState {
  const [head, ...rest] = s.items;
  if (!head) return s;
  const first = !s.seen.has(head.id);
  const seen = new Set(s.seen).add(head.id);
  const firstTryCorrect = s.firstTryCorrect + (first && correct ? 1 : 0);
  if (correct) return { ...s, items: rest, done: s.done + 1, firstTryCorrect, seen };
  const fails = head.fails + 1;
  const items = fails <= maxRetry ? [...rest, { id: head.id, fails }] : rest;
  return { ...s, items, done: fails <= maxRetry ? s.done : s.done + 1, firstTryCorrect, seen };
}
export const finished = (s: QueueState) => s.items.length === 0;
