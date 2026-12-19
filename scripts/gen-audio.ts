// Membuat file suara Korea SEKALI dengan ElevenLabs dan menyimpannya di public/audio.
// Kalimat yang sudah punya file dilewati (tidak memakai kredit lagi).
//
//   npx tsx scripts/gen-audio.ts --dry          hitung kalimat & huruf yang belum punya file (gratis)
//   npx tsx scripts/gen-audio.ts --voices       daftar suara di akun ElevenLabs (gratis)
//   npx tsx scripts/gen-audio.ts [--limit 200]  buat file (memakai kredit)
//   npx tsx scripts/gen-audio.ts --dialogs      susun ulang audio dialog dari file tiap baris (gratis, butuh ffmpeg)
//   npx tsx scripts/gen-audio.ts --redo-short   kata 1-2 suku kata dibuat ulang (memakai kredit, lihat catatan di bawah)
//
// Kata 1-2 suku kata dibuat dalam kalimat pembuka lalu dipotong (pakai ffmpeg) supaya pengucapannya lebih tepat.
// Kunci dibaca dari ../.env (folder JalanKorea): ELEVENLABS_API_KEY, VOICE_ID (wanita), VOICE_ID_MALE (pria).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { audioKey, type VoiceKind } from '../src/lib/audioBank';
import { weeksFor, type Track } from '../src/demo/data/catalog';
import { CHAR_VOICE } from '../src/demo/data/characters';
import { EPISODES } from '../src/demo/data/situations';
import { MOCKS, loadMock } from '../src/demo/data/mock';
import type { Day } from '../src/demo/data/types';

const OUT = path.resolve('public/audio');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const DIALOGS_ONLY = args.includes('--dialogs');
const LIMIT = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;

// Kata pendek (1-2 suku kata) yang perlu kalimat pembuka supaya tidak salah baca.
const SHORT = /^[가-힣]{1,2}$/;
const CARRIER = '이것을 말해 볼게요. ';
const CARRIER_TAIL = '. 다시 한번 들어 보세요.';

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
type Line = { text: string; voice: VoiceKind };
const want = new Map<string, { text: string; voice: VoiceKind }>();
// Dialog utuh (kalimat-kalimat digabung) → daftar barisnya beserta pembicaranya.
const dialogs = new Map<string, Line[]>();

const add = (text: string | undefined, voice: VoiceKind = 'female') => {
  const t = text?.trim();
  if (!t || !/[가-힣ㄱ-ㅣ]/.test(t)) return;
  want.set(audioKey(t, voice), { text: t, voice });
};

// Dialog: tiap baris dibuat dengan suaranya sendiri, lalu file dialog utuh disusun dari file-file itu.
function addDialog(lines: Line[]) {
  const clean = lines.map((l) => ({ ...l, text: l.text.trim() })).filter((l) => l.text);
  lines.forEach((l) => add(l.text, l.voice));
  if (!clean.length) return;
  const joined = clean.map((l) => l.text).join(' ');
  dialogs.set(audioKey(joined, 'female'), clean);
  add(joined, 'female');
}

function fromDay(d: Day) {
  for (const s of d.steps) {
    if (s.kind === 'card') { add(s.say ?? s.ko); add(s.ex?.ko); }
    if (s.kind === 'choice') add(s.audio);
    if (s.kind === 'build') add(s.result);
    if (s.kind === 'match') s.pairs.forEach(([ko]) => add(ko));
    if (s.kind === 'radio') {
      addDialog(s.lines.map((l) => ({ text: l.ko, voice: CHAR_VOICE[l.who] })));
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
    addDialog(e.lines.map(([who, ko]) => ({ text: ko, voice: CHAR_VOICE[who] })));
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

const body = (text: string) =>
  JSON.stringify({ text, model_id: 'eleven_multilingual_v2', language_code: 'ko', voice_settings: { stability: 0.5, similarity_boost: 0.75 } });

async function tts(key: string, voiceId: string, text: string): Promise<Buffer> {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: body(text),
  });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
  return Buffer.from(await r.arrayBuffer());
}

/** Kata pendek: dibuat dalam kalimat pembuka, lalu dipotong sesuai waktu kata itu (timestamps dari ElevenLabs). */
async function ttsWord(key: string, voiceId: string, word: string): Promise<Buffer> {
  const full = CARRIER + word + CARRIER_TAIL;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: body(full),
  });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
  const j = (await r.json()) as {
    audio_base64: string;
    alignment?: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
  };
  const al = j.alignment;
  if (!al) throw new Error('alignment kosong');
  const pos = CARRIER.length;
  if (al.characters.slice(pos, pos + word.length).join('') !== word) throw new Error('posisi kata tidak cocok');
  const start = Math.max(0, al.character_start_times_seconds[pos] - 0.05);
  const end = al.character_end_times_seconds[pos + word.length - 1] + 0.08;

  const tmp = path.join(os.tmpdir(), `kata-${process.pid}-${Math.random().toString(36).slice(2)}`);
  fs.writeFileSync(`${tmp}.mp3`, Buffer.from(j.audio_base64, 'base64'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${tmp}.mp3`, '-ss', start.toFixed(3), '-to', end.toFixed(3),
    '-c:a', 'libmp3lame', '-b:a', '64k', `${tmp}-cut.mp3`]);
  const out = fs.readFileSync(`${tmp}-cut.mp3`);
  fs.rmSync(`${tmp}.mp3`, { force: true }); fs.rmSync(`${tmp}-cut.mp3`, { force: true });
  return out;
}

function speechFor(key: string, voiceId: string, text: string) {
  return SHORT.test(text) ? ttsWord(key, voiceId, text) : tts(key, voiceId, text);
}

/** Susun file dialog utuh dari file tiap baris (suara sesuai pembicara), ada jeda 0,4 detik di antara baris. */
function buildDialogs() {
  let built = 0;
  for (const [k, lines] of dialogs) {
    const files = lines.map((l) => path.join(OUT, `${audioKey(l.text, l.voice)}.mp3`));
    if (!files.every((f) => fs.existsSync(f))) { console.warn('dialog dilewati (ada baris belum punya file):', lines[0].text.slice(0, 20)); continue; }
    const inputs: string[] = [];
    const labels: string[] = [];
    let n = 0; // jumlah input yang sudah ditambahkan
    files.forEach((f, i) => {
      inputs.push('-i', f);
      labels.push(`[${n}:a]aresample=44100,aformat=channel_layouts=mono[p${labels.length}]`); n++;
      if (i < files.length - 1) {
        inputs.push('-f', 'lavfi', '-t', '0.4', '-i', 'anullsrc=r=44100:cl=mono');
        labels.push(`[${n}:a]aformat=channel_layouts=mono[p${labels.length}]`); n++;
      }
    });
    const refs = labels.map((_, i) => `[p${i}]`).join('');
    const filter = [...labels, `${refs}concat=n=${labels.length}:v=0:a=1[out]`].join(';');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filter, '-map', '[out]',
      '-c:a', 'libmp3lame', '-b:a', '64k', path.join(OUT, `${k}.mp3`)]);
    built++;
  }
  console.log(`dialog disusun: ${built} dari ${dialogs.size}`);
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
  if (DIALOGS_ONLY) { buildDialogs(); console.log('index:', writeIndex(), 'file'); return; }
  // --redo-short: buang file kata pendek lama (dibuat tanpa kalimat pembuka) supaya dibuat ulang.
  if (args.includes('--redo-short') && !DRY) {
    for (const [k, v] of want) if (SHORT.test(v.text)) fs.rmSync(path.join(OUT, `${k}.mp3`), { force: true });
  }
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
      try { fs.writeFileSync(path.join(OUT, `${k}.mp3`), await speechFor(key, v.voice === 'male' ? maleId! : female, v.text)); done++; }
      catch (e) { fail++; console.warn('gagal:', v.text.slice(0, 30), String(e).slice(0, 120)); if (/40[12]|quota/i.test(String(e))) jobs.length = 0; }
      if ((done + fail) % 25 === 0) console.log(`… ${done} dibuat, ${fail} gagal`);
    }
  };
  await Promise.all([run(), run(), run()]);
  buildDialogs();
  console.log(`selesai: ${done} dibuat, ${fail} gagal · index ${writeIndex()} file`);
}
main().catch((e) => { console.error(e); process.exit(1); });
