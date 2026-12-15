// Minggu 4 · Hari 28–30, dipakai bersama semua jalur: transportasi umum, lalu ulasan & ujian bab.
import { L, type Day } from '../types';
import { ch, gram, hearSent, info, match, order, radio, rq, sent, word } from '../make';

const days: Day[] = [
  {
    n: 28, title: L('Kereta & bus: 타다 · 내리다', 'Subway & bus: 타다 · 내리다'), ko: '버스를 타요', chars: ['otter', 'rabbit'], scene: '🚌', cover: 'plan',
    goal: L('Naik dan turun kendaraan umum, tanya halte dan stasiun.', 'Get on and off public transport, ask about stops and stations.'),
    intro: L('Hari libur! Suri mau pergi ke kota. Ayo belajar naik bus dan kereta.', 'Day off! Suri wants to go into town. Let’s learn to ride the bus and subway.'),
    steps: [
      word('지하철', 'kereta bawah tanah (subway)', 'subway', '🚇', '지하철을 타요.', 'Saya naik subway.', 'I take the subway.'),
      word('버스', 'bus', 'bus', '🚌', '버스를 타요.', 'Saya naik bus.', 'I take the bus.'),
      word('역', 'stasiun', 'station', '🚉', '역이 어디에 있어요?', 'Di mana stasiunnya?', 'Where is the station?'),
      word('정류장', 'halte bus', 'bus stop', '🚏', '정류장이 은행 앞에 있어요.', 'Halte ada di depan bank.', 'The bus stop is in front of the bank.'),
      word('타다', 'naik (kendaraan)', 'get on, ride', '🚶', '지하철을 타세요.', 'Naiklah subway.', 'Take the subway.'),
      word('내리다', 'turun (dari kendaraan)', 'get off', '🛬', '여기에서 내려요.', 'Saya turun di sini.', 'I get off here.'),
      word('다음', 'berikutnya', 'next', '⏭️', '다음 역', 'stasiun berikutnya', 'the next station'),
      info('Naik pakai 을/를, turun pakai 에서', 'Ride with 을/를, get off with 에서', 'Bahasa Korea bilang "naik BUS-nya": 버스를 타요 (pakai 을/를, bukan 에). Turun di suatu tempat: 서울역에서 내려요.', 'Korean says "ride THE BUS" with an object marker: 버스를 타요 (not 에). Get off at a place: 서울역에서 내려요.', '📐'),
      gram('N을/를 타요 · N에서 내려요', 'naik N · turun di N', 'take N · get off at N', '버스를 타고 시청에서 내려요.', 'Naik bus lalu turun di balai kota.', 'I take the bus and get off at City Hall.'),
      sent('"지하철( ) 타요."', '"지하철( ) 타요."', ['을', '를', '에'], 0, '지하철 berakhir dengan batchim ㄹ → 을.', '지하철 ends in ㄹ → 을.'),
      sent('"버스( ) 타요."', '"버스( ) 타요."', ['를', '을', '에서'], 0, '버스 berakhir dengan vokal → 를.', '버스 ends in a vowel → 를.'),
      sent('"다음 정류장( ) 내려요."', '"다음 정류장( ) 내려요."', ['에서', '을', '로'], 0),
      order('Turun di halte berikutnya.', 'Get off at the next stop.', ['다음', '정류장에서', '내려요.']),
      hearSent('다음 역에서 내리세요.', [['Turunlah di stasiun berikutnya.', 'Get off at the next station.'], ['Naiklah subway.', 'Take the subway.'], ['Halte ada di depan bank.', 'The stop is in front of the bank.']], 0),
      match([['지하철', 'subway', 'subway'], ['정류장', 'halte bus', 'bus stop'], ['타다', 'naik', 'get on'], ['내리다', 'turun', 'get off']]),
      radio('Bus ke Stasiun Seoul?', 'A bus to Seoul Station?', [
        ['otter', '기사님, 이 버스 서울역에 가요?', 'Pak sopir, bus ini ke Stasiun Seoul?', 'Excuse me, does this bus go to Seoul Station?'],
        ['driver', '아니요, 안 가요. 지하철을 타세요.', 'Tidak. Naik subway saja.', 'No, it doesn’t. Take the subway.'],
        ['otter', '지하철역이 어디에 있어요?', 'Stasiun subway di mana?', 'Where is the subway station?'],
        ['driver', '은행 앞에 있어요.', 'Di depan bank.', 'In front of the bank.'],
      ], [
        rq('Suri harus naik apa?', 'What should Suri take?', [{ t: '지하철', art: '🚇' }, { t: '버스', art: '🚌' }, { t: '택시', art: '🚕' }], 0),
        rq('Stasiun subway ada di mana?', 'Where is the subway station?', [L('di depan bank', 'in front of the bank'), L('di belakang bank', 'behind the bank'), L('di samping halte', 'next to the stop')], 0),
      ]),
    ],
  },
  {
    n: 29, title: L('Transit & kartu transportasi', 'Transfers & the transit card'), ko: '1호선으로 갈아타세요', chars: ['tiger', 'rabbit'], scene: '🔄', cover: 'guide',
    goal: L('Tanya jalur kereta, tempat ganti kereta, dan isi saldo kartu.', 'Ask about lines and transfers, and top up your transit card.'),
    intro: L('Tori bekerja di stasiun. Beomi tersesat… Ayo bantu dia ganti jalur!', 'Tori works at the station. Beomi is lost… Let’s help him change lines!'),
    steps: [
      word('호선', 'jalur (kereta)', 'line (subway)', '🚇', '1호선을 타세요.', 'Naik jalur 1.', 'Take Line 1.'),
      word('갈아타다', 'ganti (kendaraan), transit', 'transfer, change', '🔄', '시청역에서 갈아타요.', 'Saya transit di Stasiun Balai Kota.', 'I transfer at City Hall Station.'),
      gram('N(으)로 갈아타세요', 'ganti ke N', 'change to N', '1호선으로 갈아타세요.', 'Ganti ke jalur 1.', 'Change to Line 1.'),
      sent('"2호선( ) 갈아타세요."', '"2호선( ) 갈아타세요."', ['으로', '로', '을'], 0, '호선 berakhir dengan batchim ㄴ → 으로.', '호선 ends in ㄴ → 으로.'),
      sent('"버스( ) 갈아타요."', '"버스( ) 갈아타요."', ['로', '으로', '를'], 0, '버스 berakhir dengan vokal → 로.', '버스 ends in a vowel → 로.'),
      word('교통카드', 'kartu transportasi', 'transit card', '💳', '교통카드가 있어요?', 'Punya kartu transportasi?', 'Do you have a transit card?'),
      word('충전하다', 'mengisi saldo', 'top up', '🔋', '교통카드를 충전해요.', 'Saya isi saldo kartu transportasi.', 'I top up my transit card.'),
      word('찍다', 'menempelkan (kartu), tap', 'tap (a card)', '👆', '카드를 찍으세요.', 'Tempelkan kartunya.', 'Tap your card.'),
      word('편의점', 'minimarket', 'convenience store', '🏪', '편의점에서 충전해요.', 'Isi saldo di minimarket.', 'Top up at the convenience store.'),
      info('Tips: kartu transportasi Korea', 'Tip: Korean transit cards', 'Kartu T-money dibeli dan diisi di minimarket (편의점) atau mesin di stasiun. Tempelkan (찍다) saat naik DAN turun bus, supaya dapat diskon transit.', 'You buy and top up T-money cards at a convenience store (편의점) or station machine. Tap (찍다) when you get on AND off the bus to get the transfer discount.', '💳'),
      order('Ganti ke jalur 1 di Stasiun Seoul.', 'Change to Line 1 at Seoul Station.', ['서울역에서', '1호선으로', '갈아타세요.']),
      order('Saya isi saldo kartu di minimarket.', 'I top up my card at the convenience store.', ['편의점에서', '교통카드를', '충전해요.']),
      hearSent('교통카드를 찍으세요.', [['Tempelkan kartu transportasi.', 'Tap your transit card.'], ['Isi saldo kartu transportasi.', 'Top up your transit card.'], ['Ganti ke jalur 2.', 'Change to Line 2.']], 0),
      match([['갈아타다', 'transit', 'transfer'], ['충전하다', 'isi saldo', 'top up'], ['찍다', 'tap kartu', 'tap'], ['호선', 'jalur', 'line']]),
      radio('Di loket stasiun', 'At the station office', [
        ['tiger', '실례합니다. 강남역에 어떻게 가요?', 'Permisi. Bagaimana ke Stasiun Gangnam?', 'Excuse me. How do I get to Gangnam Station?'],
        ['rabbit', '여기에서 1호선을 타세요. 그리고 시청역에서 2호선으로 갈아타세요.', 'Naik jalur 1 dari sini. Lalu di Stasiun Balai Kota ganti ke jalur 2.', 'Take Line 1 from here. Then change to Line 2 at City Hall.'],
        ['tiger', '교통카드 충전은 어디에서 해요?', 'Isi saldo kartu di mana?', 'Where can I top up my card?'],
        ['rabbit', '역 안 편의점에서 해요.', 'Di minimarket di dalam stasiun.', 'At the convenience store inside the station.'],
      ], [
        rq('Beomi ganti jalur di mana?', 'Where does Beomi change lines?', [{ t: '시청역', art: '🏛️' }, { t: '서울역', art: '🚉' }, { t: '강남역', art: '🏙️' }], 0),
        rq('Di mana isi saldo kartu?', 'Where can he top up?', [{ t: '편의점', art: '🏪' }, { t: '은행', art: '🏦' }, { t: '버스', art: '🚌' }], 0),
      ]),
    ],
  },
  {
    n: 30, title: L('Ulasan minggu 4 & ujian bab', 'Week 4 review & chapter test'), ko: '4주 차 정리', chars: ['tiger', 'rabbit', 'otter'], scene: '🏅', cover: 'trophy',
    goal: L('Ulang instruksi, permintaan, dan transportasi minggu ini, lalu lulus ujian bab.', 'Review this week’s instructions, requests and transport, then pass the chapter test.'),
    intro: L('Minggu yang sibuk! Ayo ulang semuanya sebelum ujian.', 'What a busy week! Let’s review it all before the test.'),
    steps: [
      info('Ringkasan minggu 4', 'Week 4 summary', 'V-(으)세요 = silakan/tolong V · V-아/어 주세요 = tolong V-kan untuk saya · N 주세요 = minta N · N을/를 타요 = naik N · N에서 내려요 = turun di N · N(으)로 갈아타요 = ganti ke N', 'V-(으)세요 = please V · V-아/어 주세요 = please V for me · N 주세요 = N, please · N을/를 타요 = take N · N에서 내려요 = get off at N · N(으)로 갈아타요 = change to N', '📝'),
      word('택시', 'taksi', 'taxi', '🚕', '택시를 타요.', 'Saya naik taksi.', 'I take a taxi.'),
      word('걸어가다', 'jalan kaki', 'walk (there)', '🚶', '역까지 걸어가요.', 'Saya jalan kaki sampai stasiun.', 'I walk to the station.'),
      sent('Pilih yang benar: "택시( ) 타요."', 'Pick the right one: "택시( ) 타요."', ['를', '을', '에서'], 0),
      sent('Pilih yang benar: "여기에서 ( )."', 'Pick the right one: "여기에서 ( )."', ['내려 주세요', '내려가 주세요', '내리 주세요'], 0),
      ch(L('"갈아타다" artinya…', '"갈아타다" means…'), [L('ganti kendaraan', 'transfer'), L('turun', 'get off'), L('isi saldo', 'top up')], 0, { skill: 'sentence' }),
      order('Tolong turunkan saya di depan stasiun.', 'Please drop me off in front of the station.', ['역', '앞에서', '내려', '주세요.']),
      hearSent('시청역에서 2호선으로 갈아타세요.', [['Di Stasiun Balai Kota ganti ke jalur 2.', 'Change to Line 2 at City Hall.'], ['Naik jalur 2 di Stasiun Seoul.', 'Take Line 2 at Seoul Station.'], ['Turun di Stasiun Balai Kota.', 'Get off at City Hall.']], 0),
      hearSent('교통카드를 충전해 주세요.', [['Tolong isi saldo kartu transportasi.', 'Please top up the transit card.'], ['Tolong tempelkan kartunya.', 'Please tap the card.'], ['Kartunya tidak ada.', 'There’s no card.']], 0),
      match([['택시', 'taksi', 'taxi'], ['역', 'stasiun', 'station'], ['다음', 'berikutnya', 'next'], ['걸어가다', 'jalan kaki', 'walk']]),
      radio('Naik taksi ke pabrik', 'A taxi to the factory', [
        ['tiger', '기사님, 안산 공장으로 가 주세요.', 'Pak, tolong ke pabrik di Ansan.', 'Please take me to the factory in Ansan.'],
        ['driver', '네. 공장 앞에서 내려요?', 'Baik. Turun di depan pabrik?', 'Sure. Getting off in front of the factory?'],
        ['tiger', '아니요, 정류장 옆에서 내려 주세요.', 'Tidak, tolong turunkan di samping halte.', 'No, please drop me next to the bus stop.'],
        ['driver', '네, 알겠습니다.', 'Baik, mengerti.', 'All right.'],
      ], [
        rq('Beomi naik apa?', 'What does Beomi take?', [{ t: '택시', art: '🚕' }, { t: '버스', art: '🚌' }, { t: '지하철', art: '🚇' }], 0),
        rq('Beomi turun di mana?', 'Where does Beomi get off?', [L('di samping halte', 'next to the bus stop'), L('di depan pabrik', 'in front of the factory'), L('di stasiun', 'at the station')], 0),
      ]),
    ],
  },
];

export default days;
