// 챕터 3 · EPS-TOPIK · "첫 출근! 여기가 어디예요?" — tempat di lokasi kerja & letak barang (struktur 6 node).
import { L } from '../types';
import { rq } from '../make';
import type { ChapterSpec } from '../chapter';

const spec: ChapterSpec = {
  chars: ['bear', 'tiger'],
  scene: '🏭',
  words1: [
    ['공장', 'pabrik', 'factory', '🏭'],
    ['사무실', 'kantor', 'office', '🏢'],
    ['기숙사', 'asrama', 'dormitory', '🛏️'],
    ['식당', 'kantin', 'cafeteria', '🍱'],
    ['창고', 'gudang', 'warehouse', '🏚️'],
    ['휴게실', 'ruang istirahat', 'break room', '☕'],
  ],
  words2: [
    ['장갑', 'sarung tangan', 'gloves', '🧤'],
    ['공구', 'alat kerja', 'tools', '🧰'],
    ['상자', 'kotak', 'box', '📦'],
    ['위', 'atas', 'on, above', '⬆️'],
    ['아래', 'bawah', 'under, below', '⬇️'],
    ['옆', 'samping', 'next to', '↔️'],
  ],
  sent1: [
    ['여기는 공장이에요.', 'Ini pabrik.', 'This is the factory.'],
    ['저기는 사무실이에요.', 'Di sana kantor.', 'Over there is the office.'],
    ['여기는 기숙사예요.', 'Ini asrama.', 'This is the dormitory.'],
    ['식당은 저기예요.', 'Kantinnya di sana.', 'The cafeteria is over there.'],
    ['창고는 여기에 있어요.', 'Gudang ada di sini.', 'The warehouse is here.'],
    ['휴게실은 어디에 있어요?', 'Di mana ruang istirahat?', 'Where is the break room?'],
    ['기숙사는 저기에 있어요.', 'Asrama ada di sana.', 'The dorm is over there.'],
    ['저기는 휴게실이에요.', 'Di sana ruang istirahat.', 'Over there is the break room.'],
  ],
  sent2: [
    ['장갑이 있어요.', 'Ada sarung tangan.', 'There are gloves.'],
    ['공구가 없어요.', 'Tidak ada alat.', 'There are no tools.'],
    ['상자가 창고에 있어요.', 'Kotaknya ada di gudang.', 'The box is in the warehouse.'],
    ['장갑은 상자 위에 있어요.', 'Sarung tangan ada di atas kotak.', 'The gloves are on the box.'],
    ['공구는 상자 아래에 있어요.', 'Alat ada di bawah kotak.', 'The tools are under the box.'],
    ['식당은 기숙사 옆에 있어요.', 'Kantin ada di samping asrama.', 'The cafeteria is next to the dorm.'],
    ['휴게실은 사무실 옆에 있어요.', 'Ruang istirahat ada di samping kantor.', 'The break room is next to the office.'],
    ['공구가 어디에 있어요?', 'Di mana alatnya?', 'Where are the tools?'],
  ],
  scene1: {
    title: L('Keliling pabrik', 'Factory tour'), bg: '/art/bg/bg-factory.webp',
    lines: [
      ['여기는 공장이에요.', 'Ini pabrik.', 'This is the factory.'],
      ['사무실은 저기예요.', 'Kantornya di sana.', 'The office is over there.'],
      ['식당은 여기예요.', 'Kantinnya di sini.', 'The cafeteria is here.'],
      ['휴게실은 저기에 있어요.', 'Ruang istirahat ada di sana.', 'The break room is over there.'],
      ['창고는 어디에 있어요?', 'Di mana gudang?', 'Where is the warehouse?'],
    ],
  },
  scene2: {
    title: L('Di gudang alat', 'In the tool storage'), bg: '/art/bg/bg-construction-site.webp',
    lines: [
      ['장갑은 상자 위에 있어요.', 'Sarung tangan ada di atas kotak.', 'The gloves are on the box.'],
      ['공구는 상자 아래에 있어요.', 'Alat ada di bawah kotak.', 'The tools are under the box.'],
      ['상자는 창고 옆에 있어요.', 'Kotaknya ada di samping gudang.', 'The box is next to the warehouse.'],
      ['장갑이 없어요.', 'Tidak ada sarung tangan.', 'There are no gloves.'],
      ['공구가 어디에 있어요?', 'Di mana alatnya?', 'Where are the tools?'],
    ],
  },
  dialog: {
    title: L('Hari pertama Beomi di pabrik', 'Beomi’s first day at the factory'), bg: '/art/bg/bg-factory.webp',
    lines: [
      ['tiger', '안녕하세요. 저는 범이예요.', 'Halo. Saya Beomi.', 'Hello. I’m Beomi.'],
      ['bear', '반가워요. 여기는 공장이에요.', 'Senang bertemu. Ini pabrik.', 'Nice to meet you. This is the factory.'],
      ['tiger', '기숙사는 어디에 있어요?', 'Asramanya di mana?', 'Where is the dorm?'],
      ['bear', '기숙사는 식당 옆에 있어요.', 'Asrama ada di samping kantin.', 'The dorm is next to the cafeteria.'],
      ['tiger', '장갑은요?', 'Kalau sarung tangan?', 'And the gloves?'],
      ['bear', '장갑은 창고에 있어요. 상자 위에 있어요.', 'Sarung tangan ada di gudang. Di atas kotak.', 'The gloves are in the warehouse. On the box.'],
      ['tiger', '감사합니다!', 'Terima kasih!', 'Thank you!'],
    ],
    qs: [
      rq('Siapa nama pekerja baru?', 'What is the new worker’s name?', [L('Beomi', 'Beomi'), L('Gomdol', 'Gomdol'), L('Suri', 'Suri')], 0),
      rq('Di mana asrama?', 'Where is the dorm?', [L('di samping kantin', 'next to the cafeteria'), L('di samping kantor', 'next to the office'), L('di dalam gudang', 'inside the warehouse')], 0),
      rq('Di mana sarung tangan?', 'Where are the gloves?', [L('di gudang, di atas kotak', 'in the warehouse, on the box'), L('di kantin', 'in the cafeteria'), L('di bawah kotak', 'under the box')], 0),
      rq('Apa yang ditanyakan Beomi pertama kali?', 'What does Beomi ask about first?', [{ t: '기숙사', art: '🛏️' }, { t: '장갑', art: '🧤' }, { t: '식당', art: '🍱' }], 0),
      rq('Mereka ada di mana?', 'Where are they?', [{ t: '공장', art: '🏭' }, { t: '은행', art: '🏦' }, { t: '카페', art: '☕' }], 0),
    ],
  },
  sent4: [
    ['창고는 공장 뒤에 있어요.', 'Gudang ada di belakang pabrik.', 'The warehouse is behind the factory.'],
    ['사무실에 공구가 없어요.', 'Tidak ada alat di kantor.', 'There are no tools in the office.'],
    ['휴게실은 식당 옆이에요.', 'Ruang istirahat di samping kantin.', 'The break room is next to the cafeteria.'],
    ['상자 아래에 장갑이 있어요.', 'Ada sarung tangan di bawah kotak.', 'There are gloves under the box.'],
    ['기숙사 식당은 저기예요.', 'Kantin asrama di sana.', 'The dorm cafeteria is over there.'],
  ],
};

export default spec;
