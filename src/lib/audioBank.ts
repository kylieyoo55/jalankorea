// Bank suara: file mp3 yang sudah dibuat sekali (ElevenLabs) dan disimpan di public/audio.
// Nama file = hash dari "suara|teks". Daftar file ada di public/audio/index.json.
// Kalau sebuah kalimat belum punya file, aplikasi memakai suara Korea di perangkat.

export type VoiceKind = 'male' | 'female';

/** Hash FNV-1a 32-bit → 8 huruf hex. Sama persis dengan skrip scripts/gen-audio.ts. */
export function audioKey(text: string, voice: VoiceKind = 'female'): string {
  const s = `${voice === 'male' ? 'm' : 'f'}|${text.trim()}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

let have: Set<string> | null = null;
let loading: Promise<void> | null = null;

/** Muat daftar file sekali (dipanggil saat aplikasi dibuka). */
export function loadAudioBank(): Promise<void> {
  if (loading) return loading;
  loading = fetch('/audio/index.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : []))
    .then((list: string[]) => { have = new Set(list); })
    .catch(() => { have = new Set(); });
  return loading;
}

/** URL mp3 untuk teks ini, atau null bila belum ada. */
export function audioUrl(text: string, voice: VoiceKind = 'female'): string | null {
  if (!have) return null;
  const k = audioKey(text, voice);
  return have.has(k) ? `/audio/${k}.mp3` : null;
}
