// Suara: pakai file mp3 yang sudah disimpan (ElevenLabs, public/audio) bila ada, jika tidak memakai suara Korea di perangkat.
import { audioUrl } from './audioBank';
let audio: HTMLAudioElement | null = null;
const MALE = /injoon|male|남자|남성|minsu|hyunsu|bongjin|gookmin|jinho/i;
const FEMALE = /female|sunhi|heami|yuna|sora|jimin|seoyeon|여자|여성|google/i;
/** Suara Korea di perangkat. gender: pilih suara pria/wanita bila tersedia. */
export function pickKoreanVoice(gender?: 'male' | 'female'): SpeechSynthesisVoice | undefined {
  if (typeof speechSynthesis === 'undefined') return undefined;
  const v = speechSynthesis.getVoices().filter((x) => x.lang.toLowerCase().startsWith('ko'));
  const good = (a: SpeechSynthesisVoice[]) => a.find((x) => /natural|neural|premium|enhanced|online/i.test(x.name)) ?? a[0];
  if (gender === 'male') return good(v.filter((x) => MALE.test(x.name) && !/female/i.test(x.name)));
  if (gender === 'female') return good(v.filter((x) => FEMALE.test(x.name) || !MALE.test(x.name))) ?? good(v);
  return v.find((x) => /google/i.test(x.name)) ?? v.find((x) => /natural|neural|premium|enhanced/i.test(x.name)) ?? v[0];
}
/** device = lewati mp3 dan pakai suara Google/perangkat (gratis). pitch = nada suara perangkat. */
export function speak(text: string, opt: { url?: string | null; rate?: number; onEnd?: () => void; voice?: 'male' | 'female'; device?: boolean; pitch?: number } = {}): boolean {
  stop();
  const url = opt.device ? null : opt.url ?? audioUrl(text, opt.voice ?? 'female');
  if (url) {
    audio = new Audio(url);
    // mp3 rekaman ikut diperlambat (nada tetap). Rekaman alami sedikit lebih cepat dari suara perangkat yang sama rate-nya.
    if (opt.rate) { audio.playbackRate = Math.min(1, opt.rate + 0.1); audio.preservesPitch = true; }
    audio.onended = () => opt.onEnd?.();
    audio.play().catch(() => opt.onEnd?.());
    return true;
  }
  if (typeof speechSynthesis === 'undefined') return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR'; u.rate = opt.rate ?? 0.9;
  const v = pickKoreanVoice(opt.voice) ?? pickKoreanVoice(); if (v) u.voice = v;
  // tidak ada suara pria di perangkat: pakai suara biasa dengan nada lebih rendah
  if (opt.voice === 'male' && !(v && MALE.test(v.name))) u.pitch = 0.55;
  if (opt.pitch !== undefined) u.pitch = opt.pitch;
  u.onend = () => opt.onEnd?.(); u.onerror = () => opt.onEnd?.();
  speechSynthesis.speak(u);
  return true;
}
export function stop() {
  audio?.pause(); audio = null;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
