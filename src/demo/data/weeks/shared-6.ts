// Minggu 6 · Hari 42–45, dipakai bersama semua jalur: sopan santun kerja, minta maaf, undangan pindah rumah, ulasan & ujian bab.
import { L, type Day } from '../types';
import { ch, gram, hearSent, info, match, order, pic, radio, rq, sent, word } from '../make';

const days: Day[] = [
  {
    n: 42, title: L('Sopan santun: salam & laporan', 'Manners: greetings & reporting'), ko: '수고하셨습니다', chars: ['bear', 'tiger'], scene: '🙇', cover: 'chat',
    goal: L('Pakai salam kerja yang benar dan lapor dengan sopan.', 'Use the right workplace greetings and report politely.'),
    intro: L('Di Korea, salam itu penting sekali. Satu kalimat yang tepat membuat atasan senang!', 'In Korea greetings matter a lot. One right phrase makes your boss happy!'),
    steps: [
      word('인사하다', 'memberi salam', 'greet', '🙇', '선배에게 인사해요.', 'Saya memberi salam ke senior.', 'I greet my senior.'),
      word('선배', 'senior', 'senior colleague', '🧑‍💼', '선배님, 안녕하세요.', 'Halo, Senior.', 'Hello, senior.'),
      word('보고하다', 'melapor', 'report', '📋', '반장님께 보고해요.', 'Saya lapor ke ketua tim.', 'I report to the team leader.'),
      word('수고하셨습니다', 'terima kasih atas kerja kerasnya', 'thanks for your hard work', '👏', '오늘도 수고하셨습니다.', 'Terima kasih atas kerja keras hari ini.', 'Thanks for your hard work today.'),
      word('먼저 가 보겠습니다', 'saya pamit duluan', 'I’ll head off first', '👋', '반장님, 먼저 가 보겠습니다.', 'Ketua, saya pamit duluan.', 'Boss, I’ll head off first.'),
      word('안녕히 가세요', 'selamat jalan (untuk yang pergi)', 'goodbye (to someone leaving)', '🚶', '안녕히 가세요!', 'Selamat jalan!', 'Goodbye!'),
      word('안녕히 계세요', 'selamat tinggal (untuk yang tinggal)', 'goodbye (to someone staying)', '🏠', '안녕히 계세요!', 'Selamat tinggal!', 'Goodbye!'),
      info('Salam waktu pulang kerja', 'Greetings when leaving work', 'Kamu pulang duluan → bilang "먼저 가 보겠습니다". Yang masih kerja menjawab "수고하셨습니다". Orang yang pergi diberi "안녕히 가세요", yang tinggal "안녕히 계세요".', 'You leave first → say "먼저 가 보겠습니다". Those still working answer "수고하셨습니다". Say "안녕히 가세요" to someone leaving and "안녕히 계세요" to someone staying.', '🙇'),
      ch(L('Kamu pulang, atasan masih di kantor. Kamu bilang…', 'You’re leaving and your boss is staying. You say…'), ['안녕히 계세요', '안녕히 가세요', '어서 오세요'], 0),
      ch(L('Teman pulang duluan. Kamu bilang…', 'A coworker leaves first. You say…'), ['수고하셨습니다', '맛있게 드세요', '실례합니다'], 0),
      info('-께 = -에게 versi hormat', '-께 = honorific -에게', '반장님께 보고해요 = lapor kepada ketua tim. Untuk teman pakai -에게: 친구에게 말해요.', '반장님께 보고해요 = report to the team leader. For friends use -에게: 친구에게 말해요.', '🙇'),
      order('Saya lapor ke ketua tim.', 'I report to the team leader.', ['반장님께', '보고해요.']),
      hearSent('오늘도 수고하셨습니다.', [['Terima kasih atas kerja keras hari ini.', 'Thanks for your hard work today.'], ['Saya pamit duluan.', 'I’ll head off first.'], ['Selamat datang.', 'Welcome.']], 0),
      match([['인사하다', 'memberi salam', 'greet'], ['보고하다', 'melapor', 'report'], ['선배', 'senior', 'senior'], ['안녕히 가세요', 'selamat jalan', 'goodbye (leaving)']]),
      radio('Jam enam sore', 'Six o’clock', [
        ['tiger', '반장님, 오늘 작업이 다 끝났습니다.', 'Ketua, pekerjaan hari ini sudah selesai.', 'Boss, today’s work is all done.'],
        ['boss', '수고했어요. 기계 전원은 껐어요?', 'Kerja bagus. Power mesin sudah dimatikan?', 'Good job. Did you turn off the machine?'],
        ['tiger', '네, 확인했습니다. 먼저 가 보겠습니다.', 'Sudah, sudah saya cek. Saya pamit duluan.', 'Yes, I checked. I’ll head off first.'],
        ['boss', '네, 수고하셨습니다. 안녕히 가세요.', 'Ya, terima kasih kerja kerasnya. Hati-hati di jalan.', 'OK, thanks for your hard work. Goodbye.'],
      ], [
        rq('Apa yang dilaporkan Beomi?', 'What does Beomi report?', [L('pekerjaan sudah selesai', 'the work is finished'), L('mesin rusak', 'the machine is broken'), L('dia sakit', 'he’s sick')], 0),
        rq('Apa yang sudah dicek Beomi?', 'What did Beomi check?', [L('power mesin', 'the machine power'), L('slip gaji', 'his payslip'), L('pintu darurat', 'the emergency exit')], 0),
      ]),
    ],
  },
  {
    n: 43, title: L('Minta maaf: 죄송합니다', 'Apologising: 죄송합니다'), ko: '제가 실수했습니다', chars: ['bear', 'tiger'], scene: '🙏', cover: 'chat',
    goal: L('Minta maaf dengan sopan dan berjanji memperbaiki.', 'Apologise politely and promise to fix it.'),
    intro: L('Semua orang pernah salah. Cara minta maaf yang baik membuat semua beres!', 'Everyone makes mistakes. A good apology sorts things out!'),
    steps: [
      word('죄송합니다', 'mohon maaf (sangat sopan)', 'I’m very sorry', '🙇', '늦어서 죄송합니다.', 'Maaf saya terlambat.', 'I’m sorry I’m late.'),
      word('미안해요', 'maaf (ke teman)', 'sorry (to friends)', '😅', '정말 미안해요.', 'Maaf banget.', 'I’m really sorry.'),
      word('실수하다', 'membuat kesalahan', 'make a mistake', '😣', '제가 실수했어요.', 'Saya membuat kesalahan.', 'I made a mistake.'),
      word('사과하다', 'minta maaf', 'apologise', '🙏', '친구에게 사과했어요.', 'Saya minta maaf ke teman.', 'I apologised to my friend.'),
      word('다시', 'lagi, sekali lagi', 'again', '🔁', '다시 해 볼게요.', 'Saya coba lagi.', 'I’ll try again.'),
      word('괜찮다', 'tidak apa-apa', 'be OK', '👌', '괜찮아요.', 'Tidak apa-apa.', 'It’s OK.'),
      gram('V-겠습니다', 'akan V (janji, resmi)', 'I will V (formal promise)', '다시 확인하겠습니다.', 'Akan saya cek lagi.', 'I will check again.'),
      info('죄송합니다 vs 미안해요', '죄송합니다 vs 미안해요', 'Ke atasan dan pelanggan → 죄송합니다. Ke teman → 미안해요 / 미안해. Pola lengkap: maaf + akui kesalahan + janji: "죄송합니다. 제가 실수했습니다. 다시 확인하겠습니다."', 'To bosses and customers → 죄송합니다. To friends → 미안해요 / 미안해. Full pattern: sorry + admit + promise: "죄송합니다. 제가 실수했습니다. 다시 확인하겠습니다."', '🙇'),
      ch(L('Kamu salah kirim barang ke pelanggan. Kamu bilang…', 'You sent a customer the wrong item. You say…'), ['죄송합니다', '미안해', '괜찮아요'], 0),
      sent('하다 → ( )', '하다 → ( )', ['하겠습니다', '하습니다', '했겠습니다'], 0),
      sent('"늦어서 ( )."', '"늦어서 ( )."', ['죄송합니다', '괜찮습니다', '수고하셨습니다'], 0),
      order('Maaf. Saya yang salah. Akan saya cek lagi.', 'I’m sorry. I made a mistake. I’ll check again.', ['죄송합니다.', '제가', '실수했습니다.', '다시', '확인하겠습니다.']),
      hearSent('괜찮아요. 다음에 조심하세요.', [['Tidak apa-apa. Lain kali hati-hati.', 'It’s OK. Be careful next time.'], ['Maaf, saya salah.', 'Sorry, my mistake.'], ['Coba lagi besok.', 'Try again tomorrow.']], 0),
      match([['실수하다', 'berbuat salah', 'make a mistake'], ['사과하다', 'minta maaf', 'apologise'], ['다시', 'lagi', 'again'], ['괜찮다', 'tidak apa-apa', 'be OK']]),
      radio('Kotak yang salah', 'The wrong box', [
        ['bear', '범이 씨, 이 상자는 B동으로 가야 돼요.', 'Beomi, kotak ini seharusnya ke gedung B.', 'Beomi, this box should go to Building B.'],
        ['tiger', '아, 죄송합니다. 제가 실수했습니다.', 'Aduh, maaf. Saya yang salah.', 'Oh, I’m sorry. My mistake.'],
        ['tiger', '지금 다시 옮기겠습니다.', 'Saya pindahkan lagi sekarang.', 'I’ll move it again right now.'],
        ['bear', '괜찮아요. 다음에는 번호를 꼭 확인하세요.', 'Tidak apa-apa. Lain kali pastikan cek nomornya.', 'That’s OK. Next time be sure to check the number.'],
      ], [
        rq('Kotak itu seharusnya ke mana?', 'Where should the box go?', [L('gedung B', 'Building B'), L('gudang', 'the warehouse'), L('kantor', 'the office')], 0),
        rq('Apa yang harus dicek lain kali?', 'What should be checked next time?', [L('nomornya', 'the number'), L('beratnya', 'the weight'), L('warnanya', 'the colour')], 0),
      ]),
    ],
  },
  {
    n: 44, title: L('Undangan pindah rumah (집들이)', 'Housewarming invitations (집들이)'), ko: '집들이 선물로 휴지를 샀어요', chars: ['otter', 'tiger', 'magpie'], scene: '🏠', cover: 'chat',
    goal: L('Terima undangan, pilih hadiah, dan beri salam di rumah orang.', 'Accept an invitation, choose a gift and greet your host.'),
    intro: L('Teman kerja pindah rumah dan mengundangmu ke 집들이. Apa yang harus dibawa?', 'A coworker moved and invited you to a 집들이. What should you bring?'),
    steps: [
      word('집들이', 'syukuran rumah baru', 'housewarming party', '🏠', '토요일에 집들이를 해요.', 'Sabtu ada syukuran rumah baru.', 'There’s a housewarming on Saturday.'),
      word('초대하다', 'mengundang', 'invite', '💌', '친구를 집에 초대해요.', 'Saya mengundang teman ke rumah.', 'I invite a friend home.'),
      word('선물', 'hadiah', 'gift', '🎁', '선물을 준비해요.', 'Saya menyiapkan hadiah.', 'I get a gift ready.'),
      word('휴지', 'tisu gulung', 'toilet paper', '🧻', '휴지를 샀어요.', 'Saya beli tisu.', 'I bought toilet paper.'),
      word('세제', 'deterjen', 'detergent', '🧴', '세제가 필요해요.', 'Perlu deterjen.', 'We need detergent.'),
      pic('세제', [['🧴', 'deterjen', 'detergent'], ['🧻', 'tisu', 'toilet paper'], ['🎁', 'hadiah', 'gift'], ['💌', 'undangan', 'invitation']]),
      info('Kenapa tisu dan deterjen?', 'Why toilet paper and detergent?', 'Hadiah 집들이 yang klasik: 휴지 (semoga semua lancar seperti tisu ditarik) dan 세제 (semoga rezeki berbusa banyak seperti sabun). Murah, berguna, dan penuh harapan baik!', 'Classic 집들이 gifts: 휴지 (may everything go smoothly, like paper unrolling) and 세제 (may good fortune foam up like soap). Cheap, useful and full of good wishes!', '🧻'),
      word('초대해 주셔서 감사합니다', 'terima kasih sudah mengundang', 'thank you for inviting me', '🙏', '초대해 주셔서 감사합니다.', 'Terima kasih sudah mengundang.', 'Thank you for having me.'),
      word('집이 좋네요', 'rumahnya bagus, ya', 'what a nice place', '✨', '와, 집이 좋네요!', 'Wah, rumahnya bagus!', 'Wow, what a nice place!'),
      gram('N(으)로', 'sebagai N', 'as N', '집들이 선물로 휴지를 샀어요.', 'Saya beli tisu sebagai hadiah rumah baru.', 'I bought toilet paper as a housewarming gift.'),
      sent('"생일 선물( ) 꽃을 샀어요."', '"생일 선물( ) 꽃을 샀어요."', ['로', '으로', '를'], 0),
      order('Saya beli tisu dan deterjen sebagai hadiah.', 'I bought toilet paper and detergent as a gift.', ['선물로', '휴지하고', '세제를', '샀어요.']),
      hearSent('초대해 주셔서 감사합니다.', [['Terima kasih sudah mengundang.', 'Thank you for inviting me.'], ['Selamat atas rumah barunya.', 'Congrats on the new place.'], ['Maaf saya terlambat.', 'Sorry I’m late.']], 0),
      match([['집들이', 'syukuran rumah', 'housewarming'], ['초대하다', 'mengundang', 'invite'], ['휴지', 'tisu', 'toilet paper'], ['세제', 'deterjen', 'detergent']]),
      radio('Di rumah baru Kami', 'At Kami’s new place', [
        ['magpie', '어서 오세요! 들어오세요.', 'Selamat datang! Ayo masuk.', 'Welcome! Come on in.'],
        ['otter', '초대해 주셔서 감사합니다. 이거 집들이 선물이에요.', 'Terima kasih sudah mengundang. Ini hadiah rumah barunya.', 'Thanks for inviting us. Here’s a housewarming gift.'],
        ['tiger', '휴지하고 세제예요. 모든 일이 잘 풀리세요!', 'Ini tisu dan deterjen. Semoga semuanya lancar!', 'It’s toilet paper and detergent. May everything go smoothly!'],
        ['magpie', '와, 고마워요! 집이 좀 작지만 편하게 계세요.', 'Wah, terima kasih! Rumahnya agak kecil, tapi santai saja, ya.', 'Thank you! The place is small, but make yourselves at home.'],
      ], [
        rq('Apa hadiah mereka?', 'What gift did they bring?', [L('tisu dan deterjen', 'toilet paper and detergent'), L('bunga', 'flowers'), L('kue', 'cake')], 0),
        rq('Bagaimana rumah Kami?', 'What is Kami’s place like?', [L('agak kecil', 'a bit small'), L('besar sekali', 'very big'), L('jauh', 'far away')], 0),
      ]),
    ],
  },
  {
    n: 45, title: L('Ulasan minggu 6 & ujian bab', 'Week 6 review & chapter test'), ko: '6주 차 정리', chars: ['bear', 'tiger', 'otter'], scene: '🏅', cover: 'trophy',
    goal: L('Ulang ungkapan sopan, minta maaf, undangan, dan materi minggu ini, lalu lulus ujian bab.', 'Review polite phrases, apologies, invitations and this week’s material, then pass the chapter test.'),
    intro: L('Kamu sekarang bisa bersikap sopan seperti orang Korea. Ayo buktikan di ujian!', 'You can now be polite like a Korean. Let’s prove it in the test!'),
    steps: [
      info('Ringkasan minggu 6', 'Week 6 summary', '수고하셨습니다 · 먼저 가 보겠습니다 · 안녕히 가세요/계세요 · 죄송합니다 + 실수했습니다 + -겠습니다 · 초대해 주셔서 감사합니다 · N(으)로 = sebagai N', '수고하셨습니다 · 먼저 가 보겠습니다 · 안녕히 가세요/계세요 · 죄송합니다 + 실수했습니다 + -겠습니다 · 초대해 주셔서 감사합니다 · N(으)로 = as N', '📝'),
      word('축하하다', 'mengucapkan selamat', 'congratulate', '🎉', '이사 축하해요!', 'Selamat pindah rumah!', 'Congrats on the move!'),
      word('이사하다', 'pindah rumah', 'move house', '🚚', '지난주에 이사했어요.', 'Minggu lalu saya pindah rumah.', 'I moved last week.'),
      sent('"다음에는 꼭 ( )."', '"다음에는 꼭 ( )."', ['확인하겠습니다', '확인했습니다', '확인합니까'], 0),
      sent('"( ) 감사합니다."', '"( ) 감사합니다."', ['초대해 주셔서', '초대하려고', '초대하면'], 0),
      ch(L('Tamu datang ke rumahmu. Kamu bilang…', 'Guests arrive at your home. You say…'), ['어서 오세요', '안녕히 계세요', '먼저 가 보겠습니다'], 0),
      order('Selamat atas pindah rumahnya!', 'Congratulations on the move!', ['이사', '축하해요!']),
      hearSent('먼저 가 보겠습니다. 수고하세요.', [['Saya pamit duluan. Semangat kerjanya.', 'I’ll head off first. Keep up the good work.'], ['Selamat datang. Silakan masuk.', 'Welcome. Come in.'], ['Maaf, saya terlambat.', 'Sorry, I’m late.']], 0),
      hearSent('제가 실수했습니다. 죄송합니다.', [['Saya yang salah. Mohon maaf.', 'It was my mistake. I’m sorry.'], ['Tidak apa-apa.', 'It’s OK.'], ['Terima kasih atas undangannya.', 'Thanks for the invitation.']], 0),
      match([['축하하다', 'memberi selamat', 'congratulate'], ['이사하다', 'pindah rumah', 'move house'], ['죄송합니다', 'mohon maaf', 'I’m sorry'], ['선물', 'hadiah', 'gift']]),
      radio('Pesan dari Gomdol', 'A message from Gomdol', [
        ['bear', '범이 씨, 다음 주 토요일에 우리 집에서 집들이를 해요. 올 수 있어요?', 'Beomi, Sabtu depan ada syukuran rumah baru di rumahku. Bisa datang?', 'Beomi, I’m having a housewarming next Saturday. Can you come?'],
        ['tiger', '네, 갈게요! 초대해 줘서 고마워요.', 'Bisa, aku datang! Makasih sudah mengundang.', 'Yes, I’ll come! Thanks for inviting me.'],
        ['bear', '저녁 여섯 시에 와요. 선물은 필요 없어요!', 'Datang jam enam sore. Tidak perlu bawa hadiah!', 'Come at six in the evening. No gift needed!'],
        ['tiger', '그래도 휴지 하나 가져갈게요.', 'Tetap saja, aku bawa tisu satu.', 'I’ll still bring some toilet paper.'],
      ], [
        rq('Kapan syukurannya?', 'When is the housewarming?', [L('Sabtu depan jam 6 sore', 'next Saturday at 6 pm'), L('Jumat malam', 'Friday night'), L('Minggu siang', 'Sunday afternoon')], 0),
        rq('Apa yang akan dibawa Beomi?', 'What will Beomi bring?', [{ t: '휴지', art: '🧻' }, { t: '세제', art: '🧴' }, { t: '꽃', art: '💐' }], 0),
      ]),
    ],
  },
];

export default days;
