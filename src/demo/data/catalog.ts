// Peta kurikulum 2 tahun (104 bab/챕터) untuk jalur EPS-TOPIK, TOPIK, dan Sehari-hari.
// Bab yang punya `load` sudah ada materinya; yang lain tampil "Segera" (sedang disiapkan).
// - Bab struktur baru (STAGED): 6 node = tahap 1–5 + ujian akhir, dibuat dari spesifikasi di data/chapters/ (lihat chapter.ts).
// - Bab lama: file di data/weeks/ (nomor hari ditulis menurut penomoran lama; otomatis digeser ke penomoran baru).
import { L, type Day } from './types';
import { LIFE_GOALS, LIFE_TITLES } from './lifeTitles';
import { buildChapter } from './chapter';

export type Track = 'eps' | 'topik' | 'life';
/** 1 = belum bisa Hangul · 2 = pemula (초급) · 3 = menengah (중급) · 4 = mahir (고급) */
export type Level = 1 | 2 | 3 | 4;
export const LEVEL_NAME: Record<Level, string> = { 1: '완전 처음', 2: '초급', 3: '중급', 4: '고급' };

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

/** Bab awal menurut tingkat: Level 1 = 챕터 1, Level 2 = 챕터 3, Level 3 = 챕터 25, Level 4 = 챕터 49 (Advanced I). */
export const START_CH: Record<Level, number> = { 1: 1, 2: 3, 3: 25, 4: 49 };
/** Hari (node) mulai menurut tingkat awal pelajar = node pertama bab awal. */
export const START_DAY: Record<Level, number> = { 1: 1, 2: weekRange(3)[0], 3: weekRange(25)[0], 4: weekRange(49)[0] };

export interface Stage { n: number; name: L; goal: L; from: number; to: number }
export const STAGES: Stage[] = [
  { n: 1, name: L('Starter & Basic', 'Starter & Basic'), goal: L('Baca Hangul + TOPIK 1 / dasar EPS', 'Read Hangul + TOPIK level 1 / EPS basics'), from: 1, to: 8 },
  { n: 2, name: L('Pra-Menengah', 'Pre-Intermediate'), goal: L('TOPIK I level 2 / lulus EPS-TOPIK', 'TOPIK I level 2 / pass EPS-TOPIK'), from: 9, to: 24 },
  { n: 3, name: L('Menengah', 'Intermediate'), goal: L('Masuk TOPIK II level 3 / bicara setingkat ketua tim', 'Enter TOPIK II level 3 / team-leader level talk'), from: 25, to: 48 },
  { n: 4, name: L('Advanced I', 'Advanced I'), goal: L('TOPIK II level 3 stabil / coba level 4', 'Solid TOPIK II level 3 / aim for level 4'), from: 49, to: 74 },
  { n: 5, name: L('Advanced II & Master', 'Advanced II & Master'), goal: L('TOPIK II level 4 / wawancara visa E-7-4', 'TOPIK II level 4 / E-7-4 visa interview'), from: 75, to: 104 },
];

/** Maskot kartu belajar menurut tingkat: Beomi (harimau) s.d. Pra-Menengah, Siru (shiba) di Menengah, Kami (burung) di Advanced. */
export const mascotOf = (chapter: number): 'tiger' | 'shiba' | 'magpie' => (chapter >= 49 ? 'magpie' : chapter >= 25 ? 'shiba' : 'tiger');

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

/** Judul bab yang menarik (bahasa Korea), ditampilkan sebagai judul utama "챕터 N". Teks terjemahan tetap tampil di bawahnya.
 *  string = sama untuk EPS & TOPIK; { eps, topik } bila beda. Jalur Sehari-hari memakai LIFE_HOOKS (bila ada). */
type H = string | { eps: string; topik: string };
const HOOKS: Record<number, H> = {
  1: '한글, 첫 글자를 만나요!',
  2: '받침이 숨어 있어요!',
  3: { eps: '첫 출근! 여기가 어디예요?', topik: '처음 뵙겠습니다!' },
  4: { eps: '망치는 위험해요!', topik: '이거 얼마예요?' },
  5: { eps: '여기서 담배 피우면 안 돼요!', topik: '배가 너무 아파요!' },
  6: { eps: '월급날은 언제예요?', topik: '주말에 비가 올 거예요!' },
  7: '시험 문제, 겁먹지 마세요!',
  8: '60일, 끝까지 달려요!',
  9: { eps: '어제 기숙사에서 뭐 했어요?', topik: '지하철을 갈아타야 해요!' },
  10: { eps: '야근하면 돈을 더 받을 수 있어요?', topik: '소포를 보낼 수 있어요?' },
  11: { eps: '드라이버 좀 빌리고 싶어요!', topik: '우리 가족을 소개하고 싶어요!' },
  12: '3개월, 벌써 이만큼 왔어요!',
  13: '늦어서 죄송해요, 왜냐하면…',
  14: '김치를 먹어 본 적이 있어요?',
  15: '한국어가 점점 쉬워져요!',
  16: '4개월, 다시 한번 정리해요!',
  17: '비가 오면 어떻게 해요?',
  18: { eps: '안전모를 꼭 써야 돼요!', topik: '오늘 숙제를 꼭 해야 돼요!' },
  19: '들어가도 돼요? 안 돼요!',
  20: '5개월, 실력을 확인해요!',
  21: { eps: '안전 수칙을 읽어 보세요!', topik: '초대장이 왔어요!' },
  22: { eps: '다쳤어요! 어떻게 해요?', topik: '다음에 무슨 말이 올까요?' },
  23: '실전처럼! 모의고사 1',
  24: { eps: '합격까지 한 걸음!', topik: '토픽 2급, 할 수 있어요!' },
  25: '비가 와서 늦었어요!',
  26: '친구가 내일 온다고 해요!',
  27: '같이 가자고 했어요!',
  28: '비가 올 것 같아요!',
  29: '우산을 가져올 걸 그랬어요!',
  30: '7개월, 숨 고르고 정리해요!',
  31: '기쁘기도 하고 슬프기도 해요!',
  32: '8개월, 여기까지 잘 왔어요!',
  33: '문이 저절로 열렸어요!',
  34: '아이에게 밥을 먹여요!',
  35: '사장님, 말씀 좀 드려도 될까요?',
  36: '야, 밥 먹었어?',
  37: { eps: '이 제품, 불량이에요!', topik: '오늘의 뉴스 제목은?' },
  38: { eps: '이번 주 근무표가 바뀌었어요!', topik: '세 살 버릇 여든까지 가요!' },
  39: { eps: '오해였어요, 미안해요!', topik: '발이 넓은 사람이에요!' },
  40: '10개월, 실력 점검!',
  41: '문법, 한 번에 정리해요! 1',
  42: '문법, 한 번에 정리해요! 2',
  43: '긴 글도 술술 읽혀요!',
  44: '빨라도 다 들려요!',
  45: '토픽 3급 도전! 1',
  46: '토픽 3급 도전! 2',
  47: '1년 시험, 준비됐나요?',
  48: '1년 완주! 금메달을 받아요!',
  49: '비싼 반면에 맛있어요!',
  50: '버스를 놓치는 바람에 늦었어요!',
  51: '지구가 아파요!',
  52: '물가가 너무 올랐어요!',
  53: '공부는 왜 해야 할까요?',
  54: '마음을 읽어 볼까요?',
  55: 'AI가 내 일을 할까요?',
  56: '14개월, 단단하게 다져요!',
  57: '안내문을 써 볼까요?',
  58: '설명하는 글, 어렵지 않아요!',
  59: '격식 있게 말해 봅니다!',
  60: '원고지, 칸을 채워요!',
  61: '그래프가 올라갔어요!',
  62: '왜 그렇게 됐을까요?',
  63: '53번, 끝까지 써 봐요!',
  64: '16개월, 다시 점검해요!',
  65: { eps: '면접, 떨지 마세요!', topik: '뉴스가 들려요!' },
  66: { eps: '제 아이디어를 들어 보세요!', topik: '강의가 이해돼요!' },
  67: '말하는 사람의 생각은?',
  68: '요즘 무슨 일이 있을까요? 1',
  69: '요즘 무슨 일이 있을까요? 2',
  70: '중고급, 섞어서 연습해요!',
  71: '고급 I, 돌아보기 1',
  72: '고급 I, 돌아보기 2',
  73: '토픽 4급 도전! 1',
  74: '토픽 4급 도전! 2',
  75: '사설 속 숨은 뜻은?',
  76: '칼럼을 읽어 볼까요?',
  77: '소설 속으로 들어가요!',
  78: '손이 큰 우리 엄마!',
  79: '눈치가 빠르시네요!',
  80: '20개월, 거의 다 왔어요!',
  81: '에세이, 뼈대부터 세워요!',
  82: '스마트폰 없이 살 수 있을까요?',
  83: '환경을 지키려면?',
  84: '일과 삶, 균형이 필요해요!',
  85: 'AI 시대, 우리는?',
  86: '찬성? 반대? 토론해요! 1',
  87: '찬성? 반대? 토론해요! 2',
  88: '22개월, 마지막 점검!',
  104: '2년 완주! 수료증을 받아요!',
};
for (let w = 89; w <= 103; w++) HOOKS[w] = w % 2 ? `실전 모의고사 ${(w - 87) / 2}!` : `약점을 잡아라! ${(w - 88) / 2}`;
const LIFE_HOOKS: Record<number, string> = {
  3: '카페에서 만나요!', 4: '이거 얼마예요?', 5: '배가 너무 아파요!', 6: '주말에 비가 올 거예요!',
  7: '이 표지판은 무슨 뜻이에요?', 9: '우리 가족을 소개할게요!', 10: '주말에 뭐 해요?', 11: '한국의 겨울은 정말 추워요!',
  13: '맛있게 드세요!', 14: '카톡 보냈어요!', 15: '택배가 왔어요!', 17: '감기에 걸렸어요!',
  18: '제주도 가는 표 있어요?', 19: '우리 동네에 놀러 오세요!', 21: '이 대사, 들어 봤어요?', 22: '콘서트 티켓 성공!',
  23: '수다 떨어요!', 24: '6개월, 반이나 왔어요!', 26: '제 이야기 들어 볼래요?', 27: '친구가 맛있대요!',
  29: '그때 말할 걸 그랬어요!', 31: '오늘 기분 어때요?', 33: '우리 말 놓을까요?', 34: '한국 친구 사귀기!',
  35: '첫 데이트, 떨려요!', 36: '9개월, 다시 다져요!', 37: '떡볶이 하나 주세요!', 38: '웹툰 다음 화가 궁금해요!',
  39: '완전 대박!', 41: '서울, 어디부터 갈까요?', 42: '바다 보러 부산 가요!', 43: '오늘의 뉴스, 읽어 볼까요?',
  44: '귀로 듣는 한국어!', 45: '우리 고향을 소개해요!', 46: '여행 이야기 들려줄게요!', 49: '같은 말, 다른 느낌!',
  50: '그림의 떡이에요!', 51: '세 살 버릇 여든까지 가요!', 52: '밥 묵었나?', 53: '노래로 배워요!',
  54: '드라마 주인공처럼!', 55: '영화 한 편 볼까요?', 57: '오늘의 일기', 58: '메일 잘 받았습니다!',
  59: '별 다섯 개 드려요!', 60: '15개월, 점검해요!', 61: '제 생각은요…', 62: '죄송하지만 어려울 것 같아요!',
  63: '같이 이야기해 봐요!', 65: '집 구하기 대작전!', 66: '통장 만들러 왔어요!', 67: '비자 연장하러 왔어요!',
  68: '회식 가요?', 69: '추석에 뭐 해요?', 73: '브이로그 찍어요!', 74: '이 가게, 강추해요!',
  75: '에세이 한 편 읽어요!', 76: '소설 속으로 들어가요!', 77: '한국의 역사 이야기', 81: '찬성? 반대?',
  82: '인터뷰를 해 볼까요?', 83: '발표, 떨지 마세요!', 84: '21개월, 점검해요!', 85: '어디든 혼자 갈 수 있어요!',
  86: '아재 개그 알아요?', 87: '눈치 챙기세요!',
};
for (let w = 89; w <= 103; w++) LIFE_HOOKS[w] = w % 2 ? `자유롭게 말해요! ${(w - 87) / 2}` : `약점을 잡아라! ${(w - 88) / 2}`;
const hookOf = (w: number, track: Track) => {
  if (track === 'life' && LIFE_HOOKS[w]) return LIFE_HOOKS[w];
  const h = HOOKS[w]; return typeof h === 'string' ? h : h?.[track === 'life' ? 'topik' : track];
};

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
/** Label node untuk layar (tanpa kata "Hari/Day"): "챕터 3 · 단계 2", "챕터 3 · 최종 테스트", "챕터 4 · 레슨 2". */
export const dayLabel = (track: Track, n: number): string => {
  const w = weekOfDay(track, n); const i = n - w.from + 1;
  if (w.staged) return `챕터 ${w.w} · ${i >= 6 ? '최종 테스트' : `단계 ${i}`}`;
  return `챕터 ${w.w} · 레슨 ${i}`;
};
export const isLastOfWeek = (track: Track, n: number) => weekOfDay(track, n).to === n;

/** Hari penting: sertifikat / hadiah (hari terakhir bab 8, 24, 48, 74, 104). */
export const MILESTONES: Record<number, L> = {
  [weekRange(8)[1]]: L('Sertifikat 60 hari (Stage 1)', '60-day certificate (Stage 1)'),
  [weekRange(24)[1]]: L('Lulus Pra-Menengah (6 bulan)', 'Pre-Intermediate complete (6 months)'),
  [weekRange(48)[1]]: L('Lencana emas 1 tahun · Advanced terbuka', '1-year gold badge · Advanced unlocked'),
  [weekRange(74)[1]]: L('Lulus Advanced I', 'Advanced I complete'),
  [LAST_DAY]: L('Sertifikat 2 tahun Jalan Korea', 'Jalan Korea 2-year certificate'),
};
