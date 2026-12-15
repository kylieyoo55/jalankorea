// Mini Tryout TOPIK II (tingkat menengah): 10 mendengar + 10 membaca, soal buatan sendiri gaya TOPIK II.
import { L } from '../types';
import type { MockQ } from './types';

const lq = (n: number, audio: string, pid: string, pen: string, options: string[], answer: number, eid: string, een: string): MockQ =>
  ({ id: `t2m-L${n}`, sec: 'L', audio, prompt: L(pid, pen), options, answer, explain: L(eid, een) });
const rd = (n: number, passage: string, pid: string, pen: string, options: string[], answer: number, eid: string, een: string): MockQ =>
  ({ id: `t2m-R${n}`, sec: 'R', passage, prompt: L(pid, pen), options, answer, explain: L(eid, een) });

const Q_NEXT = ['Pilih kalimat berikutnya yang paling tepat.', 'Choose the most suitable next line.'] as const;
const Q_SAME = ['Pilih yang sesuai dengan isi.', 'Choose what matches the content.'] as const;
const Q_BLANK = ['Pilih yang paling tepat untuk ( ).', 'Choose the best fit for ( ).'] as const;
const Q_MAIN = ['Pilih gagasan utama.', 'Choose the main idea.'] as const;

export const TOPIK2_MINI: MockQ[] = [
  lq(1, '여자: 이번 주말에 등산 갈래요? 남자: 가고 싶은데 토요일에 회사에 가야 돼요.', ...Q_NEXT, ['그럼 일요일에 갈까요?', '네, 같이 회사에 가요.', '등산을 정말 싫어해요.', '토요일에 등산했어요.'], 0, 'Pria harus bekerja hari Sabtu → usul hari Minggu.', 'He works Saturday → suggest Sunday.'),
  lq(2, '남자: 회의 자료를 다 준비했어요? 여자: 거의 다 했는데 그래프만 남았어요.', ...Q_NEXT, ['그래프는 제가 도와줄게요.', '회의가 벌써 끝났어요.', '자료가 하나도 없어요.', '그래프를 좋아해요.'], 0, 'Tinggal grafik → tawarkan bantuan.', 'Only the chart is left → offer help.'),
  lq(3, '여자: 이 가방 환불하고 싶은데요. 남자: 영수증 가지고 오셨어요?', ...Q_NEXT, ['네, 여기 있어요.', '가방이 너무 예뻐요.', '환불이 뭐예요?', '영수증을 샀어요.'], 0, 'Ditanya struk → serahkan struk.', 'Asked for the receipt → hand it over.'),
  lq(4, '남자: 요즘 회사 근처로 이사해서 출근 시간이 30분이나 줄었어요. 여자: 잘됐네요. 아침에 운동도 할 수 있겠어요.', ...Q_SAME, ['남자는 최근에 이사했다.', '남자는 출근 시간이 늘었다.', '여자는 아침마다 운동한다.', '남자는 회사를 그만뒀다.'], 0, '이사해서 → sudah pindah.', '이사해서 → he has moved.'),
  lq(5, '여자: 다음 달부터 도서관이 밤 열 시까지 문을 엽니다. 단, 주말에는 여섯 시에 닫습니다.', ...Q_SAME, ['주말에는 도서관이 일찍 닫는다.', '도서관이 다음 달에 문을 닫는다.', '평일에는 여섯 시에 닫는다.', '도서관은 주말에 쉰다.'], 0, '주말에는 여섯 시에 닫습니다.', 'Closes at 6 on weekends.'),
  lq(6, '남자: 스마트폰을 오래 보면 눈이 쉽게 피곤해집니다. 한 시간에 한 번은 먼 곳을 보면서 눈을 쉬게 해 주세요.', ...Q_MAIN, ['눈 건강을 위해 자주 쉬어야 한다.', '스마트폰을 사면 안 된다.', '먼 곳을 보면 눈이 나빠진다.', '한 시간 동안 운동해야 한다.'], 0, 'Inti: istirahatkan mata secara rutin.', 'Main point: rest your eyes regularly.'),
  lq(7, '여자: 신입 사원 교육은 다음 주 월요일 아침 아홉 시에 3층 회의실에서 있습니다. 늦지 않도록 해 주세요.', 'Kapan pelatihan karyawan baru?', 'When is the new-staff training?', ['다음 주 월요일 아침', '이번 주 금요일 오후', '다음 주 수요일 저녁', '오늘 아침'], 0, '다음 주 월요일 아침 아홉 시.', 'Next Monday 9 a.m.'),
  lq(8, '남자: 비 때문에 오늘 야구 경기가 취소됐습니다. 표는 홈페이지에서 환불받을 수 있습니다.', ...Q_SAME, ['표는 인터넷으로 환불할 수 있다.', '경기는 예정대로 열린다.', '비가 와서 경기 시간이 바뀌었다.', '표는 경기장에서만 환불된다.'], 0, '홈페이지에서 환불.', 'Refund via the website.'),
  lq(9, '여자: 저는 처음에 한국어를 못해서 실수를 많이 했어요. 하지만 실수를 두려워하지 않고 계속 말했더니 실력이 많이 늘었어요.', ...Q_MAIN, ['실수를 두려워하지 말고 말해야 한다.', '실수를 하면 안 된다.', '한국어는 너무 어렵다.', '말하기보다 쓰기가 중요하다.'], 0, 'Jangan takut salah, terus bicara.', 'Don’t fear mistakes, keep talking.'),
  lq(10, '남자: 공장에서는 작업 전에 반드시 안전 장비를 확인해야 합니다. 안전모나 장갑이 없으면 작업을 시작하면 안 됩니다.', ...Q_SAME, ['안전 장비가 없으면 일하면 안 된다.', '장갑은 선택 사항이다.', '작업 후에 안전모를 쓴다.', '안전 장비는 사무실에 있다.'], 0, '없으면 작업을 시작하면 안 됩니다.', 'No gear → must not start work.'),
  rd(1, '요즘 혼자 밥을 먹는 사람이 늘고 있다. 그래서 식당들도 1인용 자리를 ( ) 있다.', ...Q_BLANK, ['만들고', '버리고', '잊어버리고', '팔지 않고'], 0, 'Makin banyak makan sendiri → restoran membuat kursi 1 orang.', 'More people eat alone → restaurants are making single seats.'),
  rd(2, '이 약은 하루에 두 번, 아침과 저녁 식사 후에 드십시오. 졸릴 수 있으니 운전은 ( ).', ...Q_BLANK, ['피하십시오', '하십시오', '시작하십시오', '배우십시오'], 0, 'Bisa mengantuk → hindari menyetir.', 'May cause drowsiness → avoid driving.'),
  rd(3, '[모집] 주말 영어 회화 동아리 · 매주 토요일 오후 2시 · 장소: 학생회관 301호 · 참가비 없음', ...Q_SAME, ['동아리는 돈을 내지 않아도 된다.', '동아리는 평일에 모인다.', '모임 장소는 도서관이다.', '오전에 모인다.'], 0, '참가비 없음 = gratis.', '참가비 없음 = free.'),
  rd(4, '김민수 씨는 5년 동안 같은 회사에 다니고 있다. 처음에는 일이 힘들었지만 지금은 팀장이 되어 신입 사원들을 가르치고 있다.', ...Q_SAME, ['김민수 씨는 지금 신입 사원을 가르친다.', '김민수 씨는 작년에 입사했다.', '김민수 씨는 회사를 옮겼다.', '김민수 씨는 처음부터 일이 쉬웠다.'], 0, '지금은 팀장 → mengajar karyawan baru.', 'Now a team lead teaching new staff.'),
  rd(5, '운동을 하면 건강해질 뿐만 아니라 스트레스도 줄어든다. 따라서 바쁘더라도 하루에 30분 정도는 운동하는 것이 좋다.', ...Q_MAIN, ['바빠도 매일 조금씩 운동하는 것이 좋다.', '운동은 스트레스를 늘린다.', '바쁜 사람은 운동하면 안 된다.', '하루에 세 시간 운동해야 한다.'], 0, 'Kesimpulan: tetap olahraga 30 menit.', 'Conclusion: exercise ~30 minutes daily.'),
  rd(6, '최근 전기 자전거를 타는 사람이 많아졌다. 하지만 인도에서 빠르게 달리는 경우가 많아 사고 위험도 ( ).', ...Q_BLANK, ['커지고 있다', '사라졌다', '없어질 것이다', '줄어들었다'], 0, '하지만 + bahaya kecelakaan → meningkat.', '하지만 + accident risk → rising.'),
  rd(7, '저는 한국에 온 지 3년이 되었습니다. 처음에는 김치를 못 먹었는데 지금은 김치가 없으면 밥을 못 먹을 정도입니다.', ...Q_SAME, ['지금은 김치를 아주 좋아한다.', '아직도 김치를 못 먹는다.', '한국에 온 지 1년이 되었다.', '김치를 처음부터 좋아했다.'], 0, 'Sekarang tidak bisa makan tanpa kimchi.', 'Now can’t eat without kimchi.'),
  rd(8, '회사에서 다음 달부터 재택근무를 일주일에 이틀 허용하기로 했다. 직원들은 출퇴근 시간이 줄어 만족하고 있다.', ...Q_SAME, ['직원들은 재택근무에 만족한다.', '재택근무는 매일 가능하다.', '재택근무가 금지되었다.', '출퇴근 시간이 늘었다.'], 0, '만족하고 있다.', 'They are satisfied.'),
  rd(9, '예전에는 편지를 써서 마음을 전했다. 요즘은 메시지를 보내는 것이 편하지만 손으로 쓴 편지는 여전히 특별한 감동을 준다.', ...Q_MAIN, ['손편지는 지금도 특별한 의미가 있다.', '편지는 이제 필요 없다.', '메시지는 불편하다.', '편지는 비싸다.'], 0, 'Surat tulisan tangan tetap istimewa.', 'Handwritten letters are still special.'),
  rd(10, '이번 축제에서는 다양한 나라의 음식을 맛볼 수 있다. 축제는 토요일과 일요일 이틀 동안 시청 앞 광장에서 열린다.', ...Q_SAME, ['축제는 이틀 동안 열린다.', '축제는 한 나라의 음식만 판다.', '축제는 공원에서 열린다.', '축제는 평일에 열린다.'], 0, '토요일과 일요일 이틀 동안.', 'Two days, Sat & Sun.'),
];
