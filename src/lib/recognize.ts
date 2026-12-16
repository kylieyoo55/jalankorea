// Pengenalan suara bahasa Korea dengan fitur gratis bawaan browser (Web Speech API).
// Didukung Chrome/Edge (desktop & Android) dan Safari iOS 14.5+. Bila tidak didukung, supported() = false.
// Nilai pengucapan = kemiripan huruf antara yang dikenali dan kalimat target (0–1).

type Rec = { lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean; start(): void; abort(): void; onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null }; // eslint-disable-line @typescript-eslint/no-explicit-any

function ctor(): (new () => Rec) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
export const recognitionSupported = () => !!ctor();

/** Hilangkan spasi & tanda baca supaya yang dibandingkan hanya huruf. */
const norm = (s: string) => s.replace(/[\s.,!?~·…"'’“”()]/g, '');

/** Jarak Levenshtein per suku kata Hangul. */
function dist(a: string, b: string): number {
  const x = [...a], y = [...b];
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length];
}

/** Kemiripan 0–1 antara ucapan dan target. */
export function similarity(heard: string, target: string): number {
  const a = norm(heard), b = norm(target);
  if (!b) return 0;
  return Math.max(0, 1 - dist(a, b) / Math.max(a.length, b.length));
}

let cur: Rec | null = null;
/** Dengarkan sekali. Hasil: teks terbaik & nilainya, atau error ('unsupported' | 'no-speech' | 'not-allowed' | ...). */
export function listenOnce(target: string): Promise<{ text: string; score: number }> {
  return new Promise((resolve, reject) => {
    const C = ctor(); if (!C) { reject(new Error('unsupported')); return; }
    stopListening();
    const r = new C(); cur = r;
    r.lang = 'ko-KR'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let done = false;
    r.onresult = (e) => {
      const alts = Array.from(e.results[0] as ArrayLike<{ transcript: string }>).map((a) => a.transcript);
      let best = { text: alts[0] ?? '', score: 0 };
      for (const t of alts) { const sc = similarity(t, target); if (sc > best.score) best = { text: t, score: sc }; }
      done = true; resolve(best);
    };
    r.onerror = (e) => { if (!done) { done = true; reject(new Error(e?.error ?? 'error')); } };
    r.onend = () => { if (!done) { done = true; reject(new Error('no-speech')); } cur = null; };
    r.start();
  });
}
export function stopListening() { try { cur?.abort(); } catch { /* abaikan */ } cur = null; }
