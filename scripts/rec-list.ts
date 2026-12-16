// Daftar naskah rekaman suara asli (untuk keluarga penutur Korea). Menulis scripts/rec/list.json.
import fs from 'node:fs';
import { audioKey, type VoiceKind } from '../src/lib/audioBank';
import { weeksFor, type Track } from '../src/demo/data/catalog';
import { CHAR_VOICE, CHAR_NAME, NPC } from '../src/demo/data/characters';
import { EPISODES } from '../src/demo/data/situations';
import { MOCKS, loadMock } from '../src/demo/data/mock';
import type { Day } from '../src/demo/data/types';

type Item = { text: string; voice: VoiceKind; who?: string; key: string };
type Block = { part: 'A' | 'B' | 'C' | 'D'; title: string; items: Item[]; joinKey?: string };
const blocks: Block[] = [];
const seenKey = new Set<string>();
const it = (text: string | undefined, voice: VoiceKind = 'female', who?: string): Item | null => {
  const t = text?.trim(); if (!t || !/[가-힣ㄱ-ㅣ]/.test(t)) return null;
  return { text: t, voice, who, key: audioKey(t, voice) };
};
const nameOf = (w: string) => (CHAR_NAME as Record<string, { id?: string } | string>)[w] ?? (NPC as Record<string, unknown>)[w] ?? w;

async function main() {
  const seenDay = new Set<number>();
  for (const track of ['eps', 'topik', 'life'] as Track[]) {
    for (const w of weeksFor(track)) {
      if (!w.load) continue;
      for (const d of (await w.load()) as Day[]) {
        if (seenDay.has(d.n * 10 + ['eps', 'topik', 'life'].indexOf(track))) continue;
        seenDay.add(d.n * 10 + ['eps', 'topik', 'life'].indexOf(track));
        const words: Item[] = [];
        for (const s of d.steps) {
          if (s.kind === 'card') { words.push(it(s.say ?? s.ko)!, it(s.ex?.ko)!); }
          if (s.kind === 'choice') words.push(it(s.audio)!);
          if (s.kind === 'build') words.push(it(s.result)!);
          if (s.kind === 'match') s.pairs.forEach(([ko]) => words.push(it(ko)!));
          if (s.kind === 'radio') {
            const lines = s.lines.map((l) => it(l.ko, CHAR_VOICE[l.who], l.who)!).filter(Boolean);
            blocks.push({ part: 'B', title: `Day ${d.n} 라디오`, items: lines, joinKey: audioKey(s.lines.map((l) => l.ko).join(' '), 'female') });
            s.qs.forEach((q) => words.push(it(q.audio)!));
          }
          if (s.kind === 'cards') s.cards.forEach((c) => words.push(it(c.say ?? c.ko)!));
          if (s.kind === 'scene') s.lines.forEach((l) => words.push(it(l.ko, l.who ? CHAR_VOICE[l.who] : 'female', l.who)!));
          if (s.kind === 'speak') words.push(it(s.ko)!);
        }
        if (d.bank) { d.bank.choices.forEach((q) => words.push(it(q.audio)!)); d.bank.builds.forEach((b) => words.push(it(b.result)!)); }
        const part = d.n <= 15 ? 'A' : 'C';
        blocks.push({ part, title: `Day ${d.n} (${track})`, items: words.filter(Boolean) });
      }
    }
  }
  for (const e of EPISODES) {
    const lines = e.lines.map(([who, ko]) => it(ko, CHAR_VOICE[who], who)!).filter(Boolean);
    blocks.push({ part: 'B', title: `상황 회화 #${String(e.no).padStart(3, '0')}`, items: lines, joinKey: audioKey(e.lines.map(([, ko]) => ko).join(' '), 'female') });
    blocks.push({ part: 'C', title: `상황 회화 #${String(e.no).padStart(3, '0')} 표현`, items: [...e.expr.map((x) => it(x.real)!), ...e.play.map((q) => it(q.audio)!)].filter(Boolean) });
  }
  for (const m of MOCKS) blocks.push({ part: 'D', title: m.id, items: (await loadMock(m)).map((q) => it(q.audio)!).filter(Boolean) });
  // buang duplikat (kalimat yang sama cukup direkam sekali)
  for (const b of blocks) b.items = b.items.filter((x) => (seenKey.has(x.key) ? false : (seenKey.add(x.key), true)));
  const out = blocks.filter((b) => b.items.length);
  fs.mkdirSync('scripts/rec', { recursive: true });
  fs.writeFileSync('scripts/rec/list.json', JSON.stringify(out, null, 1));
  const c = (p: string) => out.filter((b) => b.part === p).reduce((a, b) => a + b.items.length, 0);
  console.log('A', c('A'), 'B', c('B'), 'C', c('C'), 'D', c('D'), 'blocks', out.length);
  console.log(JSON.stringify(out.find((b) => b.part === 'D')?.items.slice(0, 3)));
  console.log(JSON.stringify(out.find((b) => b.part === 'B')?.items.slice(0, 3)), Object.keys(NPC).slice(0, 3));
}
main();
