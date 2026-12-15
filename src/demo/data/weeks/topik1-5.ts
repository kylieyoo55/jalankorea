// Jalur TOPIK I (juga jalur Sehari-hari) · Minggu 5 (Hari 31–37): rumah sakit, gejala (-아서/어서), apotek.
// Hari 34–37 (bank, kantor pos + ujian bab) dipakai bersama: lihat shared-5.ts.
import { L, type Day } from '../types';
import { ch, gram, hearSent, info, match, order, pic, radio, rq, sent, word } from '../make';
import shared from './shared-5';

const days: Day[] = [
  {
    n: 31, title: L('Di rumah sakit: bagian tubuh & 아파요', 'At the hospital: body parts & 아파요'), ko: '머리가 아파요', chars: ['tiger', 'otter'], scene: '🏥', cover: 'chat',
    goal: L('Sebut bagian tubuh dan bilang "N이/가 아파요".', 'Name body parts and say "N이/가 아파요" (my N hurts).'),
    intro: L('Beomi kurang sehat. Ayo belajar bilang bagian mana yang sakit.', 'Beomi isn’t feeling well. Let’s learn to say what hurts.'),
    steps: [
      word('병원', 'rumah sakit, klinik', 'hospital, clinic', '🏥', '병원에 가요.', 'Saya pergi ke rumah sakit.', 'I go to the hospital.'),
      word('아프다', 'sakit', 'hurt, be sick', '🤕', '많이 아파요.', 'Sakit sekali.', 'It hurts a lot.'),
      word('머리', 'kepala', 'head', '🧠', '머리가 아파요.', 'Kepala saya sakit.', 'I have a headache.'),
      word('목', 'tenggorokan, leher', 'throat, neck', '🗣️', '목이 아파요.', 'Tenggorokan saya sakit.', 'I have a sore throat.'),
      word('배', 'perut', 'stomach', '🫃', '배가 아파요.', 'Perut saya sakit.', 'I have a stomach ache.'),
      word('이', 'gigi', 'tooth', '🦷', '이가 아파요.', 'Gigi saya sakit.', 'I have a toothache.'),
      gram('N이/가 아파요', 'N saya sakit', 'my N hurts', '머리가 아파요.', 'Kepala saya sakit.', 'My head hurts.'),
      sent('"목( ) 아파요."', '"목( ) 아파요."', ['이', '가', '를'], 0, '목 berakhir dengan batchim ㄱ → 이.', '목 ends in ㄱ → 이.'),
      sent('"배( ) 아파요."', '"배( ) 아파요."', ['가', '이', '를'], 0),
      word('내과', 'poli penyakit dalam', 'internal medicine', '🩺', '내과는 2층이에요.', 'Poli penyakit dalam di lantai 2.', 'Internal medicine is on the 2nd floor.'),
      word('치과', 'dokter gigi', 'dentist', '🪥', '치과에 가요.', 'Saya ke dokter gigi.', 'I go to the dentist.'),
      ch(L('Gigi sakit → pergi ke…', 'Toothache → go to…'), [{ t: '치과', art: '🪥' }, { t: '내과', art: '🩺' }, { t: '약국', art: '💊' }], 0, { grid: true }),
      pic('배', [['🫃', 'perut', 'stomach'], ['🧠', 'kepala', 'head'], ['🦷', 'gigi', 'tooth'], ['🗣️', 'tenggorokan', 'throat']]),
      order('Perut saya sakit.', 'My stomach hurts.', ['배가', '아파요.']),
      hearSent('이가 아파서 치과에 가요.', [['Gigi saya sakit, jadi saya ke dokter gigi.', 'My tooth hurts, so I’m going to the dentist.'], ['Perut saya sakit, jadi saya ke rumah sakit.', 'My stomach hurts, so I’m going to the hospital.'], ['Kepala saya sakit.', 'I have a headache.']], 0),
      match([['머리', 'kepala', 'head'], ['목', 'tenggorokan', 'throat'], ['배', 'perut', 'stomach'], ['내과', 'penyakit dalam', 'internal medicine']]),
      radio('Di meja pendaftaran', 'At reception', [
        ['clerk', '어디가 아프세요?', 'Bagian mana yang sakit?', 'What seems to be the problem?'],
        ['tiger', '배가 아파요.', 'Perut saya sakit.', 'My stomach hurts.'],
        ['clerk', '그럼 내과로 가세요. 2층이에요.', 'Kalau begitu ke poli penyakit dalam. Di lantai 2.', 'Then go to internal medicine. It’s on the 2nd floor.'],
      ], [
        rq('Bagian mana yang sakit?', 'What hurts?', [{ t: '배', art: '🫃' }, { t: '머리', art: '🧠' }, { t: '이', art: '🦷' }], 0),
        rq('Beomi pergi ke mana?', 'Where does Beomi go?', [L('poli penyakit dalam, lantai 2', 'internal medicine, 2nd floor'), L('dokter gigi, lantai 1', 'dentist, 1st floor'), L('apotek', 'the pharmacy')], 0),
      ]),
    ],
  },
  {
    n: 32, title: L('Gejala & alasan: -아서/어서', 'Symptoms & reasons: -아서/어서'), ko: '열이 나서 병원에 왔어요', chars: ['tiger'], scene: '🤧', cover: 'chat',
    goal: L('Jelaskan gejala flu dan alasannya dengan -아서/어서.', 'Describe cold symptoms and give reasons with -아서/어서.'),
    intro: L('Dokter bertanya "kenapa datang?". Ayo jawab dengan alasan!', 'The doctor asks "why are you here?". Let’s answer with a reason!'),
    steps: [
      word('감기', 'flu, pilek', 'a cold', '🤧', '감기에 걸렸어요.', 'Saya kena flu.', 'I caught a cold.'),
      word('열', 'demam, panas badan', 'fever', '🌡️', '열이 나요.', 'Saya demam.', 'I have a fever.'),
      word('기침', 'batuk', 'cough', '😷', '기침을 해요.', 'Saya batuk.', 'I’m coughing.'),
      word('콧물', 'ingus, pilek', 'runny nose', '🤒', '콧물이 나요.', 'Hidung saya meler.', 'I have a runny nose.'),
      word('어제', 'kemarin', 'yesterday', '📅', '어제 아팠어요.', 'Kemarin saya sakit.', 'I was sick yesterday.'),
      word('부터', 'sejak, mulai dari', 'since, from', '⏮️', '어제부터 아파요.', 'Sakit sejak kemarin.', 'It’s hurt since yesterday.'),
      gram('A/V-아서/어서', 'karena (alasan)', 'because, so', '목이 아파서 병원에 왔어요.', 'Karena tenggorokan sakit, saya datang ke rumah sakit.', 'My throat hurts, so I came to the hospital.'),
      info('Cara membuat -아서/어서', 'Forming -아서/어서', 'Sama seperti -아요/어요, ganti 요 dengan 서: 아파요 → 아파서, 나요 → 나서, 해요 → 해서. Ingat: -아서 TIDAK dipakai sebelum -(으)세요 (pakai -(으)니까).', 'Same as -아요/어요, just swap 요 for 서: 아파요 → 아파서, 나요 → 나서, 해요 → 해서. Note: -아서 is NOT used before -(으)세요 (use -(으)니까).', '📐'),
      info('왔어요 = sudah datang', '왔어요 = came', 'Akhiran -았/었어요 menunjukkan masa lampau: 와요 (datang) → 왔어요 (sudah datang), 아파요 → 아팠어요. Kita latih lebih dalam di bulan ke-3.', '-았/었어요 marks the past: 와요 (come) → 왔어요 (came), 아파요 → 아팠어요. You’ll practise it more in month 3.', '⏪'),
      sent('아프다 → ( ) 병원에 가요', '아프다 → ( ) 병원에 가요', ['아파서', '아프서', '아파니까서'], 0),
      sent('"열이 ( ) 학교에 안 가요."', '"열이 ( ) 학교에 안 가요."', ['나서', '나세요', '나요'], 0),
      order('Karena demam sejak kemarin, saya datang ke rumah sakit.', 'I’ve had a fever since yesterday, so I came to the hospital.', ['어제부터', '열이', '나서', '병원에', '왔어요.']),
      hearSent('기침을 많이 해서 목이 아파요.', [['Saya banyak batuk, jadi tenggorokan sakit.', 'I cough a lot, so my throat hurts.'], ['Saya demam, jadi kepala sakit.', 'I have a fever, so my head hurts.'], ['Saya kena flu sejak kemarin.', 'I’ve had a cold since yesterday.']], 0),
      match([['감기', 'flu', 'cold'], ['열', 'demam', 'fever'], ['기침', 'batuk', 'cough'], ['어제', 'kemarin', 'yesterday']]),
      radio('Bertemu dokter', 'Seeing the doctor', [
        ['doctor', '어떻게 오셨어요?', 'Ada keluhan apa?', 'What brings you in?'],
        ['tiger', '어제부터 열이 나고 목이 아파서 왔어요.', 'Sejak kemarin saya demam dan tenggorokan sakit, jadi saya datang.', 'I’ve had a fever and sore throat since yesterday, so I came in.'],
        ['doctor', '기침도 해요?', 'Batuk juga?', 'Are you coughing too?'],
        ['tiger', '네, 밤에 기침을 많이 해요.', 'Ya, malam hari saya banyak batuk.', 'Yes, I cough a lot at night.'],
        ['doctor', '감기예요. 약을 드릴게요.', 'Ini flu. Saya beri obat.', 'It’s a cold. I’ll give you some medicine.'],
      ], [
        rq('Sejak kapan Beomi sakit?', 'Since when has Beomi been sick?', [L('sejak kemarin', 'since yesterday'), L('sejak minggu lalu', 'since last week'), L('sejak tadi pagi', 'since this morning')], 0),
        rq('Kapan Beomi banyak batuk?', 'When does Beomi cough a lot?', [L('malam hari', 'at night'), L('pagi hari', 'in the morning'), L('saat kerja', 'at work')], 0),
      ]),
    ],
  },
  {
    n: 33, title: L('Apotek & aturan minum obat', 'The pharmacy & taking medicine'), ko: '식후 30분에 드세요', chars: ['tiger', 'otter'], scene: '💊', cover: 'chat',
    goal: L('Bawa resep ke apotek dan pahami aturan minum obat.', 'Take a prescription to the pharmacy and understand the dosage.'),
    intro: L('Dokter memberi resep. Sekarang ke apotek! Dengarkan cara minum obatnya.', 'The doctor gave a prescription. Now to the pharmacy! Listen for how to take the medicine.'),
    steps: [
      word('약국', 'apotek', 'pharmacy', '🏪', '약국이 병원 옆에 있어요.', 'Apotek ada di samping rumah sakit.', 'The pharmacy is next to the hospital.'),
      word('약', 'obat', 'medicine', '💊', '약을 먹어요.', 'Saya minum obat.', 'I take medicine.'),
      word('처방전', 'resep dokter', 'prescription', '📄', '처방전 여기 있어요.', 'Ini resepnya.', 'Here’s the prescription.'),
      word('식후', 'sesudah makan', 'after meals', '🍽️', '식후에 드세요.', 'Minum sesudah makan.', 'Take it after meals.'),
      word('식전', 'sebelum makan', 'before meals', '🥄', '식전에 드세요.', 'Minum sebelum makan.', 'Take it before meals.'),
      word('하루', 'sehari, satu hari', 'a day, one day', '☀️', '하루 세 번', 'tiga kali sehari', 'three times a day'),
      word('번', 'kali', 'times', '🔁', '두 번 드세요.', 'Minum dua kali.', 'Take it twice.'),
      word('드시다', 'makan/minum (hormat)', 'eat/take (honorific)', '🙇', '약을 드세요.', 'Silakan minum obatnya.', 'Please take your medicine.'),
      info('드시다 = 먹다 versi hormat', '드시다 = honorific 먹다', 'Dokter dan apoteker bicara sopan kepada pasien: 먹다 → 드시다 → 드세요. Kalau kamu bicara tentang dirimu sendiri, tetap pakai 먹어요.', 'Doctors and pharmacists speak politely to patients: 먹다 → 드시다 → 드세요. When talking about yourself, keep using 먹어요.', '🙇'),
      ch(L('"식후 30분" artinya…', '"식후 30분" means…'), [L('30 menit sesudah makan', '30 minutes after meals'), L('30 menit sebelum makan', '30 minutes before meals'), L('30 kali sehari', '30 times a day')], 0, { skill: 'sentence' }),
      sent('"하루에 세 ( ) 드세요."', '"하루에 세 ( ) 드세요."', ['번', '개', '원'], 0),
      gram('N을/를 가지고 가세요', 'bawa N (lalu pergi)', 'take N with you', '이 처방전을 가지고 약국에 가세요.', 'Bawa resep ini ke apotek.', 'Take this prescription to the pharmacy.'),
      order('Bawa resep ini ke apotek.', 'Take this prescription to the pharmacy.', ['이', '처방전을', '가지고', '약국에', '가세요.']),
      hearSent('식후 30분에 약을 드세요.', [['Minum obat 30 menit sesudah makan.', 'Take the medicine 30 minutes after meals.'], ['Minum obat sebelum makan.', 'Take the medicine before meals.'], ['Minum obat sebelum tidur.', 'Take the medicine before bed.']], 0),
      match([['약국', 'apotek', 'pharmacy'], ['처방전', 'resep', 'prescription'], ['식후', 'sesudah makan', 'after meals'], ['번', 'kali', 'times']]),
      radio('Di apotek', 'At the pharmacy', [
        ['tiger', '처방전 여기 있어요.', 'Ini resepnya.', 'Here’s my prescription.'],
        ['clerk', '감기약이에요. 하루에 세 번, 식후 30분에 드세요.', 'Ini obat flu. Tiga kali sehari, 30 menit sesudah makan.', 'This is cold medicine. Three times a day, 30 minutes after meals.'],
        ['tiger', '자기 전에도 먹어요?', 'Sebelum tidur juga diminum?', 'Do I take it before bed too?'],
        ['clerk', '아니요, 하루에 세 번만 드세요. 그리고 물을 많이 드세요.', 'Tidak, tiga kali sehari saja. Dan minum banyak air.', 'No, just three times a day. And drink plenty of water.'],
      ], [
        rq('Berapa kali sehari minum obat?', 'How many times a day?', [L('tiga kali', 'three times'), L('dua kali', 'twice'), L('sekali', 'once')], 0),
        rq('Kapan obat diminum?', 'When is the medicine taken?', [L('30 menit sesudah makan', '30 minutes after meals'), L('sebelum tidur', 'before bed'), L('sebelum makan', 'before meals')], 0),
      ]),
    ],
  },
  ...shared,
];

export default days;
