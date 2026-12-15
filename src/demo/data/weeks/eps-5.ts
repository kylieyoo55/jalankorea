// Jalur EPS-TOPIK · Minggu 5 (Hari 31–37): tanda larangan & aturan keselamatan.
// Hari 34–37 (bank, kantor pos + ujian bab) dipakai bersama: lihat shared-5.ts.
import { L, type Day } from '../types';
import { ch, gram, hearSent, info, match, order, pic, radio, rq, sent, word } from '../make';
import shared from './shared-5';

const days: Day[] = [
  {
    n: 31, title: L('Tanda larangan: -(으)면 안 돼요', 'No-go signs: -(으)면 안 돼요'), ko: '담배를 피우면 안 돼요', chars: ['bear', 'tiger'], scene: '🚭', cover: 'guide',
    goal: L('Baca tanda larangan di pabrik dan katakan "tidak boleh…".', 'Read factory prohibition signs and say "you must not…".'),
    intro: L('Tanda larangan sering keluar di ujian EPS-TOPIK. Ayo baca satu per satu!', 'Prohibition signs show up a lot in the EPS-TOPIK. Let’s read them one by one!'),
    steps: [
      word('금연', 'dilarang merokok', 'no smoking', '🚭', '여기는 금연이에요.', 'Di sini dilarang merokok.', 'No smoking here.'),
      word('출입금지', 'dilarang masuk', 'no entry', '⛔', '출입금지 구역이에요.', 'Ini area dilarang masuk.', 'This is a no-entry area.'),
      word('화기엄금', 'dilarang ada api', 'no open flames', '🔥', '화기엄금! 불을 쓰면 안 돼요.', 'Dilarang api! Tidak boleh pakai api.', 'No flames! You must not use fire.'),
      pic('출입금지', [['⛔', 'dilarang masuk', 'no entry'], ['🚭', 'dilarang merokok', 'no smoking'], ['🔥', 'dilarang api', 'no flames'], ['🧯', 'pemadam api', 'fire extinguisher']]),
      word('담배', 'rokok', 'cigarette', '🚬', '담배가 있어요?', 'Ada rokok?', 'Do you have a cigarette?'),
      word('피우다', 'merokok (mengisap)', 'smoke', '💨', '담배를 피워요.', 'Saya merokok.', 'I smoke.'),
      gram('V-(으)면 안 돼요', 'tidak boleh V', 'you must not V', '여기에서 담배를 피우면 안 돼요.', 'Di sini tidak boleh merokok.', 'You must not smoke here.'),
      info('Cara membuat -(으)면 안 돼요', 'Forming -(으)면 안 돼요', 'Pakai -(으)면 yang sudah kamu pelajari + 안 돼요: 피우다 → 피우면 안 돼요, 들어가다 → 들어가면 안 돼요, 먹다 → 먹으면 안 돼요.', 'Take the -(으)면 you already know + 안 돼요: 피우다 → 피우면 안 돼요, 들어가다 → 들어가면 안 돼요, 먹다 → 먹으면 안 돼요.', '📐'),
      word('관계자', 'petugas berwenang', 'authorised staff', '🪪', '관계자 외 출입금지', 'Selain petugas dilarang masuk', 'Authorised staff only'),
      sent('Tanda ⛔ artinya: "여기에 들어가면 ( )."', 'The ⛔ sign means: "여기에 들어가면 ( )."', ['안 돼요', '돼요', '좋아요'], 0),
      sent('들어가다 → 들어가( ) 안 돼요', '들어가다 → 들어가( ) 안 돼요', ['면', '으면', '세요'], 0),
      ch(L('Tanda 🚭 artinya…', 'The 🚭 sign means…'), [L('Tidak boleh merokok.', 'You must not smoke.'), L('Tidak boleh masuk.', 'You must not enter.'), L('Tidak boleh pakai api.', 'You must not use fire.')], 0, { skill: 'sentence' }),
      order('Di sini tidak boleh merokok.', 'You must not smoke here.', ['여기에서', '담배를', '피우면', '안', '돼요.']),
      hearSent('관계자 외에는 들어가면 안 됩니다.', [['Selain petugas, tidak boleh masuk.', 'Only authorised staff may enter.'], ['Semua orang boleh masuk.', 'Everyone may enter.'], ['Di sini boleh merokok.', 'You may smoke here.']], 0),
      match([['금연', 'dilarang merokok', 'no smoking'], ['출입금지', 'dilarang masuk', 'no entry'], ['화기엄금', 'dilarang api', 'no flames'], ['피우다', 'merokok', 'smoke']]),
      radio('Area dilarang api', 'The no-flames zone', [
        ['boss', '여기는 화기엄금 구역이에요. 담배를 피우면 안 돼요.', 'Ini area dilarang api. Tidak boleh merokok.', 'This is a no-flames zone. You must not smoke.'],
        ['tiger', '휴게실에서는 괜찮아요?', 'Kalau di ruang istirahat boleh?', 'Is it OK in the break room?'],
        ['boss', '아니요, 공장 안은 모두 금연이에요.', 'Tidak, seluruh pabrik dilarang merokok.', 'No, the whole factory is no smoking.'],
        ['boss', '흡연실은 공장 밖에 있어요.', 'Ruang merokok ada di luar pabrik.', 'The smoking room is outside the factory.'],
      ], [
        rq('Di mana ruang merokok?', 'Where is the smoking room?', [L('di luar pabrik', 'outside the factory'), L('di ruang istirahat', 'in the break room'), L('di gudang', 'in the warehouse')], 0),
        rq('Bolehkah merokok di ruang istirahat?', 'Can you smoke in the break room?', [L('tidak boleh', 'no'), L('boleh', 'yes'), L('boleh sesudah kerja', 'yes, after work')], 0),
      ]),
    ],
  },
  {
    n: 32, title: L('Bahaya! -(으)니까 hati-hati', 'Danger! -(으)니까 be careful'), ko: '바닥이 미끄러우니까 조심하세요', chars: ['bear', 'tiger'], scene: '⚠️', cover: 'guide',
    goal: L('Beri alasan + peringatan: "karena licin, hati-hati".', 'Give a reason + warning: "it’s slippery, so be careful".'),
    intro: L('Kecelakaan kerja bisa dicegah kalau kamu paham kata peringatan.', 'Accidents can be prevented if you understand warning words.'),
    steps: [
      word('위험하다', 'berbahaya', 'dangerous', '⚠️', '여기는 위험해요.', 'Di sini berbahaya.', 'It’s dangerous here.'),
      word('조심하다', 'hati-hati', 'be careful', '🦺', '조심하세요!', 'Hati-hati!', 'Be careful!'),
      word('바닥', 'lantai', 'floor', '🟫', '바닥이 젖었어요.', 'Lantainya basah.', 'The floor is wet.'),
      word('미끄럽다', 'licin', 'slippery', '💧', '바닥이 미끄러워요.', 'Lantainya licin.', 'The floor is slippery.'),
      word('감전', 'tersengat listrik', 'electric shock', '⚡', '감전 주의', 'awas tersengat listrik', 'danger: electric shock'),
      word('추락', 'jatuh (dari ketinggian)', 'fall (from height)', '🪂', '추락 주의', 'awas jatuh', 'danger: falling'),
      word('주의', 'perhatian, awas', 'caution', '🚧', '미끄럼 주의', 'awas licin', 'caution: slippery'),
      gram('A/V-(으)니까', 'karena …, (maka)', 'since …, (so)', '바닥이 미끄러우니까 조심하세요.', 'Karena lantainya licin, hati-hati.', 'The floor is slippery, so be careful.'),
      info('Kapan pakai -(으)니까?', 'When to use -(으)니까', '-(으)니까 dipakai untuk alasan + instruksi (-(으)세요) atau larangan. 위험하다 → 위험하니까. Kata ㅂ berubah: 미끄럽다 → 미끄러우니까.', '-(으)니까 gives a reason before an instruction (-(으)세요) or a warning. 위험하다 → 위험하니까. ㅂ words change: 미끄럽다 → 미끄러우니까.', '📐'),
      sent('위험하다 → ( )', '위험하다 → ( )', ['위험하니까', '위험으니까', '위험해니까'], 0),
      sent('"기계가 ( ) 만지면 안 돼요."', '"기계가 ( ) 만지면 안 돼요."', ['뜨거우니까', '뜨겁니까', '뜨거워세요'], 0, '뜨겁다 (panas) juga kata ㅂ → 뜨거우니까.', '뜨겁다 (hot) is also a ㅂ word → 뜨거우니까.'),
      ch(L('Tanda "미끄럼 주의" artinya…', '"미끄럼 주의" means…'), [L('Awas licin', 'Caution: slippery'), L('Awas jatuh', 'Caution: falling'), L('Awas listrik', 'Caution: electricity')], 0, { skill: 'sentence' }),
      order('Karena lantainya licin, hati-hati.', 'The floor is slippery, so be careful.', ['바닥이', '미끄러우니까', '조심하세요.']),
      hearSent('위험하니까 들어가지 마세요.', [['Berbahaya, jadi jangan masuk.', 'It’s dangerous, so don’t go in.'], ['Licin, jadi hati-hati.', 'It’s slippery, so be careful.'], ['Silakan masuk.', 'Please come in.']], 0),
      match([['위험하다', 'berbahaya', 'dangerous'], ['미끄럽다', 'licin', 'slippery'], ['감전', 'tersengat listrik', 'electric shock'], ['추락', 'jatuh', 'fall']]),
      radio('Lantai basah', 'Wet floor', [
        ['bear', '범이 씨, 거기 바닥이 미끄러우니까 조심하세요.', 'Beomi, lantai di situ licin, hati-hati.', 'Beomi, the floor there is slippery, be careful.'],
        ['tiger', '네. 왜 미끄러워요?', 'Baik. Kenapa licin?', 'OK. Why is it slippery?'],
        ['bear', '아까 기름이 떨어졌어요.', 'Tadi ada minyak tumpah.', 'Some oil spilled earlier.'],
        ['bear', '그리고 저 사다리는 위험하니까 쓰지 마세요.', 'Dan tangga itu berbahaya, jangan dipakai.', 'And that ladder is dangerous, so don’t use it.'],
      ], [
        rq('Kenapa lantainya licin?', 'Why is the floor slippery?', [L('ada minyak tumpah', 'oil spilled'), L('ada air hujan', 'rainwater'), L('baru dipel', 'just mopped')], 0),
        rq('Apa yang tidak boleh dipakai?', 'What must not be used?', [{ t: '사다리', art: '🪜' }, { t: '망치', art: '🔨' }, { t: '기계', art: '⚙️' }], 0),
      ]),
    ],
  },
  {
    n: 33, title: L('Pengumuman keselamatan', 'Safety announcements'), ko: '안전 안내 방송', chars: ['bear', 'tiger'], scene: '📢', cover: 'listen',
    goal: L('Pahami pengumuman resmi (-ㅂ니다) tentang area berbahaya dan alat darurat.', 'Understand formal announcements (-ㅂ니다) about danger zones and emergency gear.'),
    intro: L('Pengumuman di pabrik memakai bahasa resmi -ㅂ니다. Ayo latih telingamu!', 'Factory announcements use formal -ㅂ니다 speech. Let’s train your ears!'),
    steps: [
      info('Bahasa resmi: -ㅂ니다 / -습니다', 'Formal speech: -ㅂ니다 / -습니다', 'Pengumuman dan ujian memakai bentuk resmi. 돼요 → 됩니다, 있어요 → 있습니다, 하세요 → 하십시오. Artinya sama, hanya lebih formal.', 'Announcements and exams use the formal style. 돼요 → 됩니다, 있어요 → 있습니다, 하세요 → 하십시오. Same meaning, just more formal.', '🎙️'),
      gram('-ㅂ니다/습니다', 'bentuk resmi (pengumuman, berita)', 'formal ending (announcements, news)', '여기는 위험 구역입니다.', 'Ini area berbahaya.', 'This is a danger zone.'),
      sent('있어요 → ( )', '있어요 → ( )', ['있습니다', '있입니다', '있ㅂ니다'], 0),
      sent('돼요 → ( )', '돼요 → ( )', ['됩니다', '되습니다', '돼습니다'], 0),
      word('구역', 'area, zona', 'zone, area', '🗺️', '위험 구역', 'area berbahaya', 'danger zone'),
      word('고압', 'tegangan tinggi', 'high voltage', '⚡', '고압 전기 위험', 'bahaya listrik tegangan tinggi', 'danger: high voltage'),
      word('비상구', 'pintu darurat', 'emergency exit', '🚪', '비상구는 왼쪽에 있습니다.', 'Pintu darurat ada di kiri.', 'The emergency exit is on the left.'),
      word('소화기', 'alat pemadam api', 'fire extinguisher', '🧯', '소화기가 어디에 있어요?', 'Di mana pemadam apinya?', 'Where is the fire extinguisher?'),
      word('불', 'api', 'fire', '🔥', '불이 났어요!', 'Ada kebakaran!', 'There’s a fire!'),
      word('왼쪽', 'kiri', 'left', '⬅️', '왼쪽으로 가세요.', 'Pergilah ke kiri.', 'Go to the left.'),
      word('오른쪽', 'kanan', 'right', '➡️', '오른쪽에 있어요.', 'Ada di kanan.', 'It’s on the right.'),
      pic('소화기', [['🧯', 'pemadam api', 'fire extinguisher'], ['🚪', 'pintu darurat', 'emergency exit'], ['⚡', 'tegangan tinggi', 'high voltage'], ['🪜', 'tangga', 'ladder']]),
      order('Pintu darurat ada di kanan.', 'The emergency exit is on the right.', ['비상구는', '오른쪽에', '있습니다.']),
      hearSent('불이 나면 비상구로 나가십시오.', [['Kalau ada kebakaran, keluar lewat pintu darurat.', 'If there’s a fire, leave by the emergency exit.'], ['Kalau ada kebakaran, naik lift.', 'If there’s a fire, take the lift.'], ['Pemadam api ada di kiri.', 'The extinguisher is on the left.']], 0),
      match([['비상구', 'pintu darurat', 'emergency exit'], ['소화기', 'pemadam api', 'extinguisher'], ['왼쪽', 'kiri', 'left'], ['오른쪽', 'kanan', 'right']]),
      radio('Siaran keselamatan pabrik', 'Factory safety broadcast', [
        ['boss', '안내 말씀 드리겠습니다. B동 뒤는 고압 전기 구역입니다.', 'Pengumuman. Belakang gedung B adalah area listrik tegangan tinggi.', 'Attention please. The area behind Building B is a high-voltage zone.'],
        ['boss', '관계자 외에는 들어가면 안 됩니다.', 'Selain petugas, dilarang masuk.', 'Only authorised staff may enter.'],
        ['boss', '소화기는 각 층 비상구 옆에 있습니다.', 'Pemadam api ada di samping pintu darurat tiap lantai.', 'Fire extinguishers are next to the emergency exit on every floor.'],
        ['boss', '불이 나면 비상구로 나가십시오.', 'Kalau ada kebakaran, keluar lewat pintu darurat.', 'If there is a fire, leave by the emergency exit.'],
      ], [
        rq('Area di belakang gedung B itu apa?', 'What is behind Building B?', [L('area tegangan tinggi', 'a high-voltage zone'), L('ruang merokok', 'the smoking room'), L('gudang', 'the warehouse')], 0),
        rq('Di mana pemadam api?', 'Where are the fire extinguishers?', [L('di samping pintu darurat', 'next to the emergency exits'), L('di kantor', 'in the office'), L('di gudang', 'in the warehouse')], 0),
      ]),
    ],
  },
  ...shared,
];

export default days;
