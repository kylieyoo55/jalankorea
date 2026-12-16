// 챕터 3 · Sehari-hari · "카페에서 만나요!" — memesan di kafe: N 주세요, harga, rasa (struktur 6 node).
import { L } from '../types';
import { rq } from '../make';
import type { ChapterSpec } from '../chapter';

const spec: ChapterSpec = {
  chars: ['rabbit', 'magpie'],
  scene: '☕',
  words1: [
    ['커피', 'kopi', 'coffee', '☕'],
    ['물', 'air', 'water', '💧'],
    ['주스', 'jus', 'juice', '🧃'],
    ['케이크', 'kue', 'cake', '🍰'],
    ['빵', 'roti', 'bread', '🍞'],
    ['주세요', 'tolong beri (saya)…', 'please give me…', '🙏'],
  ],
  words2: [
    ['차', 'teh', 'tea', '🍵'],
    ['얼마예요', 'berapa harganya', 'how much is it', '💰'],
    ['맛있어요', 'enak', 'delicious', '😋'],
    ['뜨거운', 'panas', 'hot', '🔥'],
    ['차가운', 'dingin', 'cold', '🧊'],
    ['하나', 'satu', 'one', '1️⃣'],
  ],
  sent1: [
    ['커피 주세요.', 'Tolong kopi.', 'Coffee, please.'],
    ['물 주세요.', 'Tolong air.', 'Water, please.'],
    ['주스 주세요.', 'Tolong jus.', 'Juice, please.'],
    ['케이크 주세요.', 'Tolong kue.', 'Cake, please.'],
    ['빵하고 커피 주세요.', 'Tolong roti dan kopi.', 'Bread and coffee, please.'],
    ['커피하고 케이크 주세요.', 'Tolong kopi dan kue.', 'Coffee and cake, please.'],
    ['물하고 주스 주세요.', 'Tolong air dan jus.', 'Water and juice, please.'],
    ['빵 주세요.', 'Tolong roti.', 'Bread, please.'],
  ],
  sent2: [
    ['차가운 커피 주세요.', 'Tolong kopi dingin.', 'An iced coffee, please.'],
    ['뜨거운 차 주세요.', 'Tolong teh panas.', 'A hot tea, please.'],
    ['케이크가 맛있어요.', 'Kuenya enak.', 'The cake is delicious.'],
    ['이 빵 얼마예요?', 'Roti ini berapa?', 'How much is this bread?'],
    ['커피 하나 주세요.', 'Tolong satu kopi.', 'One coffee, please.'],
    ['차가운 물 주세요.', 'Tolong air dingin.', 'Cold water, please.'],
    ['이 커피 맛있어요.', 'Kopi ini enak.', 'This coffee is tasty.'],
    ['주스 하나 얼마예요?', 'Satu jus berapa?', 'How much is one juice?'],
  ],
  scene1: {
    title: L('Di kafe', 'At the café'), bg: '/art/bg/bg-cafe.webp',
    lines: [
      ['어서 오세요!', 'Selamat datang!', 'Welcome!'],
      ['커피 주세요.', 'Tolong kopi.', 'Coffee, please.'],
      ['케이크 주세요.', 'Tolong kue.', 'Cake, please.'],
      ['빵하고 주스 주세요.', 'Tolong roti dan jus.', 'Bread and juice, please.'],
      ['물 주세요.', 'Tolong air.', 'Water, please.'],
    ],
  },
  scene2: {
    title: L('Di toko roti', 'At the bakery counter'), bg: '/art/bg/bg-convenience-store.webp',
    lines: [
      ['이 빵 얼마예요?', 'Roti ini berapa?', 'How much is this bread?'],
      ['차가운 주스 하나 주세요.', 'Tolong satu jus dingin.', 'One cold juice, please.'],
      ['뜨거운 커피 주세요.', 'Tolong kopi panas.', 'A hot coffee, please.'],
      ['이 케이크 맛있어요.', 'Kue ini enak.', 'This cake is tasty.'],
      ['물 하나 주세요.', 'Tolong satu air.', 'One water, please.'],
    ],
  },
  dialog: {
    title: L('Memesan di kafe', 'Ordering at a café'), bg: '/art/bg/bg-cafe.webp',
    lines: [
      ['magpie', '어서 오세요!', 'Selamat datang!', 'Welcome!'],
      ['rabbit', '차가운 커피 하나 주세요.', 'Tolong satu kopi dingin.', 'One iced coffee, please.'],
      ['magpie', '케이크도 있어요. 맛있어요!', 'Ada kue juga. Enak!', 'We have cake too. It’s delicious!'],
      ['rabbit', '케이크 얼마예요?', 'Kuenya berapa?', 'How much is the cake?'],
      ['magpie', '오천 원이에요.', 'Lima ribu won.', 'It’s 5,000 won.'],
      ['rabbit', '그럼 케이크도 주세요.', 'Kalau begitu, kuenya juga.', 'Then the cake too, please.'],
    ],
    qs: [
      rq('Tori pesan minuman apa?', 'What drink does Tori order?', [L('kopi dingin', 'iced coffee'), L('teh panas', 'hot tea'), L('jus', 'juice')], 0),
      rq('Berapa harga kuenya?', 'How much is the cake?', [L('5.000 won', '5,000 won'), L('1.000 won', '1,000 won'), L('10.000 won', '10,000 won')], 0),
      rq('Apa lagi yang dipesan Tori?', 'What else does Tori order?', [{ t: '케이크', art: '🍰' }, { t: '빵', art: '🍞' }, { t: '물', art: '💧' }], 0),
      rq('Di mana mereka?', 'Where are they?', [{ t: '카페', art: '☕' }, { t: '공장', art: '🏭' }, { t: '병원', art: '🏥' }], 0),
    ],
  },
  sent4: [
    ['따뜻한 차 한 잔 주세요.', 'Tolong secangkir teh hangat.', 'A cup of warm tea, please.'],
    ['여기서 먹어요.', 'Saya makan di sini.', 'I’ll eat here.'],
    ['이 주스 맛있어요?', 'Jus ini enak?', 'Is this juice good?'],
    ['커피가 너무 뜨거워요.', 'Kopinya terlalu panas.', 'The coffee is too hot.'],
    ['영수증 주세요.', 'Tolong struknya.', 'The receipt, please.'],
  ],
};

export default spec;
