// Jalur EPS-TOPIK · Minggu 6 (Hari 38–45): kontrak kerja, slip gaji, lembur, cuti, izin.
// Hari 42–45 (sopan santun kerja, undangan + ujian bab) dipakai bersama: lihat shared-6.ts.
import { L, type Day } from '../types';
import { ch, gram, hearSent, info, match, order, radio, rq, sent, word } from '../make';
import shared from './shared-6';

const days: Day[] = [
  {
    n: 38, title: L('Kontrak kerja', 'Employment contract'), ko: '근로계약서에 서명해요', chars: ['bear', 'tiger'], scene: '📄', cover: 'write',
    goal: L('Baca bagian penting kontrak kerja: gaji, jam kerja, hari libur.', 'Read the key parts of a contract: pay, working hours, days off.'),
    intro: L('Sebelum mulai kerja, kamu menandatangani kontrak. Ayo pahami isinya!', 'Before you start, you sign a contract. Let’s understand what’s in it!'),
    steps: [
      word('근로계약서', 'kontrak kerja', 'employment contract', '📄', '근로계약서를 읽어요.', 'Saya membaca kontrak kerja.', 'I read the employment contract.'),
      word('서명하다', 'menandatangani', 'sign', '✍️', '여기에 서명하세요.', 'Tanda tangan di sini.', 'Please sign here.'),
      word('월급', 'gaji bulanan', 'monthly salary', '💰', '월급이 얼마예요?', 'Gajinya berapa?', 'How much is the salary?'),
      word('기본급', 'gaji pokok', 'base pay', '💵', '기본급은 이백만 원이에요.', 'Gaji pokoknya 2 juta won.', 'The base pay is 2 million won.'),
      word('근무 시간', 'jam kerja', 'working hours', '⏰', '근무 시간은 아홉 시부터 여섯 시까지예요.', 'Jam kerja dari jam 9 sampai jam 6.', 'Working hours are 9 to 6.'),
      word('휴일', 'hari libur', 'day off', '📅', '휴일은 일요일이에요.', 'Hari liburnya hari Minggu.', 'The day off is Sunday.'),
      word('계약 기간', 'masa kontrak', 'contract period', '🗓️', '계약 기간은 일 년이에요.', 'Masa kontraknya satu tahun.', 'The contract is for one year.'),
      gram('N부터 N까지', 'dari N sampai N', 'from N to N', '아홉 시부터 여섯 시까지 일해요.', 'Saya kerja dari jam 9 sampai jam 6.', 'I work from 9 to 6.'),
      info('Hakmu sebagai pekerja', 'Your rights as a worker', 'Kontrak harus ditulis dalam bahasa yang kamu pahami. Cek: 월급, 근무 시간, 휴일, 계약 기간. Kalau ada yang tidak jelas, tanya dulu sebelum 서명하다!', 'Your contract should be in a language you understand. Check: 월급, 근무 시간, 휴일, 계약 기간. If anything is unclear, ask before you 서명하다!', '⚖️'),
      sent('"월요일( ) 금요일까지 일해요."', '"월요일( ) 금요일까지 일해요."', ['부터', '까지', '에서'], 0),
      ch(L('Bagian kontrak yang menulis gaji?', 'Which part of the contract shows the pay?'), [{ t: '월급', art: '💰' }, { t: '휴일', art: '📅' }, { t: '계약 기간', art: '🗓️' }], 0, { grid: true }),
      order('Tolong tanda tangan di sini.', 'Please sign here.', ['여기에', '서명해', '주세요.']),
      hearSent('계약 기간은 삼 년이에요.', [['Masa kontraknya tiga tahun.', 'The contract is for three years.'], ['Gajinya tiga juta won.', 'The salary is 3 million won.'], ['Hari liburnya tiga hari.', 'There are three days off.']], 0),
      match([['근로계약서', 'kontrak kerja', 'contract'], ['월급', 'gaji bulanan', 'salary'], ['휴일', 'hari libur', 'day off'], ['서명하다', 'tanda tangan', 'sign']]),
      radio('Membaca kontrak', 'Reading the contract', [
        ['boss', '이게 근로계약서예요. 천천히 읽어 보세요.', 'Ini kontrak kerjanya. Silakan baca pelan-pelan.', 'This is the contract. Take your time reading it.'],
        ['tiger', '근무 시간은 몇 시부터 몇 시까지예요?', 'Jam kerjanya dari jam berapa sampai jam berapa?', 'What are the working hours?'],
        ['boss', '여덟 시부터 다섯 시까지예요. 휴일은 토요일하고 일요일이에요.', 'Dari jam 8 sampai jam 5. Libur hari Sabtu dan Minggu.', 'From 8 to 5. Days off are Saturday and Sunday.'],
        ['tiger', '네, 알겠습니다. 여기에 서명할게요.', 'Baik, saya mengerti. Saya tanda tangan di sini.', 'OK, I understand. I’ll sign here.'],
      ], [
        rq('Jam kerjanya?', 'What are the working hours?', [L('jam 8 – jam 5', '8 to 5'), L('jam 9 – jam 6', '9 to 6'), L('jam 7 – jam 4', '7 to 4')], 0),
        rq('Kapan hari libur?', 'When are the days off?', [L('Sabtu dan Minggu', 'Saturday and Sunday'), L('hanya Minggu', 'Sunday only'), L('Jumat', 'Friday')], 0),
      ]),
    ],
  },
  {
    n: 39, title: L('Slip gaji, lembur & shift malam', 'Payslips, overtime & night shifts'), ko: '연장근로 수당이 포함되었어요', chars: ['bear', 'tiger'], scene: '🧾', cover: 'write',
    goal: L('Baca slip gaji dan pahami tunjangan lembur dan shift malam.', 'Read a payslip and understand overtime and night-shift pay.'),
    intro: L('Akhir bulan, slip gaji datang. Kenapa gajimu lebih besar bulan ini?', 'At the end of the month the payslip arrives. Why is your pay higher this month?'),
    steps: [
      word('급여명세서', 'slip gaji', 'payslip', '🧾', '급여명세서를 확인하세요.', 'Cek slip gajinya.', 'Check your payslip.'),
      word('연장근로', 'kerja lembur', 'overtime work', '⏱️', '어제 연장근로를 했어요.', 'Kemarin saya lembur.', 'I worked overtime yesterday.'),
      word('야간근무', 'shift malam', 'night shift', '🌙', '이번 주는 야간근무예요.', 'Minggu ini shift malam.', 'This week is night shift.'),
      word('수당', 'tunjangan', 'allowance, extra pay', '➕', '야간 수당이 있어요.', 'Ada tunjangan malam.', 'There’s a night-shift allowance.'),
      word('포함되다', 'termasuk', 'be included', '✅', '식비가 포함됐어요.', 'Uang makan sudah termasuk.', 'Meals are included.'),
      word('세금', 'pajak', 'tax', '🏛️', '세금을 내요.', 'Saya bayar pajak.', 'I pay tax.'),
      word('보험', 'asuransi', 'insurance', '🛡️', '건강보험이 있어요.', 'Ada asuransi kesehatan.', 'There’s health insurance.'),
      info('Membaca slip gaji', 'Reading a payslip', 'Bagian atas: 기본급 + 수당 (lembur, malam, libur). Bagian bawah: potongan 세금 dan 보험. Yang kamu terima = total − potongan.', 'Top part: 기본급 + 수당 (overtime, night, holiday). Bottom part: deductions for 세금 and 보험. What you receive = total − deductions.', '🧾'),
      info('-었어요 dan -됐어요', '-었어요 and -됐어요', 'Bentuk lampau: 했어요 = sudah melakukan, 포함되었어요 / 포함됐어요 = sudah termasuk. 됐어요 adalah singkatan dari 되었어요.', 'Past forms: 했어요 = did, 포함되었어요 / 포함됐어요 = was included. 됐어요 is short for 되었어요.', '⏪'),
      ch(L('Apa yang mengurangi gaji?', 'What lowers your take-home pay?'), [{ t: '세금', art: '🏛️' }, { t: '수당', art: '➕' }, { t: '기본급', art: '💵' }], 0, { grid: true }),
      sent('"급여명세서에 연장근로 수당이 ( )."', '"급여명세서에 연장근로 수당이 ( )."', ['포함되었어요', '포함하세요', '포함돼요니까'], 0),
      order('Tunjangan lembur sudah termasuk di slip gaji.', 'Overtime pay is included in the payslip.', ['급여명세서에', '연장근로', '수당이', '포함되었어요.']),
      hearSent('이번 달은 야간근무를 해서 월급이 많아요.', [['Bulan ini saya shift malam, jadi gajinya banyak.', 'I did night shifts this month, so my pay is high.'], ['Bulan ini tidak ada lembur.', 'There was no overtime this month.'], ['Pajaknya mahal bulan ini.', 'The tax is high this month.']], 0),
      match([['급여명세서', 'slip gaji', 'payslip'], ['연장근로', 'lembur', 'overtime'], ['야간근무', 'shift malam', 'night shift'], ['수당', 'tunjangan', 'allowance']]),
      radio('Kenapa gajinya beda?', 'Why is the pay different?', [
        ['tiger', '이번 달 월급이 지난달보다 많아요. 왜 그래요?', 'Gaji bulan ini lebih banyak dari bulan lalu. Kenapa?', 'This month’s pay is more than last month. Why?'],
        ['bear', '야간근무를 했어요. 그래서 야간 수당이 포함됐어요.', 'Kamu shift malam. Jadi tunjangan malam sudah termasuk.', 'You worked nights, so the night allowance is included.'],
        ['tiger', '아, 연장근로 수당도 있어요?', 'Oh, tunjangan lembur juga ada?', 'Oh, is there overtime pay too?'],
        ['bear', '네, 급여명세서 아래에 있어요.', 'Ya, ada di bagian bawah slip gaji.', 'Yes, it’s at the bottom of the payslip.'],
      ], [
        rq('Kenapa gaji bulan ini lebih besar?', 'Why is this month’s pay higher?', [L('ada tunjangan shift malam', 'night-shift allowance'), L('gaji pokok naik', 'base pay went up'), L('tidak ada pajak', 'no tax')], 0),
        rq('Di mana tunjangan lembur ditulis?', 'Where is the overtime pay shown?', [L('di bagian bawah slip gaji', 'at the bottom of the payslip'), L('di kontrak kerja', 'in the contract'), L('di buku tabungan', 'in the bankbook')], 0),
      ]),
    ],
  },
  {
    n: 40, title: L('Cuti tahunan: -(으)려고 해요', 'Annual leave: -(으)려고 해요'), ko: '연차 휴가를 쓰려고 해요', chars: ['bear', 'tiger'], scene: '🏖️', cover: 'plan',
    goal: L('Ajukan cuti dan sebutkan hari serta alasannya.', 'Ask for leave and say which day and why.'),
    intro: L('Beomi ingin cuti hari Jumat depan. Ayo belajar cara mengajukan cuti!', 'Beomi wants next Friday off. Let’s learn how to ask for leave!'),
    steps: [
      word('연차 휴가', 'cuti tahunan', 'annual leave', '🏖️', '연차 휴가가 며칠 있어요?', 'Cuti tahunannya berapa hari?', 'How many days of annual leave do I have?'),
      word('신청하다', 'mengajukan', 'apply for', '📝', '휴가를 신청해요.', 'Saya mengajukan cuti.', 'I apply for leave.'),
      word('다음 주', 'minggu depan', 'next week', '⏭️', '다음 주에 쉬어요.', 'Minggu depan saya libur.', 'I’m off next week.'),
      word('금요일', 'hari Jumat', 'Friday', '🕌', '금요일에 만나요.', 'Ketemu hari Jumat.', 'See you on Friday.'),
      word('월요일', 'hari Senin', 'Monday', '🌅', '월요일부터 일해요.', 'Mulai kerja hari Senin.', 'I start work on Monday.'),
      word('쉬다', 'beristirahat, libur', 'rest, take time off', '🛋️', '주말에 쉬어요.', 'Akhir pekan saya istirahat.', 'I rest on weekends.'),
      word('며칠', 'berapa hari', 'how many days', '🔢', '며칠 쉬어요?', 'Libur berapa hari?', 'How many days off?'),
      gram('V-(으)려고 해요', 'berencana / mau V', 'plan to V', '다음 주 금요일에 연차 휴가를 쓰려고 해요.', 'Saya berencana ambil cuti hari Jumat depan.', 'I plan to take annual leave next Friday.'),
      info('쓰다 = memakai cuti', '쓰다 = use (leave)', 'Untuk cuti, bahasa Korea juga pakai 쓰다: 휴가를 쓰다 = mengambil cuti. Jadi 쓰다 = memakai (helm), menulis, dan menggunakan (cuti)!', 'For leave Korean also uses 쓰다: 휴가를 쓰다 = take leave. So 쓰다 = wear (a helmet), write, and use (leave)!', '✍️'),
      sent('"내일 쉬( ) 해요."', '"내일 쉬( ) 해요."', ['려고', '으려고', '세요'], 0),
      sent('"휴가를 ( ) 해요." (memakai cuti)', '"휴가를 ( ) 해요." (take leave)', ['쓰려고', '입으려고', '신으려고'], 0),
      order('Saya berencana ambil cuti tahunan hari Jumat depan.', 'I plan to take annual leave next Friday.', ['다음 주', '금요일에', '연차 휴가를', '쓰려고', '해요.']),
      hearSent('월요일에 휴가를 신청하려고 해요.', [['Saya mau mengajukan cuti hari Senin.', 'I plan to apply for leave on Monday.'], ['Saya libur hari Senin.', 'I’m off on Monday.'], ['Saya mulai kerja hari Senin.', 'I start work on Monday.']], 0),
      match([['연차 휴가', 'cuti tahunan', 'annual leave'], ['신청하다', 'mengajukan', 'apply'], ['쉬다', 'istirahat', 'rest'], ['며칠', 'berapa hari', 'how many days']]),
      radio('Minta cuti', 'Asking for leave', [
        ['tiger', '반장님, 다음 주 금요일에 연차 휴가를 쓰려고 해요.', 'Ketua, saya berencana ambil cuti hari Jumat depan.', 'Boss, I’d like to take annual leave next Friday.'],
        ['boss', '왜요? 무슨 일 있어요?', 'Kenapa? Ada urusan apa?', 'Why? Is something up?'],
        ['tiger', '친구 결혼식에 가려고 해요.', 'Saya mau datang ke pernikahan teman.', 'I’m going to a friend’s wedding.'],
        ['boss', '알겠어요. 사무실에 가서 휴가 신청서를 쓰세요.', 'Baik. Pergi ke kantor dan isi formulir cuti.', 'OK. Go to the office and fill in a leave form.'],
      ], [
        rq('Kapan Beomi mau cuti?', 'When does Beomi want leave?', [L('Jumat depan', 'next Friday'), L('Senin depan', 'next Monday'), L('besok', 'tomorrow')], 0),
        rq('Kenapa Beomi mau cuti?', 'Why does Beomi want leave?', [L('pernikahan teman', 'a friend’s wedding'), L('sakit', 'he’s sick'), L('pulang kampung', 'going home')], 0),
      ]),
    ],
  },
  {
    n: 41, title: L('Absen, terlambat & pulang cepat', 'Absence, lateness & leaving early'), ko: '몸이 아파서 조퇴했어요', chars: ['bear', 'tiger'], scene: '🏃', cover: 'plan',
    goal: L('Beri tahu atasan kalau sakit, terlambat, atau harus pulang cepat.', 'Tell your boss when you’re sick, late or need to leave early.'),
    intro: L('Kadang ada masalah. Yang penting: lapor ke atasan dengan alasan yang jelas!', 'Sometimes things go wrong. What matters: tell your boss with a clear reason!'),
    steps: [
      word('결근', 'absen (tidak masuk kerja)', 'absence from work', '🚫', '어제 결근했어요.', 'Kemarin saya tidak masuk kerja.', 'I was absent yesterday.'),
      word('지각', 'terlambat', 'being late', '⏰', '지각하면 안 돼요.', 'Tidak boleh terlambat.', 'You must not be late.'),
      word('조퇴', 'pulang lebih awal', 'leaving early', '🏃', '오늘 조퇴해도 돼요?', 'Boleh pulang lebih awal hari ini?', 'May I leave early today?'),
      word('몸', 'badan, tubuh', 'body', '🧍', '몸이 안 좋아요.', 'Badan saya tidak enak.', 'I don’t feel well.'),
      word('늦다', 'terlambat, telat', 'be late', '🐢', '버스가 늦게 왔어요.', 'Busnya datang telat.', 'The bus came late.'),
      word('연락하다', 'menghubungi', 'contact', '📞', '반장님께 연락하세요.', 'Hubungi ketua tim.', 'Contact your team leader.'),
      gram('A/V-아서/어서', 'karena (alasan)', 'because, so', '몸이 아파서 조퇴를 신청했어요.', 'Karena badan sakit, saya minta pulang lebih awal.', 'I felt sick, so I asked to leave early.'),
      info('-아서/어서 = karena', '-아서/어서 = because', 'Sama seperti -아요/어요, ganti 요 dengan 서: 아파요 → 아파서, 늦어요 → 늦어서, 해요 → 해서. Alasan dulu, lalu hasilnya.', 'Same as -아요/어요, swap 요 for 서: 아파요 → 아파서, 늦어요 → 늦어서, 해요 → 해서. Reason first, then the result.', '📐'),
      gram('V-아도/어도 돼요?', 'boleh V?', 'may I V?', '조퇴해도 돼요?', 'Boleh pulang lebih awal?', 'May I leave early?'),
      sent('늦다 → ( ) 죄송해요', '늦다 → ( ) 죄송해요', ['늦어서', '늦으니까서', '늦아서'], 0),
      sent('"내일 쉬( ) 돼요?"', '"내일 쉬( ) 돼요?"', ['어도', '려고', '세요'], 0),
      order('Karena badan sakit, saya minta pulang lebih awal.', 'I felt sick, so I asked to leave early.', ['몸이', '아파서', '조퇴를', '신청했어요.']),
      hearSent('버스가 늦게 와서 지각했어요.', [['Busnya telat datang, jadi saya terlambat.', 'The bus came late, so I was late.'], ['Saya sakit, jadi tidak masuk.', 'I was sick, so I was absent.'], ['Saya pulang lebih awal.', 'I left early.']], 0),
      match([['결근', 'absen', 'absence'], ['지각', 'terlambat', 'lateness'], ['조퇴', 'pulang awal', 'leaving early'], ['연락하다', 'menghubungi', 'contact']]),
      radio('Telepon pagi', 'A morning phone call', [
        ['tiger', '반장님, 죄송해요. 버스가 안 와서 조금 늦을 것 같아요.', 'Ketua, maaf. Busnya tidak datang, jadi sepertinya saya sedikit terlambat.', 'Boss, sorry. The bus didn’t come, so I think I’ll be a little late.'],
        ['boss', '몇 시에 와요?', 'Jam berapa datang?', 'What time will you get here?'],
        ['tiger', '아홉 시 반에 도착해요.', 'Saya sampai jam setengah sepuluh.', 'I’ll arrive at 9:30.'],
        ['boss', '알겠어요. 다음에는 일찍 나오세요.', 'Baik. Lain kali berangkat lebih pagi, ya.', 'OK. Leave earlier next time.'],
      ], [
        rq('Kenapa Beomi terlambat?', 'Why is Beomi late?', [L('busnya tidak datang', 'the bus didn’t come'), L('dia sakit', 'he’s sick'), L('dia bangun siang', 'he overslept')], 0),
        rq('Jam berapa Beomi sampai?', 'When will Beomi arrive?', [L('09.30', '9:30'), L('09.00', '9:00'), L('10.30', '10:30')], 0),
      ]),
    ],
  },
  ...shared,
];

export default days;
