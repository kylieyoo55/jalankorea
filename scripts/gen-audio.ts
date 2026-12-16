// Membuat file suara Korea SEKALI dengan ElevenLabs dan menyimpannya di public/audio.
// Kalimat yang sudah punya file dilewati (tidak memakai kredit lagi).
//
//   npx tsx scripts/gen-audio.ts --dry          hitung kalimat & huruf yang belum punya file (gratis)
//   npx tsx scripts/gen-audio.ts --voices       daftar suara di akun ElevenLabs (gratis)
//   npx tsx scripts/gen-audio.ts [--limit 200]  buat file (memakai kredit)
//
// Kunci dibaca dari ../.env (folder JalanKorea): ELEVENLABS_API_KEY, VOICE_ID (wanita), VOICE_ID_MALE (pria).
import fs from 'node:fs';
import path from 'node:path';
import { audioKey, type VoiceKind } from '../src/lib/audioBank';
import { weeksFor, type Track } from '../src/demo/data/catalog';
import { CHAR_VOICE } from '../src/demo/data/characters';
import { EPISODES } from '../src/demo/data/situations';
import { MOCKS, loadMock } from '../src/demo/data/mock';
import type { Day } from '../src/demo/data/types';

const OUT = path.resolve('public/audio');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const LIMIT = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;

function env(name: string): string | undefined {
  if (process.env[name]) return process.env[name];
  for (const f of ['../.env', '.env']) {
    if (!fs.existsSync(f)) continue;
    const line = fs.readFileSync(f, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
    const v = line?.slice(name.length + 1).trim();
    if (v) return v;
  }
  return undefined;
}

// ---------- kumpulkan semua kalimat yang bisa diputar ----------
const want = new Map<string, { text: string; voice: VoiceKind }>();
const add = (text: string | undefined, voice: VoiceKind = 'female') => {
  const t = text?.trim();
  if (!t || !/[가-힣ㄱ-ㅣ]/.test(t)) return;
  want.set(audioKey(t, voice), { text: t, voice });
};

function fromDay(d: Day) {
  for (const s of d.steps) {
    if (s.kind === 'card') { add(s.say ?? s.ko); add(s.ex?.ko); }
    if (s.kind === 'choice') add(s.audio);
    if (s.kind === 'build') add(s.result);
    if (s.kind === 'match') s.pairs.forEach(([ko]) => add(ko));
    if (s.kind === 'radio') {
      s.lines.forEach((l) => add(l.ko, CHAR_VOICE[l.who]));
      add(s.lines.map((l) => l.ko).join(' ')); // soal dengar di ujian memutar seluruh dialog
      s.qs.forEach((q) => add(q.audio));
    }
    // bab struktur baru
    if (s.kind === 'cards') s.cards.forEach((c) => add(c.say ?? c.ko));
    if (s.kind === 'scene') s.lines.forEach((l) => add(l.ko, l.who ? CHAR_VOICE[l.who] : 'female'));
    if (s.kind === 'speak') add(s.ko);
  }
  if (d.bank) { d.bank.choices.forEach((q) => add(q.audio)); d.bank.builds.forEach((b) => add(b.result)); }
}

async function collect() {
  const seen = new Set<string>();
  for (const track of ['eps', 'topik', 'life'] as Track[]) {
    for (const w of weeksFor(track)) {
      if (!w.load) continue;
      const days = await w.load();
      for (const d of days) { const k = `${track}:${d.n}`; if (!seen.has(k)) { seen.add(k); fromDay(d); } }
    }
  }
  for (const e of EPISODES) {
    e.lines.forEach(([who, ko]) => add(ko, CHAR_VOICE[who]));
    add(e.lines.map(([, ko]) => ko).join(' '));
    e.expr.forEach((x) => add(x.real));
    e.play.forEach((q) => add(q.audio));
  }
  for (const m of MOCKS) (await loadMock(m)).forEach((q) => add(q.audio));
}

// ---------- ElevenLabs ----------
async function listVoices(key: string) {
  const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } });
  const j = (await r.json()) as { voices: { voice_id: string; name: string; labels?: Record<string, string> }[] };
  for (const v of j.voices) console.log(v.voice_id, v.name, JSON.stringify(v.labels ?? {}));
}

async function tts(key: string, voiceId: string, text: string): Promise<Buffer> {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', language_code: 'ko', voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
  });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
  return Buffer.from(await r.arrayBuffer());
}

function writeIndex() {
  const list = fs.readdirSync(OUT).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(list));
  return list.length;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const key = env('ELEVENLABS_API_KEY');
  if (args.includes('--voices')) { if (!key) throw new Error('ELEVENLABS_API_KEY belum ada'); await listVoices(key); return; }
  await collect();
  const todo = [...want.entries()].filter(([k]) => !fs.existsSync(path.join(OUT, `${k}.mp3`)));
  const chars = (xs: typeof todo) => xs.reduce((a, [, v]) => a + v.text.length, 0);
  const male = todo.filter(([, v]) => v.voice === 'male');
  console.log(`kalimat total ${want.size} · belum ada file ${todo.length} (pria ${male.length}) · huruf ${chars(todo)} (pria ${chars(male)})`);
  if (DRY) { console.log('index:', writeIndex(), 'file'); return; }
  if (!key) throw new Error('ELEVENLABS_API_KEY belum ada di .env');
  const female = env('VOICE_ID') || 'aiUUgjHa4mpHf6UenZuf';
  const maleId = env('VOICE_ID_MALE');
  if (male.length && !maleId) console.warn('VOICE_ID_MALE belum diisi: kalimat suara pria dilewati (pakai --voices untuk memilih).');
  const jobs = todo.filter(([, v]) => v.voice === 'female' || maleId).slice(0, LIMIT);
  let done = 0, fail = 0;
  const run = async () => {
    while (jobs.length) {
      const [k, v] = jobs.shift()!;
      try { fs.writeFileSync(path.join(OUT, `${k}.mp3`), await tts(key, v.voice === 'male' ? maleId! : female, v.text)); done++; }
      catch (e) { fail++; console.warn('gagal:', v.text.slice(0, 30), String(e).slice(0, 120)); if (/40[12]|quota/i.test(String(e))) jobs.length = 0; }
      if ((done + fail) % 25 === 0) console.log(`… ${done} dibuat, ${fail} gagal`);
    }
  };
  await Promise.all([run(), run(), run()]);
  console.log(`selesai: ${done} dibuat, ${fail} gagal · index ${writeIndex()} file`);
}
main().catch((e) => { console.error(e); process.exit(1); });
