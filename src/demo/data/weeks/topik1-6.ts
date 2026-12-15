// Jalur TOPIK I (juga jalur Sehari-hari) · Minggu 6 (Hari 38–45): musim, cuaca, rencana (-(으)ㄹ 거예요), prakiraan cuaca.
// Hari 42–45 (sopan santun, undangan + ujian bab) dipakai bersama: lihat shared-6.ts.
import { L, type Day } from '../types';
import { ch, gram, hearSent, info, match, order, pic, radio, rq, sent, word } from '../make';
import shared from './shared-6';

const days: Day[] = [
  {
    n: 38, title: L('Empat musim di Korea', 'Korea’s four seasons'), ko: '봄, 여름, 가을, 겨울', chars: ['otter', 'rabbit'], scene: '🍁', cover: 'chat',
    goal: L('Sebut empat musim dan bulan-bulannya.', 'Name the four seasons and their months.'),
    intro: L('Indonesia punya dua musim, Korea punya empat! Ayo kenalan dengan musim di Korea.', 'Indonesia has two seasons, Korea has four! Let’s meet Korea’s seasons.'),
    steps: [
      word('계절', 'musim', 'season', '🗓️', '한국은 계절이 네 개예요.', 'Korea punya empat musim.', 'Korea has four seasons.'),
      word('봄', 'musim semi', 'spring', '🌸', '봄에 꽃이 많아요.', 'Di musim semi banyak bunga.', 'There are lots of flowers in spring.'),
      word('여름', 'musim panas', 'summer', '☀️', '여름은 더워요.', 'Musim panas itu panas.', 'Summer is hot.'),
      word('가을', 'musim gugur', 'autumn', '🍁', '가을에 단풍이 예뻐요.', 'Di musim gugur daunnya indah.', 'Autumn leaves are beautiful.'),
      word('겨울', 'musim dingin', 'winter', '❄️', '겨울에 눈이 와요.', 'Di musim dingin turun salju.', 'It snows in winter.'),
      pic('가을', [['🍁', 'musim gugur', 'autumn'], ['🌸', 'musim semi', 'spring'], ['☀️', 'musim panas', 'summer'], ['❄️', 'musim dingin', 'winter']]),
      word('날씨', 'cuaca', 'weather', '🌤️', '오늘 날씨가 좋아요.', 'Cuaca hari ini bagus.', 'The weather is nice today.'),
      word('월', 'bulan (nama bulan)', 'month (name)', '📆', '삼월', 'Maret', 'March'),
      info('Nama bulan = angka + 월', 'Month names = number + 월', '1월 일월, 2월 이월, 3월 삼월 … 12월 십이월. Hati-hati: 6월 = 유월, 10월 = 시월. Musim semi 3–5월, panas 6–8월, gugur 9–11월, dingin 12–2월.', '1월 일월, 2월 이월, 3월 삼월 … 12월 십이월. Watch out: 6월 = 유월, 10월 = 시월. Spring 3–5월, summer 6–8월, autumn 9–11월, winter 12–2월.', '📆'),
      sent('Juni = ( )', 'June = ( )', ['유월', '육월', '여섯월'], 0),
      sent('Oktober = ( )', 'October = ( )', ['시월', '십월', '열월'], 0),
      ch(L('Januari ada di musim…', 'January is in…'), [{ t: '겨울', art: '❄️' }, { t: '봄', art: '🌸' }, { t: '여름', art: '☀️' }], 0, { grid: true }),
      order('Di musim dingin turun salju.', 'It snows in winter.', ['겨울에', '눈이', '와요.']),
      hearSent('봄에 꽃이 많아요.', [['Di musim semi banyak bunga.', 'There are lots of flowers in spring.'], ['Di musim gugur daunnya indah.', 'Autumn leaves are beautiful.'], ['Musim panas itu panas.', 'Summer is hot.']], 0),
      match([['봄', 'musim semi', 'spring'], ['여름', 'musim panas', 'summer'], ['가을', 'musim gugur', 'autumn'], ['겨울', 'musim dingin', 'winter']]),
      radio('Musim favorit', 'Favourite season', [
        ['rabbit', '수리 씨는 어느 계절을 좋아해요?', 'Suri suka musim apa?', 'Suri, which season do you like?'],
        ['otter', '저는 가을을 좋아해요. 단풍이 예뻐요.', 'Saya suka musim gugur. Daunnya indah.', 'I like autumn. The leaves are pretty.'],
        ['rabbit', '저는 겨울이 좋아요. 눈이 와요!', 'Saya suka musim dingin. Ada salju!', 'I like winter. It snows!'],
        ['otter', '저는 겨울은 너무 추워요.', 'Bagi saya musim dingin terlalu dingin.', 'Winter is too cold for me.'],
      ], [
        rq('Suri suka musim apa?', 'Which season does Suri like?', [{ t: '가을', art: '🍁' }, { t: '겨울', art: '❄️' }, { t: '봄', art: '🌸' }], 0),
        rq('Kenapa Tori suka musim dingin?', 'Why does Tori like winter?', [L('ada salju', 'it snows'), L('ada bunga', 'there are flowers'), L('tidak dingin', 'it’s not cold')], 0),
      ]),
    ],
  },
  {
    n: 39, title: L('Panas, dingin, sejuk', 'Hot, cold, cool'), ko: '가을은 시원해요', chars: ['otter', 'rabbit'], scene: '🌡️', cover: 'chat',
    goal: L('Ceritakan cuaca tiap musim dengan kata sifat.', 'Describe the weather in each season with adjectives.'),
    intro: L('Bagaimana rasanya tiap musim? Ayo pakai kata sifat cuaca!', 'What does each season feel like? Let’s use weather adjectives!'),
    steps: [
      word('따뜻하다', 'hangat', 'warm', '🌷', '봄은 따뜻해요.', 'Musim semi hangat.', 'Spring is warm.'),
      word('덥다', 'panas (cuaca)', 'hot (weather)', '🥵', '여름은 더워요.', 'Musim panas itu panas.', 'Summer is hot.'),
      word('시원하다', 'sejuk', 'cool, refreshing', '🍃', '가을은 시원해요.', 'Musim gugur sejuk.', 'Autumn is cool.'),
      word('춥다', 'dingin (cuaca)', 'cold (weather)', '🥶', '겨울은 추워요.', 'Musim dingin itu dingin.', 'Winter is cold.'),
      ch(L('Lawan kata 덥다?', 'Opposite of 덥다?'), ['춥다', '따뜻하다', '시원하다'], 0, { grid: true }),
      info('덥다 → 더워요, 춥다 → 추워요', '덥다 → 더워요, 춥다 → 추워요', 'Ingat aturan ㅂ dari 맵다 → 매워요? Sama: 덥다 → 더워요, 춥다 → 추워요, 아름답다 → 아름다워요.', 'Remember the ㅂ rule from 맵다 → 매워요? Same here: 덥다 → 더워요, 춥다 → 추워요, 아름답다 → 아름다워요.', '📐'),
      sent('춥다 → ( )', '춥다 → ( )', ['추워요', '춥어요', '추와요'], 0),
      sent('덥다 → ( )', '덥다 → ( )', ['더워요', '덥어요', '더와요'], 0),
      word('단풍', 'daun musim gugur', 'autumn leaves', '🍂', '단풍이 빨개요.', 'Daun musim gugur merah.', 'The autumn leaves are red.'),
      word('아름답다', 'indah', 'beautiful', '🌄', '산이 아름다워요.', 'Gunungnya indah.', 'The mountain is beautiful.'),
      word('하늘', 'langit', 'sky', '🌌', '가을 하늘이 높아요.', 'Langit musim gugur tinggi.', 'The autumn sky is high.'),
      sent('"한국의 가을은 날씨가 ( ) 단풍이 아름다워요."', '"한국의 가을은 날씨가 ( ) 단풍이 아름다워요."', ['시원하고', '시원해서요', '시원하세요'], 0, '-고 = dan (menyambung dua sifat).', '-고 = and (joins two descriptions).'),
      order('Musim gugur Korea sejuk dan daunnya indah.', 'Korean autumn is cool and the leaves are beautiful.', ['한국의', '가을은', '시원하고', '단풍이', '아름다워요.']),
      hearSent('겨울은 춥지만 눈이 예뻐요.', [['Musim dingin dingin, tapi saljunya indah.', 'Winter is cold, but the snow is pretty.'], ['Musim panas panas, tapi menyenangkan.', 'Summer is hot, but fun.'], ['Musim semi hangat dan banyak bunga.', 'Spring is warm with lots of flowers.']], 0),
      match([['따뜻하다', 'hangat', 'warm'], ['시원하다', 'sejuk', 'cool'], ['춥다', 'dingin', 'cold'], ['단풍', 'daun gugur', 'autumn leaves']]),
      radio('Cuaca di Korea vs Indonesia', 'Weather in Korea vs Indonesia', [
        ['rabbit', '인도네시아는 겨울이 있어요?', 'Di Indonesia ada musim dingin?', 'Does Indonesia have winter?'],
        ['otter', '아니요, 없어요. 일 년 내내 더워요.', 'Tidak ada. Sepanjang tahun panas.', 'No. It’s hot all year round.'],
        ['rabbit', '그럼 한국 겨울은 정말 춥겠어요.', 'Berarti musim dingin Korea pasti dingin sekali buatmu.', 'Then Korean winters must feel really cold.'],
        ['otter', '네, 그래서 저는 봄하고 가을이 좋아요. 따뜻하고 시원해요.', 'Iya, makanya saya suka musim semi dan gugur. Hangat dan sejuk.', 'Yes, so I like spring and autumn. They’re warm and cool.'],
      ], [
        rq('Bagaimana cuaca Indonesia?', 'What is Indonesia’s weather like?', [L('panas sepanjang tahun', 'hot all year'), L('ada empat musim', 'four seasons'), L('dingin', 'cold')], 0),
        rq('Musim apa yang Suri suka?', 'Which seasons does Suri like?', [L('semi dan gugur', 'spring and autumn'), L('hanya musim dingin', 'only winter'), L('musim panas', 'summer')], 0),
      ]),
    ],
  },
  {
    n: 40, title: L('Rencana akhir pekan: -(으)ㄹ 거예요', 'Weekend plans: -(으)ㄹ 거예요'), ko: '주말에 등산할 거예요', chars: ['otter', 'magpie'], scene: '⛰️', cover: 'plan',
    goal: L('Ceritakan rencana dan tanya rencana teman.', 'Talk about your plans and ask about a friend’s.'),
    intro: L('Akhir pekan ini mau ke mana? Ayo bicara tentang masa depan!', 'Where are you going this weekend? Let’s talk about the future!'),
    steps: [
      word('주말', 'akhir pekan', 'weekend', '🗓️', '주말에 뭐 해요?', 'Akhir pekan ngapain?', 'What do you do on weekends?'),
      word('이번', 'kali ini, … ini', 'this (coming)', '👉', '이번 주말', 'akhir pekan ini', 'this weekend'),
      word('등산하다', 'mendaki gunung', 'go hiking', '⛰️', '산에서 등산해요.', 'Saya mendaki gunung.', 'I go hiking in the mountains.'),
      word('친구', 'teman', 'friend', '🧑‍🤝‍🧑', '친구하고 놀아요.', 'Saya main dengan teman.', 'I hang out with friends.'),
      word('영화', 'film', 'movie', '🎬', '영화를 봐요.', 'Saya nonton film.', 'I watch a movie.'),
      word('만나다', 'bertemu', 'meet', '🤝', '친구를 만나요.', 'Saya bertemu teman.', 'I meet a friend.'),
      gram('V-(으)ㄹ 거예요', 'akan V (rencana)', 'will V, going to V', '이번 주말에 친구하고 등산할 거예요.', 'Akhir pekan ini saya akan mendaki dengan teman.', 'I’m going hiking with a friend this weekend.'),
      info('Cara membuat -(으)ㄹ 거예요', 'Forming -(으)ㄹ 거예요', 'Tanpa batchim → +ㄹ 거예요: 보다 → 볼 거예요, 하다 → 할 거예요. Dengan batchim → +을 거예요: 먹다 → 먹을 거예요. Tanya rencana: 뭐 할 거예요?', 'No final consonant → +ㄹ 거예요: 보다 → 볼 거예요, 하다 → 할 거예요. With a final consonant → +을 거예요: 먹다 → 먹을 거예요. Ask about plans: 뭐 할 거예요?', '📐'),
      sent('보다 → ( )', '보다 → ( )', ['볼 거예요', '보을 거예요', '봘 거예요'], 0),
      sent('먹다 → ( )', '먹다 → ( )', ['먹을 거예요', '먹ㄹ 거예요', '먹을 거요'], 0),
      sent('"내일 친구를 ( )."', '"내일 친구를 ( )."', ['만날 거예요', '만나 거예요', '만나을 거예요'], 0),
      order('Akhir pekan ini saya akan mendaki dengan teman.', 'I’m going hiking with a friend this weekend.', ['이번', '주말에', '친구하고', '등산할', '거예요.']),
      hearSent('주말에 영화를 볼 거예요.', [['Akhir pekan saya akan nonton film.', 'I’ll watch a movie this weekend.'], ['Akhir pekan saya akan mendaki.', 'I’ll go hiking this weekend.'], ['Akhir pekan saya kerja.', 'I work on the weekend.']], 0),
      match([['주말', 'akhir pekan', 'weekend'], ['등산하다', 'mendaki', 'hike'], ['영화', 'film', 'movie'], ['만나다', 'bertemu', 'meet']]),
      radio('Mau ke mana akhir pekan?', 'Weekend plans', [
        ['magpie', '수리 씨, 이번 주말에 뭐 할 거예요?', 'Suri, akhir pekan ini mau ngapain?', 'Suri, what are you doing this weekend?'],
        ['otter', '토요일에 친구하고 북한산에 등산할 거예요.', 'Sabtu saya mau mendaki Gunung Bukhansan dengan teman.', 'On Saturday I’m hiking Bukhansan with a friend.'],
        ['magpie', '일요일은요?', 'Kalau Minggu?', 'And Sunday?'],
        ['otter', '일요일에는 집에서 쉴 거예요.', 'Hari Minggu saya istirahat di rumah.', 'On Sunday I’ll rest at home.'],
      ], [
        rq('Hari Sabtu Suri mau apa?', 'What will Suri do on Saturday?', [L('mendaki gunung', 'go hiking'), L('nonton film', 'watch a movie'), L('istirahat', 'rest')], 0),
        rq('Hari Minggu Suri di mana?', 'Where will Suri be on Sunday?', [L('di rumah', 'at home'), L('di gunung', 'on a mountain'), L('di kantor', 'at work')], 0),
      ]),
    ],
  },
  {
    n: 41, title: L('Prakiraan cuaca', 'The weather forecast'), ko: '내일은 비가 올 거예요', chars: ['otter', 'magpie'], scene: '🌧️', cover: 'listen',
    goal: L('Pahami prakiraan cuaca di radio dan sesuaikan rencanamu.', 'Understand a radio weather forecast and adjust your plans.'),
    intro: L('Suri jadi penyiar cuaca hari ini! Dengarkan: besok hujan atau cerah?', 'Suri is today’s weather presenter! Listen: rain or sun tomorrow?'),
    steps: [
      word('내일', 'besok', 'tomorrow', '📅', '내일 만나요.', 'Sampai jumpa besok.', 'See you tomorrow.'),
      word('비', 'hujan', 'rain', '🌧️', '비가 와요.', 'Hujan turun.', 'It’s raining.'),
      word('눈', 'salju', 'snow', '🌨️', '눈이 와요.', 'Salju turun.', 'It’s snowing.'),
      word('바람', 'angin', 'wind', '🌬️', '바람이 많이 불어요.', 'Anginnya kencang.', 'It’s very windy.'),
      word('맑다', 'cerah', 'clear, sunny', '☀️', '하늘이 맑아요.', 'Langitnya cerah.', 'The sky is clear.'),
      word('흐리다', 'mendung', 'cloudy', '☁️', '오늘은 흐려요.', 'Hari ini mendung.', 'It’s cloudy today.'),
      word('우산', 'payung', 'umbrella', '☂️', '우산을 가져가세요.', 'Bawa payung.', 'Take an umbrella.'),
      info('Cuaca: N이/가 와요', 'Weather: N이/가 와요', 'Hujan dan salju "datang" dalam bahasa Korea: 비가 와요 = hujan, 눈이 와요 = salju turun. Angin "bertiup": 바람이 불어요.', 'In Korean rain and snow "come": 비가 와요 = it rains, 눈이 와요 = it snows. Wind "blows": 바람이 불어요.', '🌦️'),
      ch(L('☁️ = ?', '☁️ = ?'), ['흐려요', '맑아요', '눈이 와요'], 0, { grid: true }),
      sent('"내일은 비가 ( )."', '"내일은 비가 ( )."', ['올 거예요', '와 거예요', '오을 거예요'], 0, '오다 tanpa batchim → 올 거예요.', '오다 has no final consonant → 올 거예요.'),
      sent('"비가 ( ) 우산을 가져가세요."', '"비가 ( ) 우산을 가져가세요."', ['오니까', '와서', '오고'], 0, 'Sebelum -(으)세요 pakai -(으)니까, bukan -아서.', 'Before -(으)세요 use -(으)니까, not -아서.'),
      order('Besok akan hujan.', 'It will rain tomorrow.', ['내일은', '비가', '올', '거예요.']),
      hearSent('토요일은 맑지만 일요일은 흐릴 거예요.', [['Sabtu cerah, tapi Minggu akan mendung.', 'Saturday will be clear, but Sunday will be cloudy.'], ['Sabtu dan Minggu hujan.', 'Rain on Saturday and Sunday.'], ['Sabtu mendung, Minggu cerah.', 'Cloudy Saturday, clear Sunday.']], 0),
      match([['비', 'hujan', 'rain'], ['눈', 'salju', 'snow'], ['맑다', 'cerah', 'clear'], ['우산', 'payung', 'umbrella']]),
      radio('Radio: cuaca akhir pekan', 'Radio: the weekend weather', [
        ['otter', '주말 날씨입니다. 토요일은 맑고 따뜻하겠습니다.', 'Cuaca akhir pekan. Sabtu cerah dan hangat.', 'Here’s the weekend weather. Saturday will be clear and warm.'],
        ['otter', '일요일에는 오후부터 비가 오겠습니다. 우산을 꼭 챙기세요.', 'Hari Minggu hujan mulai sore. Jangan lupa bawa payung.', 'On Sunday it will rain from the afternoon. Don’t forget your umbrella.'],
        ['magpie', '그럼 등산은 토요일에 가요!', 'Kalau begitu, mendaki hari Sabtu saja!', 'Then let’s go hiking on Saturday!'],
      ], [
        rq('Bagaimana cuaca hari Sabtu?', 'What’s Saturday’s weather?', [L('cerah dan hangat', 'clear and warm'), L('hujan', 'rainy'), L('salju', 'snowy')], 0),
        rq('Kapan mulai hujan?', 'When will it start raining?', [L('Minggu sore', 'Sunday afternoon'), L('Sabtu pagi', 'Saturday morning'), L('Minggu pagi', 'Sunday morning')], 0),
        rq('Kapan Kami mau mendaki?', 'When does Kami want to hike?', [L('hari Sabtu', 'Saturday'), L('hari Minggu', 'Sunday'), L('minggu depan', 'next week')], 0),
      ]),
    ],
  },
  ...shared,
];

export default days;
