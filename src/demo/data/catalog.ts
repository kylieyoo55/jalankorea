// Peta kurikulum 2 tahun (104 bab/챕터) untuk jalur EPS-TOPIK, TOPIK, dan Sehari-hari.
// Bab yang punya `load` sudah ada materinya; yang lain tampil "Segera" (sedang disiapkan).
// - Bab struktur baru (STAGED): 6 node = tahap 1–5 + ujian akhir, dibuat dari spesifikasi di data/chapters/ (lihat chapter.ts).
// - Bab lama: file di data/weeks/ (nomor hari ditulis menurut penomoran lama; otomatis digeser ke penomoran baru).
import { L, type Day } from './types';
import { LIFE_GOALS, LIFE_TITLES } from './lifeTitles';
import { buildChapter } from './chapter';

export type Track = 'eps' | 'topik' | 'life';
export type Level = 1 | 2 | 3;

export const TRACK_NAME: Record<Track, L> = {
  eps: L('EPS-TOPIK', 'EPS-TOPIK'),
  topik: L('TOPIK (I → II)', 'TOPIK (I → II)'),
  life: L('Sehari-hari & Hobi', 'Everyday & Hobby'),
};

// ---------------- Panjang bab & nomor hari ----------------
/** Bab dengan struktur baru 6 node (tahap 1–5 + ujian akhir). */
export const STAGED = new Set<number>([3]);
/** Jumlah hari (node) bab w menurut penomoran LAMA (dipakai file materi lama). */
const legacyLen = (w: number) => (w <= 8 ? [7, 8, 7, 8, 7, 8, 7, 8][w - 1] : 7);
/** Jumlah node bab w sekarang. */
const lenOf = (w: number) => (STAGED.has(w) ? 6 : legacyLen(w));
const FROM: number[] = [0, 1]; const LEGACY_FROM: number[] = [0, 1];
for (let w = 2; w <= 105; w++) { FROM[w] = FROM[w - 1] + lenOf(w - 1); LEGACY_FROM[w] = LEGACY_FROM[w - 1] + legacyLen(w - 1); }
export const weekRange = (w: number): [number, number] => [FROM[w], FROM[w + 1] - 1];
export const LAST_DAY = weekRange(104)[1];
/** Geser nomor hari materi lama ke penomoran sekarang. */
const shiftDays = (w: number) => (days: Day[]) => { const d = FROM[w] - LEGACY_FROM[w]; return d ? days.map((x) => ({ ...x, n: x.n + d })) : days; };

/** Hari mulai menurut tingkat awal pelajar: Level 2 = awal bab 3, Level 3 = awal bab 25. */
export const START_DAY: Record<Level, number> = { 1: 1, 2: weekRange(3)[0], 3: weekRange(25)[0] };

export interface Stage { n: number; name: L; goal: L; from: number; to: number }
export const STAGES: Stage[] = [
  { n: 1, name: L('Starter & Basic', 'Starter & Basic'), goal: L('Baca Hangul + TOPIK 1 / dasar EPS', 'Read Hangul + TOPIK level 1 / EPS basics'), from: 1, to: 8 },
  { n: 2, name: L('Pra-Menengah', 'Pre-Intermediate'), goal: L('TOPIK I level 2 / lulus EPS-TOPIK', 'TOPIK I level 2 / pass EPS-TOPIK'), from: 9, to: 24 },
  { n: 3, name: L('Menengah', 'Intermediate'), goal: L('Masuk TOPIK II level 3 / bicara setingkat ketua tim', 'Enter TOPIK II level 3 / team-leader level talk'), from: 25, to: 48 },
  { n: 4, name: L('Advanced I', 'Advanced I'), goal: L('TOPIK II level 3 stabil / coba level 4', 'Solid TOPIK II level 3 / aim for level 4'), from: 49, to: 74 },
  { n: 5, name: L('Advanced II & Master', 'Advanced II & Master'), goal: L('TOPIK II level 4 / wawancara visa E-7-4', 'TOPIK II level 4 / E-7-4 visa interview'), from: 75, to: 104 },
];

/** w = nomor bab (챕터). hook = judul bab yang menarik (Korea). staged = struktur 6 node. */
export interface Week { w: number; from: number; to: number; stage: number; title: L; hook?: string; staged: boolean; load?: () => Promise<Day[]> }

const ch3 = (f: () => Promise<{ default: import('./chapter').ChapterSpec }>) => () => f().then((m) => buildChapter(m.default, weekRange(3)[0]));
/** File materi per bab. Kunci: nomor bab; nilai: per jalur (atau 'both'). */
const WEEK_FILES: Record<number, Partial<Record<Track | 'both', () => Promise<Day[]>>>> = {
  1: { both: () => import('./weeks/hangul-1').then((m) => m.default) },
  2: { both: () => import('./weeks/hangul-2').then((m) => m.default) },
  3: { eps: ch3(() => import('./chapters/eps-3')), topik: ch3(() => import('./chapters/topik-3')), life: ch3(() => import('./chapters/life-3')) },
  4: { eps: () => import('./weeks/eps-4').then((m) => m.default), topik: () => import('./weeks/topik1-4').then((m) => m.default), life: () => import('./weeks/topik1-4').then((m) => m.default) },
  5: { eps: () => import('./weeks/eps-5').then((m) => m.default), topik: () => import('./weeks/topik1-5').then((m) => m.default), life: () => import('./weeks/topik1-5').then((m) => m.default) },
  6: { eps: () => import('./weeks/eps-6').then((m) => m.default), topik: () => import('./weeks/topik1-6').then((m) => m.default), life: () => import('./weeks/topik1-6').then((m) => m.default) },
  7: { both: () => import('./weeks/shared-7').then((m) => m.default) },
  8: { both: () => import('./weeks/shared-8').then((m) => m.default) },
  25: { both: () => import('./weeks/mid-25').then((m) => m.default) },
};

/** Judul minggu: [id, en] untuk kedua jalur, atau { eps, topik } bila berbeda. */
type T = [string, string] | { eps: [string, string]; topik: [string, string] };
/** Judul minggu menurut jalur (jalur Sehari-hari memakai LIFE_TITLES). */
const titleOf = (w: number, track: Track): [string, string] => { if (track === 'life' && LIFE_TITLES[w]) return LIFE_TITLES[w]; const t = TITLES[w]; return Array.isArray(t) ? t : t[track === 'life' ? 'topik' : track]; };
/** Tujuan tahap menurut jalur. */
export const stageGoal = (st: Stage, track: Track): L => (track === 'life' ? L(...LIFE_GOALS[st.n]) : st.goal);
const TITLES: Record<number, T> = {
  1: ['Hangul 1: vokal & konsonan', 'Hangul 1: vowels & consonants'],
  2: ['Hangul 2: bunyi tegang, vokal gabung, batchim', 'Hangul 2: tense sounds, combined vowels, finals'],
  3: { eps: ['Tempat kerja & posisi', 'Workplace & positions'], topik: ['Perkenalan, angka & waktu', 'Introductions, numbers & time'] },
  4: { eps: ['Alat kerja, instruksi & transportasi', 'Tools, instructions & transport'], topik: ['Restoran, belanja & transportasi', 'Restaurants, shopping & transport'] },
  5: { eps: ['Tanda keselamatan · bank & kantor pos', 'Safety signs · bank & post office'], topik: ['Rumah sakit & apotek · bank & kantor pos', 'Hospital & pharmacy · bank & post office'] },
  6: { eps: ['Kontrak, gaji & cuti · sopan santun kerja', 'Contracts, pay & leave · workplace manners'], topik: ['Musim, cuaca & rencana · undangan', 'Seasons, weather & plans · invitations'] },
  7: ['Latihan tipe soal ujian', 'Exam question types'],
  8: ['Ulasan total & ujian akhir 60 hari', 'Full review & 60-day final'],
  9: { eps: ['Lampau & akan datang · aturan asrama', 'Past & future · dorm rules'], topik: ['Lampau & akan datang · tanya jalan & transit', 'Past & future · directions & transfers'] },
  10: { eps: ['-(으)ㄹ 수 있다 · hitung gaji & tunjangan', '-(으)ㄹ 수 있다 · pay & allowances'], topik: ['-(으)ㄹ 수 있다 · kantor pos & bank', '-(으)ㄹ 수 있다 · post office & bank'] },
  11: { eps: ['-고 싶다 · pinjam & kembalikan alat', '-고 싶다 · borrowing & returning tools'], topik: ['-고 싶다 · keluarga & hobi', '-고 싶다 · family & hobbies'] },
  12: ['Ulasan bulan 3', 'Month 3 review'],
  13: ['Alasan: -기 때문에', 'Reasons: -기 때문에'],
  14: ['Pengalaman: -(으)ㄴ 적이 있다', 'Experience: -(으)ㄴ 적이 있다'],
  15: ['Perubahan: -아/어지다', 'Change: -아/어지다'],
  16: ['Ulasan bulan 4', 'Month 4 review'],
  17: ['Syarat: -(으)면', 'Conditions: -(으)면'],
  18: ['Kewajiban: -아야/어야 되다', 'Obligation: -아야/어야 되다'],
  19: ['Izin & larangan: -아/어도 되다 · -(으)면 안 되다', 'Permission & bans: -아/어도 되다 · -(으)면 안 되다'],
  20: ['Ulasan bulan 5', 'Month 5 review'],
  21: { eps: ['Pengumuman K3 (keselamatan kerja)', 'Workplace safety notices'], topik: ['Undangan, pengumuman & iklan', 'Invitations, notices & ads'] },
  22: { eps: ['Cedera & prosedur kecelakaan kerja', 'Injuries & accident procedures'], topik: ['Menebak kalimat berikutnya', 'Guessing the next line'] },
  23: ['Tryout final 1', 'Final mock 1'],
  24: { eps: ['Tryout final 2 · siap lulus EPS-TOPIK', 'Final mock 2 · ready for EPS-TOPIK'], topik: ['Tryout final 2 · TOPIK I level 2', 'Final mock 2 · TOPIK I level 2'] },
  25: ['Jembatan menengah: alasan, dugaan & perubahan', 'Intermediate bridge: reasons, guesses & change'],
  26: ['Kutipan tak langsung 1: -다고 해요', 'Reported speech 1: -다고 해요'],
  27: ['Kutipan 2: -냐고 · -자고 · -라고 해요', 'Reported speech 2: -냐고 · -자고 · -라고 해요'],
  28: ['Dugaan: -(으)ㄴ 것 같다 · -나 보다', 'Guessing: -(으)ㄴ 것 같다 · -나 보다'],
  29: ['Penyesalan: -(으)ㄹ 걸 그랬다', 'Regret: -(으)ㄹ 걸 그랬다'],
  30: ['Ulasan bulan 7', 'Month 7 review'],
  31: ['Nuansa perasaan', 'Shades of feeling'],
  32: ['Ulasan bulan 8', 'Month 8 review'],
  33: ['Bentuk pasif (피동)', 'Passive forms (피동)'],
  34: ['Bentuk kausatif (사동)', 'Causative forms (사동)'],
  35: ['Bahasa formal: atasan & orang tua', 'Formal speech: bosses & elders'],
  36: ['Banmal: teman & pasangan', 'Casual speech: friends & partners'],
  37: { eps: ['Melapor barang cacat', 'Reporting defects'], topik: ['Membaca judul berita', 'Reading news headlines'] },
  38: { eps: ['Mengatur jadwal kerja', 'Arranging work schedules'], topik: ['Peribahasa 1', 'Proverbs 1'] },
  39: { eps: ['Meluruskan salah paham dengan rekan', 'Clearing up misunderstandings'], topik: ['Idiom dasar', 'Basic idioms'] },
  40: ['Ulasan bulan 10', 'Month 10 review'],
  41: ['Ulasan tata bahasa 1', 'Grammar review 1'],
  42: ['Ulasan tata bahasa 2', 'Grammar review 2'],
  43: ['Membaca tingkat menengah', 'Intermediate reading'],
  44: ['Mendengar tingkat menengah', 'Intermediate listening'],
  45: ['Tryout TOPIK II level 3 · 1', 'TOPIK II level 3 mock · 1'],
  46: ['Tryout TOPIK II level 3 · 2', 'TOPIK II level 3 mock · 2'],
  47: ['Persiapan ujian 1 tahun', 'One-year test prep'],
  48: ['Ujian 1 tahun · lencana emas & Advanced terbuka', 'One-year test · gold badge & Advanced unlocked'],
  49: ['Kontras & konsesi: -는 반면에 · -음에도 불구하고', 'Contrast & concession: -는 반면에 · -음에도 불구하고'],
  50: ['Sebab-akibat: -는 바람에 · -는 탓에 · -(으)로 인해', 'Cause & effect: -는 바람에 · -는 탓에 · -(으)로 인해'],
  51: ['Kosakata Sino-Korea: lingkungan', 'Sino-Korean words: environment'],
  52: ['Kosakata Sino-Korea: ekonomi', 'Sino-Korean words: economy'],
  53: ['Kosakata Sino-Korea: pendidikan', 'Sino-Korean words: education'],
  54: ['Kosakata Sino-Korea: psikologi', 'Sino-Korean words: psychology'],
  55: ['Kosakata Sino-Korea: teknologi', 'Sino-Korean words: technology'],
  56: ['Ulasan bulan 14', 'Month 14 review'],
  57: ['Menulis 51: teks praktis', 'Writing Q51: practical texts'],
  58: ['Menulis 52: teks penjelasan', 'Writing Q52: explanatory texts'],
  59: ['Akhiran formal: -습니다 · -는다/ㄴ다', 'Formal endings: -습니다 · -는다/ㄴ다'],
  60: ['Menulis 53: format & kertas berpetak', 'Writing Q53: format & manuscript paper'],
  61: ['Menulis 53: naik & turun', 'Writing Q53: increases & decreases'],
  62: ['Menulis 53: sebab & analisis', 'Writing Q53: causes & analysis'],
  63: ['Menulis 53: latihan penuh', 'Writing Q53: full practice'],
  64: ['Ulasan bulan 16', 'Month 16 review'],
  65: { eps: ['E-7-4: latihan wawancara', 'E-7-4: interview practice'], topik: ['Mendengar 21–50: berita', 'Listening Q21–50: news'] },
  66: { eps: ['E-7-4: presentasi perbaikan proses', 'E-7-4: process-improvement pitch'], topik: ['Mendengar 21–50: ceramah', 'Listening Q21–50: lectures'] },
  67: ['Mendengar: diskusi & sikap pembicara', 'Listening: talks & speaker attitude'],
  68: ['Berita & isu sosial 1', 'News & social issues 1'],
  69: ['Berita & isu sosial 2', 'News & social issues 2'],
  70: ['Latihan campuran menengah-atas', 'Upper-intermediate mixed drills'],
  71: ['Ulasan Advanced I · 1', 'Advanced I review · 1'],
  72: ['Ulasan Advanced I · 2', 'Advanced I review · 2'],
  73: ['Tryout TOPIK II level 4 · 1', 'TOPIK II level 4 mock · 1'],
  74: ['Tryout TOPIK II level 4 · 2', 'TOPIK II level 4 mock · 2'],
  75: ['Membaca editorial', 'Reading editorials'],
  76: ['Membaca kolom', 'Reading columns'],
  77: ['Cerpen Korea modern (petikan)', 'Modern Korean short stories (excerpts)'],
  78: ['Idiom tubuh 1: 손이 크다 · 발이 넓다', 'Body idioms 1: 손이 크다 · 발이 넓다'],
  79: ['Idiom tubuh 2: 눈치가 빠르다 · 입이 무겁다', 'Body idioms 2: 눈치가 빠르다 · 입이 무겁다'],
  80: ['Ulasan bulan 20', 'Month 20 review'],
  81: ['Menulis 54: struktur esai', 'Writing Q54: essay structure'],
  82: ['Menulis 54: ponsel pintar', 'Writing Q54: smartphones'],
  83: ['Menulis 54: lingkungan', 'Writing Q54: the environment'],
  84: ['Menulis 54: work-life balance', 'Writing Q54: work-life balance'],
  85: ['Menulis 54: era AI', 'Writing Q54: the AI era'],
  86: ['Debat 1', 'Debate 1'],
  87: ['Debat 2', 'Debate 2'],
  88: ['Ulasan bulan 22', 'Month 22 review'],
};
for (let w = 89; w <= 103; w++) TITLES[w] = w % 2 ? [`Final 2 tahun: tryout ${(w - 87) / 2}`, `2-year final: mock ${(w - 87) / 2}`] : [`Final 2 tahun: ulasan & kelemahan ${(w - 88) / 2}`, `2-year final: review & weak points ${(w - 88) / 2}`];
TITLES[104] = ['Ujian akhir 2 tahun & sertifikat', '2-year final exam & certificate'];

/** Judul bab yang menarik (bahasa Korea), ditampilkan sebagai judul utama "챕터 N". Teks terjemahan tetap tampil di bawahnya. */
type H = string | Partial<Record<Track, string>>;
const HOOKS: Record<number, H> = {
  1: '한글, 첫 글자를 만나요!',
  2: '받침이 숨어 있어요!',
  3: { eps: '첫 출근! 여기가 어디예요?', topik: '처음 뵙겠습니다!', life: '카페에서 만나요!' },
  4: { eps: '망치는 위험해요!', topik: '이거 얼마예요?', life: '이거 얼마예요?' },
  5: { eps: '여기서 담배 피우면 안 돼요!', topik: '배가 너무 아파요!', life: '배가 너무 아파요!' },
  6: { eps: '월급날은 언제예요?', topik: '주말에 비가 올 거예요!', life: '주말에 비가 올 거예요!' },
  7: '시험 문제, 겁먹지 마세요!',
  8: '60일, 끝까지 달려요!',
  25: '비가 와서 늦었어요!',
};
const hookOf = (w: number, track: Track) => { const h = HOOKS[w]; return typeof h === 'string' ? h : h?.[track]; };

const stageOf = (w: number) => STAGES.find((s) => w >= s.from && w <= s.to)!.n;

/** Semua bab untuk satu jalur. */
const weekCache: Partial<Record<Track, Week[]>> = {};
export function weeksFor(track: Track): Week[] {
  if (weekCache[track]) return weekCache[track]!;
  const out: Week[] = [];
  for (let w = 1; w <= 104; w++) {
    const [from, to] = weekRange(w); const pair = titleOf(w, track);
    const f = WEEK_FILES[w]; const raw = f?.[track] ?? f?.both; const staged = STAGED.has(w);
    const load = raw && (staged ? raw : () => raw().then(shiftDays(w)));
    out.push({ w, from, to, stage: stageOf(w), title: L(pair[0], pair[1]), hook: hookOf(w, track), staged, load });
  }
  return (weekCache[track] = out);
}
export const weekOfDay = (track: Track, n: number) => weeksFor(track).find((w) => n >= w.from && n <= w.to)!;
export const isLastOfWeek = (track: Track, n: number) => weekOfDay(track, n).to === n;

/** Hari penting: sertifikat / hadiah (hari terakhir bab 8, 24, 48, 74, 104). */
export const MILESTONES: Record<number, L> = {
  [weekRange(8)[1]]: L('Sertifikat 60 hari (Stage 1)', '60-day certificate (Stage 1)'),
  [weekRange(24)[1]]: L('Lulus Pra-Menengah (6 bulan)', 'Pre-Intermediate complete (6 months)'),
  [weekRange(48)[1]]: L('Lencana emas 1 tahun · Advanced terbuka', '1-year gold badge · Advanced unlocked'),
  [weekRange(74)[1]]: L('Lulus Advanced I', 'Advanced I complete'),
  [LAST_DAY]: L('Sertifikat 2 tahun Jalan Korea', 'Jalan Korea 2-year certificate'),
};
