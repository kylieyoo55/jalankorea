// Gambar 3D (public/art/obj, bg, npc, cat, pose) dipakai menggantikan emoji.
// Data pelajaran tetap menulis emoji; fungsi di sini memilih gambar yang cocok
// berdasarkan kata Korea (paling tepat) atau emoji yang artinya tidak ambigu.
import { useEffect, useState } from 'react';
import type { Char, Day } from '../data/types';

const obj = (n: string) => `/art/obj/${n}.webp`;

/** Kata Korea → gambar benda. */
const WORD_PIC: Record<string, string> = {
  // tanda keselamatan
  금연: 'sign-no-smoking', 출입금지: 'sign-no-entry', 화기엄금: 'sign-no-fire', 비상구: 'sign-emergency-exit',
  소화기: 'sign-fire-extinguisher', 미끄럽다: 'sign-slippery-floor', 감전: 'sign-high-voltage', 고압: 'sign-high-voltage',
  낙하물: 'sign-falling-objects', '안전모 착용': 'sign-wear-helmet', '보안경 착용': 'sign-wear-goggles',
  // alat pelindung
  안전모: 'ppe-helmet', 안전화: 'ppe-safety-shoes', 안전조끼: 'ppe-safety-vest', 장갑: 'ppe-work-gloves', '작업 장갑': 'ppe-work-gloves',
  마스크: 'ppe-mask', 귀마개: 'ppe-earplugs', 보안경: 'ppe-goggles', 안전벨트: 'ppe-safety-belt', 안전대: 'ppe-safety-belt',
  // alat kerja
  망치: 'tool-hammer', 드라이버: 'tool-screwdriver', 렌치: 'tool-wrench', 스패너: 'tool-wrench', 톱: 'tool-saw', 사다리: 'tool-ladder',
  지게차: 'tool-forklift', '컨베이어 벨트': 'tool-conveyor-belt', 컨베이어: 'tool-conveyor-belt', 손수레: 'tool-hand-cart', 수레: 'tool-hand-cart',
  // uang
  '천 원': 'money-1000-won', 천원: 'money-1000-won', '오천 원': 'money-5000-won', 오천원: 'money-5000-won',
  '만 원': 'money-10000-won', 만원: 'money-10000-won', 원: 'money-10000-won', 돈: 'money-10000-won', 현금: 'money-10000-won',
  동전: 'money-coins', 교통카드: 'money-transit-card',
  // makanan
  김밥: 'food-kimbap', 삼각김밥: 'food-triangle-kimbap', 떡볶이: 'food-tteokbokki', 비빔밥: 'food-bibimbap',
  김치: 'food-kimchi', 라면: 'food-ramen', 반찬: 'food-banchan',
};

/** Emoji yang artinya jelas → gambar benda. */
const EMOJI_PIC: Record<string, string> = {
  '⛑️': 'ppe-helmet', '🚭': 'sign-no-smoking', '⛔': 'sign-no-entry', '🧯': 'sign-fire-extinguisher',
  '🔨': 'tool-hammer', '🪛': 'tool-screwdriver', '🔧': 'tool-wrench', '🪚': 'tool-saw', '🪜': 'tool-ladder',
  '🥽': 'ppe-goggles', '🦻': 'ppe-earplugs', '🧤': 'ppe-work-gloves', '🪙': 'money-coins', '🍙': 'food-triangle-kimbap',
};

/** Path gambar untuk sebuah emoji (dan kata Korea bila ada), atau null. */
export function picFor(art?: string, ko?: string): string | null {
  const k = ko?.trim();
  if (k && WORD_PIC[k]) return obj(WORD_PIC[k]);
  if (art && EMOJI_PIC[art]) return obj(EMOJI_PIC[art]);
  return null;
}

/** Kode Noto untuk emoji: "1f4de", "1f469_200d_1f373" (tanpa fe0f). */
const notoCode = (e: string) => [...e].map((c) => c.codePointAt(0)!.toString(16)).filter((h) => h !== 'fe0f').join('_');
const NOTO = 'https://fonts.gstatic.com/s/e/notoemoji/latest';

/** Emoji atau gambar 3D. size = ukuran dalam px.
 *  Emoji biasa → Noto bergerak (besar) / Noto statis (kecil) → kalau gagal, emoji sistem. */
export function Emo({ art, ko, size, cls = '' }: { art?: string; ko?: string; size: number; cls?: string }) {
  const src = picFor(art, ko);
  const [fail, setFail] = useState(0);
  useEffect(() => setFail(0), [art]);
  if (src) return <img src={src} alt="" aria-hidden="true" draggable={false} style={{ width: size * 1.15, height: size * 1.15 }} className={`select-none object-contain ${cls}`} />;
  if (!art) return null;
  const code = notoCode(art);
  const tries = size >= 40 ? [`${NOTO}/${code}/512.webp`, `${NOTO}/${code}/emoji.svg`] : [`${NOTO}/${code}/emoji.svg`];
  if (fail < tries.length) return (
    <img key={tries[fail]} src={tries[fail]} alt="" aria-hidden="true" draggable={false} onError={() => setFail((f) => f + 1)}
      style={{ width: size * 1.1, height: size * 1.1 }} className={`inline-block select-none object-contain ${size >= 40 ? 'anim-float' : ''} ${cls}`} />
  );
  return <span aria-hidden="true" style={{ fontSize: size, lineHeight: 1 }} className={cls}>{art}</span>;
}

// ---------- latar tempat ----------
export type Scene = 'convenience-store' | 'cafe' | 'restaurant' | 'traditional-market' | 'factory' | 'construction-site' | 'farm-greenhouse'
  | 'dormitory' | 'office' | 'hospital' | 'pharmacy' | 'bank' | 'subway-station' | 'bus-stop-street' | 'living-room';

const SCENE_WORDS: [Scene, string[]][] = [
  ['convenience-store', ['편의점', '삼각김밥', '계산하다', '봉투']],
  ['cafe', ['카페', '커피', '아메리카노', '라떼', '케이크']],
  ['restaurant', ['식당', '메뉴', '주문', '비빔밥', '불고기', '김치찌개', '반찬', '맛있다', '맵다']],
  ['traditional-market', ['시장', '깎', '사과', '바나나', '가게', '싸다', '비싸다']],
  ['factory', ['공장', '기계', '안전모', '안전화', '작업', '망치', '전원', '창고', '금연', '화기엄금', '위험']],
  ['construction-site', ['건설', '현장', '사다리', '추락']],
  ['farm-greenhouse', ['농장', '비닐하우스', '딸기', '농사']],
  ['dormitory', ['기숙사', '분리수거', '청소', '소음']],
  ['office', ['사무실', '회사', '근로계약서', '급여', '월급', '연차', '휴가', '결근', '보고', '수고하셨습니다']],
  ['hospital', ['병원', '의사', '아프다', '아파요', '감기', '열', '기침', '내과', '치과']],
  ['pharmacy', ['약국', '약', '처방전', '식후']],
  ['bank', ['은행', '송금', '환전', '통장', '수수료', '우체국', '소포', '택배']],
  ['subway-station', ['지하철', '호선', '갈아타다', '역', '교통카드']],
  ['bus-stop-street', ['버스', '정류장', '택시', '길', '사거리', '신호등', '건너다', '오른쪽', '왼쪽']],
  ['living-room', ['집', '엄마', '아빠', '집들이', '가족', '날씨', '주말']],
];

/** Tebak tempat pelajaran dari kata-kata di kartu hari itu. */
const SCENE_EMOJI: Record<string, Scene> = {
  '🏭': 'factory', '🧰': 'factory', '🛠️': 'factory', '🚭': 'factory', '🧱': 'construction-site', '☕': 'cafe', '🍲': 'restaurant',
  '🛍️': 'traditional-market', '🛏️': 'dormitory', '🚌': 'bus-stop-street', '🚦': 'bus-stop-street', '🚗': 'bus-stop-street',
  '🧭': 'bus-stop-street', '🗺️': 'bus-stop-street', '🤧': 'hospital', '📦': 'bank', '🧾': 'office',
};

export function sceneFor(day: Day): Scene | null {
  if (SCENE_EMOJI[day.scene]) return SCENE_EMOJI[day.scene];
  const words = day.steps.flatMap((s) => (s.kind === 'card' ? [s.ko] : s.kind === 'cards' ? s.cards.map((c) => c.ko) : []));
  const text = [day.ko ?? '', ...words].join(' ');
  let best: Scene | null = null, top = 0;
  for (const [sc, keys] of SCENE_WORDS) {
    const n = keys.reduce((a, k) => a + (text.includes(k) ? 1 : 0), 0);
    if (n > top) { top = n; best = sc; }
  }
  return top >= 2 ? best : null;
}
export const sceneSrc = (s: Scene) => `/art/bg/bg-${s}.webp`;

// ---------- pose karakter baru ----------
export type Act = 'surprised' | 'working' | 'calling' | 'eating' | 'running';
const HAS: Record<Act, Char[]> = {
  surprised: ['tiger', 'bear', 'rabbit'], working: ['bear', 'tiger', 'magpie'], calling: ['tiger', 'bear', 'otter'],
  eating: ['tiger', 'bear', 'shiba'], running: ['tiger', 'bear', 'rabbit'],
};
/** Path pose bila karakter punya gambar itu, atau null. */
export const poseSrc = (a: Act, c: Char): string | null => (HAS[a].includes(c) ? `/art/pose/${a}-${c}.webp` : null);

/** Pose yang cocok dengan tempat pelajaran. */
export function sceneAct(s: Scene | null): Act | null {
  if (s === 'factory' || s === 'construction-site' || s === 'farm-greenhouse') return 'working';
  if (s === 'restaurant' || s === 'cafe' || s === 'traditional-market') return 'eating';
  if (s === 'subway-station' || s === 'bus-stop-street') return 'running';
  return null;
}
