// "Situasi Nyata 300": 10 kategori × 30 episode, bahasa Korea yang benar-benar dipakai sehari-hari.
// Tiap episode: (1) dengar drama, (2) bedah ungkapan buku vs. nyata, (3) roleplay pilih reaksi.
// Episode tanpa `lines` tampil "Segera". Tambah episode: isi objek di EPISODES di bawah.
import { L, type Char, type Choice, type Speaker } from './types';

export interface Category { n: number; name: L; from: number; to: number; chars: Char[]; /** nama file di public/art/cat */ art: string }
export const CATEGORIES: Category[] = [
  { n: 1, name: L('Cinta, PDKT & putus', 'Love, crushes & breakups'), from: 1, to: 30, chars: ['otter', 'shiba'], art: 'cat-love' },
  { n: 2, name: L('Slang & kata gaul terbaru', 'Real slang & new words'), from: 31, to: 60, chars: ['magpie', 'rabbit'], art: 'cat-slang' },
  { n: 3, name: L('Pasar tradisional & ajumma', 'Traditional market vibes'), from: 61, to: 90, chars: ['shiba', 'tiger'], art: 'cat-market' },
  { n: 4, name: L('Omelan sayang ala ibu Korea', 'K-mom nagging'), from: 91, to: 120, chars: ['tiger', 'bear'], art: 'cat-mom-nagging' },
  { n: 5, name: L('Gaya sok hebat ayah Korea', 'K-dad bragging'), from: 121, to: 150, chars: ['bear', 'tiger'], art: 'cat-dad-brag' },
  { n: 6, name: L('Bertengkar & baikan dengan teman', 'Fights & making up'), from: 151, to: 180, chars: ['tiger', 'magpie'], art: 'cat-friends' },
  { n: 7, name: L('Jalan, taksi & transportasi', 'Directions, taxis & transit'), from: 181, to: 210, chars: ['rabbit', 'otter'], art: 'cat-transport' },
  { n: 8, name: L('Rumah sakit, apotek & darurat', 'Hospital, pharmacy & emergencies'), from: 211, to: 240, chars: ['otter', 'rabbit'], art: 'cat-medical' },
  { n: 9, name: L('Ngobrol soal hewan peliharaan', 'Pet owner talk'), from: 241, to: 270, chars: ['shiba', 'rabbit'], art: 'cat-pets' },
  { n: 10, name: L('Kantor, hoesik & membaca suasana', 'Office life, dinners & nunchi'), from: 271, to: 300, chars: ['bear', 'tiger'], art: 'cat-work-dinner' },
];

/** Bagian 300 terbuka menurut hari belajar. */
export const PARTS: { from: number; to: number; day: number; name: L }[] = [
  { from: 1, to: 100, day: 61, name: L('Bagian 1 · Pra-Menengah', 'Part 1 · Pre-Intermediate') },
  { from: 101, to: 220, day: 173, name: L('Bagian 2 · Menengah', 'Part 2 · Intermediate') },
  { from: 221, to: 300, day: 341, name: L('Bagian 3 · Advanced', 'Part 3 · Advanced') },
];
export const partOf = (no: number) => PARTS.find((p) => no >= p.from && no <= p.to)!;

/** Ungkapan: versi buku pelajaran vs. versi yang dipakai orang Korea. */
export interface Expr { book: string; real: string; m: L; note?: L }
export interface Episode { no: number; title: L; lines: [Speaker, string, string, string][]; expr: Expr[]; play: Choice[] }

const ex = (book: string, real: string, id: string, en: string, nid?: string, nen?: string): Expr => ({ book, real, m: L(id, en), ...(nid ? { note: L(nid, nen ?? nid) } : {}) });
/** Roleplay: dengar kalimat lawan bicara, pilih reaksi paling alami (jawaban benar = pilihan pertama). */
const play = (partner: string, id: string, en: string, opts: string[]): Choice =>
  ({ kind: 'choice', prompt: L(`Lawan bicara: "${partner}" — balasan paling alami?`, `They say: "${partner}" — the most natural reply?`), audio: partner, options: opts.map((t) => ({ t })), answer: 0, explain: L(id, en), skill: 'sentence' });
const ep = (no: number, tid: string, ten: string, lines: [Speaker, string, string, string][], expr: Expr[], p: Choice[]): Episode => ({ no, title: L(tid, ten), lines, expr, play: p });

export const EPISODES: Episode[] = [
  // 1. Cinta & PDKT
  ep(3, 'Chat PDKT yang bikin deg-degan', 'Flirty texts that make your heart race', [
    ['shiba', '오늘 뭐 해?', 'Hari ini ngapain?', 'What are you up to today?'],
    ['otter', '그냥 집에 있어. 왜?', 'Cuma di rumah. Kenapa?', 'Just at home. Why?'],
    ['shiba', '아니… 너 자꾸 신경 쓰여.', 'Nggak… aku kepikiran kamu terus.', 'Nothing… I keep thinking about you.'],
    ['otter', '뭐야, 갑자기? ㅎㅎ', 'Apaan sih, tiba-tiba? hehe', 'What, all of a sudden? hehe'],
  ], [ex('오늘 무엇을 합니까?', '오늘 뭐 해?', 'Hari ini ngapain?', 'What are you up to today?'), ex('당신이 계속 생각납니다.', '너 자꾸 신경 쓰여.', 'Aku kepikiran kamu terus.', 'I keep thinking about you.', '신경 쓰이다 = terus memikirkan / mengganggu pikiran', '신경 쓰이다 = to be on your mind')],
  [play('너 자꾸 신경 쓰여.', 'Malu-malu tapi senang: "뭐야, 갑자기?" paling alami.', 'Shy but happy: "뭐야, 갑자기?" is most natural.', ['뭐야, 갑자기? ㅎㅎ', '네, 알겠습니다.', '저는 학생이에요.'])]),
  ep(12, 'Cemburu yang lucu', 'Cute jealousy', [
    ['otter', '그 사람이랑 왜 그렇게 친해?', 'Kenapa kamu akrab banget sama orang itu?', 'Why are you so close with that person?'],
    ['shiba', '그냥 회사 동료야.', 'Cuma rekan kerja kok.', 'Just a coworker.'],
    ['otter', '흥, 나보다 더 친한 것 같은데?', 'Hmph, kayaknya lebih akrab daripada sama aku?', 'Hmph, seems closer than with me?'],
    ['shiba', '에이, 질투해? 귀엽다.', 'Ih, cemburu ya? Lucu deh.', 'Aw, are you jealous? Cute.'],
  ], [ex('질투합니까?', '질투해?', 'Cemburu ya?', 'Jealous?'), ex('저 사람과 매우 친합니까?', '그 사람이랑 왜 그렇게 친해?', 'Kenapa akrab banget sama dia?', 'Why so close with them?', '-이랑 = dengan (santai), sama dengan -와/과', '-이랑 = with (casual), like -와/과')],
  [play('그 사람이랑 왜 그렇게 친해?', 'Tenangkan dan goda balik: "그냥 동료야. 질투해?"', 'Reassure and tease back: "그냥 동료야. 질투해?"', ['그냥 동료야. 질투해?', '네, 친합니다.', '어디에 있어요?'])]),
  ep(25, 'Ngambek lalu baikan', 'Sulking & making up', [
    ['otter', '왜 아무 말도 안 해?', 'Kenapa diam saja?', 'Why aren’t you saying anything?'],
    ['shiba', '말을 안 하니까 모르지!', 'Kamu nggak ngomong sih, mana aku tahu!', 'You never say anything, so how would I know!'],
    ['otter', '내가 잘못했어. 풀자.', 'Aku yang salah. Baikan yuk.', 'It was my fault. Let’s make up.'],
    ['shiba', '…알았어. 대신 떡볶이 사 줘.', '…Ya udah. Tapi traktir tteokbokki.', '…Fine. But buy me tteokbokki.'],
  ], [ex('제가 잘못했습니다.', '내가 잘못했어.', 'Aku yang salah.', 'My bad.'), ex('화해합시다.', '풀자.', 'Baikan yuk.', 'Let’s make up.', '풀다 = melepaskan; 화를 풀다 = meredakan marah', '풀다 = to untie; 화를 풀다 = to let go of anger')],
  [play('내가 잘못했어, 풀자.', 'Terima maaf dengan santai + sedikit syarat lucu.', 'Accept casually, with a cute condition.', ['알았어. 대신 떡볶이 사 줘.', '감사합니다. 안녕히 계세요.', '얼마예요?'])]),
  // 2. Slang
  ep(32, 'Reaksi kagum ala anak muda', 'Hype reactions', [
    ['rabbit', '나 이번 시험 만점 받았어!', 'Aku dapat nilai sempurna di ujian!', 'I got a perfect score on the test!'],
    ['magpie', '대박! 폼 미쳤다!', 'Gila! Keren banget!', 'No way! You’re on fire!'],
    ['rabbit', 'ㅋㅋ 레전드지?', 'Wkwk legend kan?', 'Haha, legendary, right?'],
  ], [ex('정말 놀랍습니다.', '대박!', 'Luar biasa! / Gila!', 'Amazing! / No way!'), ex('실력이 아주 좋습니다.', '폼 미쳤다!', 'Performanya gila (pujian)!', 'You’re killing it!', '미쳤다 di sini artinya positif.', '미쳤다 here is positive.')],
  [play('나 시험 만점 받았어!', 'Teman dapat kabar hebat → reaksi heboh.', 'Big news from a friend → hype it up.', ['대박! 폼 미쳤다!', '그래요? 안녕히 가세요.', '저는 회사원이에요.'])]),
  ep(41, 'Singkatan sehari-hari', 'Everyday abbreviations', [
    ['magpie', '점메추 좀!', 'Rekomendasi menu makan siang dong!', 'Lunch menu rec, please!'],
    ['rabbit', '김치찌개 어때?', 'Kimchi jjigae gimana?', 'How about kimchi stew?'],
    ['magpie', '좋아. 오늘부터 갓생 살 거야.', 'Oke. Mulai hari ini aku mau hidup produktif.', 'OK. From today I’m living my best life.'],
  ], [ex('점심 메뉴를 추천해 주세요.', '점메추!', 'Rekomendasi menu makan siang!', 'Lunch rec!'), ex('부지런하고 모범적인 삶', '갓생', 'hidup rajin & produktif', 'a productive, model life', '갓(God) + 인생', '갓 (God) + 인생 (life)')],
  [play('점메추 좀!', 'Teman minta rekomendasi makan siang → sebut menu.', 'A friend asks for a lunch idea → suggest one.', ['김치찌개 어때?', '점심시간이 없어요.', '추천해 주셔서 감사합니다.'])]),
  ep(55, 'Obrolan MBTI', 'MBTI talk', [
    ['rabbit', '어제 너무 슬펐어.', 'Kemarin aku sedih banget.', 'I was so sad yesterday.'],
    ['magpie', '왜? 원인을 분석해 보자.', 'Kenapa? Ayo kita analisis penyebabnya.', 'Why? Let’s analyse the cause.'],
    ['rabbit', '너 완전 T야? 그냥 위로해 줘!', 'Kamu T banget ya? Hibur aja dong!', 'You’re such a T! Just comfort me!'],
  ], [ex('저는 매우 내향적입니다.', '나 극 I야.', 'Aku introvert banget.', 'I’m super introverted.'), ex('공감을 잘 못하네요.', '너 T야?', 'Kamu kurang empati (logis banget) ya?', 'You’re so logical (not empathetic)!', 'T/F dari MBTI dipakai untuk menggoda.', 'MBTI T/F is used for teasing.')],
  [play('사람 많은 데 가면 어때?', 'Ungkapan gaul untuk introvert: "기 빨려" (energi terkuras).', 'Slang for introverts: "기 빨려" (it drains me).', ['나 극 I라서 기 빨려.', '사람이 많아요? 네, 있어요.', '기분이 좋아서 미쳤어요.'])]),
  // 3. Pasar
  ep(62, 'Bonus dari ajumma', 'A little extra from the ajumma', [
    ['ajumma', '학생, 이뻐서 하나 더 넣어줬어!', 'Dik, karena cantik/ganteng, ibu tambah satu!', 'Dear, you’re so cute, I put in an extra one!'],
    ['tiger', '와, 감사합니다!', 'Wah, terima kasih!', 'Wow, thank you!'],
    ['ajumma', '또 와~', 'Datang lagi ya~', 'Come again~'],
  ], [ex('하나를 추가로 드렸습니다.', '하나 더 넣어줬어!', 'Ibu tambah satu!', 'I threw in an extra!', '덤 = bonus gratis di pasar', '덤 = a free extra at the market'), ex('다시 방문해 주세요.', '또 와~', 'Datang lagi ya~', 'Come again~')],
  [play('하나 더 넣어줬어!', 'Dapat bonus → berterima kasih dan janji datang lagi.', 'Got an extra → thank them and promise to return.', ['와, 감사합니다! 또 올게요!', '아니요, 환불해 주세요.', '저는 학생이 아니에요.'])]),
  ep(74, 'Seni menawar', 'The art of haggling', [
    ['tiger', '아줌마, 이거 얼마예요?', 'Bu, ini berapa?', 'Ma’am, how much is this?'],
    ['ajumma', '만 원이야.', 'Sepuluh ribu won.', 'Ten thousand won.'],
    ['tiger', '좀 깎아주세요~ 단골 할게요!', 'Kurangi dong~ saya jadi langganan deh!', 'A little discount? I’ll be a regular!'],
    ['ajumma', '아이고, 그럼 구천 원만 줘.', 'Aduh, ya sudah sembilan ribu saja.', 'Oh my, fine, just give me nine thousand.'],
  ], [ex('할인해 주십시오.', '좀 깎아주세요~', 'Kurangi harganya dong~', 'Knock a bit off, please~'), ex('자주 오겠습니다.', '단골 할게요!', 'Saya jadi pelanggan tetap!', 'I’ll be a regular!')],
  [play('만 원이야.', 'Di pasar, menawar dengan manis itu biasa.', 'At the market, sweet haggling is normal.', ['좀 깎아주세요~ 단골 할게요!', '만 원입니까? 계산하겠습니다.', '이거 뭐예요?'])]),
  ep(88, 'Memuji rasa makanan', 'Praising the food', [
    ['tiger', '이 집 김치 끝내주네!', 'Kimchi di sini juara!', 'The kimchi here is amazing!'],
    ['shiba', '그렇지? 우리 엄마 레시피야.', 'Iya kan? Resep ibuku.', 'Right? It’s my mom’s recipe.'],
    ['tiger', '고기가 입에서 살살 녹는다!', 'Dagingnya meleleh di mulut!', 'The meat melts in my mouth!'],
  ], [ex('맛이 아주 좋습니다.', '끝내주네!', 'Juara! / Mantap!', 'Amazing!'), ex('고기가 부드럽습니다.', '입에서 살살 녹는다!', 'Meleleh di mulut!', 'It melts in your mouth!')],
  [play('맛이 어때?', 'Puji dengan ungkapan nyata.', 'Praise it like a local.', ['완전 끝내줘! 입에서 녹아!', '맛이 있습니다. 감사합니다.', '배가 아파요.'])]),
  // 4. Ibu
  ep(92, 'Omelan bangun pagi', 'The morning wake-up nag', [
    ['mom', '해가 중천에 떴다! 언제까지 잘 거야?', 'Matahari sudah tinggi! Mau tidur sampai kapan?', 'The sun’s high in the sky! How long will you sleep?'],
    ['tiger', '5분만 더…', 'Lima menit lagi…', 'Five more minutes…'],
    ['mom', '5분은 무슨! 당장 일어나!', 'Lima menit apaan! Bangun sekarang!', 'Five minutes my foot! Get up now!'],
  ], [ex('지금은 낮입니다.', '해가 중천에 떴다!', 'Matahari sudah tinggi!', 'The sun is high!', '중천 = tengah langit', '중천 = mid-sky'), ex('조금만 더 자겠습니다.', '5분만 더…', 'Lima menit lagi…', 'Five more minutes…')],
  [play('언제까지 잘 거야?', 'Jawaban klasik anak yang masih ngantuk.', 'The classic sleepy reply.', ['5분만 더요…', '저는 잠이 없어요.', '네, 해가 있어요.'])]),
  ep(105, 'Sudah makan belum?', 'Have you eaten?', [
    ['mom', '밥은 먹고 다니니?', 'Kamu makan dengan baik kan?', 'Are you eating properly?'],
    ['tiger', '네, 잘 먹어요.', 'Iya, makan kok.', 'Yes, I’m eating well.'],
    ['mom', '옷 따뜻하게 입고 다녀! 감기 걸린다.', 'Pakai baju yang hangat! Nanti kena flu.', 'Dress warmly! You’ll catch a cold.'],
  ], [ex('식사를 하십니까?', '밥은 먹고 다니니?', 'Makan dengan baik?', 'Eating properly?', 'Bukan pertanyaan biasa: tanda sayang.', 'Not just a question: it shows love.'), ex('따뜻한 옷을 입으세요.', '따뜻하게 입고 다녀!', 'Pakai yang hangat!', 'Dress warmly!')],
  [play('밥은 먹고 다니니?', 'Tenangkan ibu.', 'Reassure mom.', ['그럼요, 걱정 마세요!', '밥이 없어요.', '얼마예요?'])]),
  ep(118, 'Kamar berantakan', 'The messy room', [
    ['mom', '네 방이 돼지우리니? 당장 치워!', 'Kamarmu kandang babi ya? Bereskan sekarang!', 'Is your room a pigsty? Clean it now!'],
    ['tiger', '이따가 할게요…', 'Nanti saja…', 'I’ll do it later…'],
    ['mom', '이따가가 언제야!', '"Nanti" itu kapan!', 'When is "later"?!'],
  ], [ex('방이 매우 지저분합니다.', '방이 돼지우리니?', 'Kamarnya kandang babi?', 'Is it a pigsty?'), ex('나중에 하겠습니다.', '이따가 할게요.', 'Nanti saja.', 'Later.')],
  [play('당장 치워!', 'Jawaban yang menyelamatkanmu dari omelan panjang.', 'The reply that saves you from a long lecture.', ['네, 지금 치울게요!', '돼지가 좋아요.', '방이 어디에 있어요?'])]),
  // 5. Ayah
  ep(123, 'Kisah masa jaya ayah', 'Dad’s glory days', [
    ['dad', '라떼는 말이야~ 아빠 젊은 시절엔 인기가 많았어.', 'Zaman ayah dulu~ ayah populer sekali waktu muda.', 'Back in my day~ I was very popular when I was young.'],
    ['bear', '또 시작이다…', 'Mulai lagi deh…', 'Here we go again…'],
    ['dad', '진짜야! 동네에서 제일 잘생겼었어.', 'Beneran! Ayah paling ganteng sekampung.', 'It’s true! I was the most handsome in the neighbourhood.'],
  ], [ex('제가 젊었을 때는…', '라떼는 말이야~', 'Zaman aku dulu…', 'Back in my day…', '라떼 = plesetan 나 때 (zamanku)', '라떼 = a pun on 나 때 (my time)'), ex('다시 시작했습니다.', '또 시작이다…', 'Mulai lagi deh…', 'Here we go again…')],
  [play('라떼는 말이야~', 'Godain ayah dengan santai.', 'Tease dad gently.', ['아빠, 또 시작이에요? ㅋㅋ', '라떼 한 잔 주세요.', '말이 어디에 있어요?'])]),
  ep(136, 'Ayah dan jalan pintas', 'Dad and the shortcut', [
    ['dad', '내비게이션 끄고 아빠만 믿어! 여기가 지름길이야.', 'Matikan navigasi, percaya sama ayah! Ini jalan pintas.', 'Turn off the GPS and trust me! This is a shortcut.'],
    ['bear', '아빠, 길 막히는데요?', 'Yah, jalannya macet lho?', 'Dad, the road is jammed?'],
    ['dad', '…원래 이 시간엔 안 막혀.', '…Biasanya jam segini nggak macet.', '…It’s usually not jammed at this time.'],
  ], [ex('저를 믿으십시오.', '아빠만 믿어!', 'Percaya saja sama ayah!', 'Just trust your dad!'), ex('빠른 길', '지름길', 'jalan pintas', 'shortcut')],
  [play('아빠만 믿어!', 'Hormat tapi tetap aman.', 'Respectful, but play it safe.', ['그래도 내비는 켜 둘게요 ㅎㅎ', '아빠는 회사원이에요.', '내비가 몇 시예요?'])]),
  ep(149, 'Lelucon bapak-bapak', 'Dad jokes', [
    ['dad', '왕이 넘어지면 뭔지 알아?', 'Tahu nggak, raja jatuh itu apa?', 'Know what you call a king who falls over?'],
    ['bear', '뭔데요?', 'Apa?', 'What?'],
    ['dad', '킹콩! 하하하!', 'King Kong! Hahaha!', 'King Kong! Hahaha!'],
    ['bear', '아빠… 그건 아재 개그예요.', 'Ayah… itu lelucon bapak-bapak.', 'Dad… that’s a dad joke.'],
  ], [ex('재미없는 농담', '아재 개그', 'lelucon garing ala bapak-bapak', 'a corny dad joke', '킹(king) + 콩(bunyi jatuh "kong")', 'king + 콩 (the "thud" sound)')],
  [play('왕이 넘어지면 뭔지 알아?', 'Ikuti alur lelucon: tanya balik.', 'Play along: ask back.', ['뭔데요?', '왕이 어디에 있어요?', '넘어지면 병원에 가세요.'])]),
  // 6. Bertengkar
  ep(154, 'Terlambat lagi', 'Late again', [
    ['magpie', '야, 너 지금 몇 시야?', 'Woi, kamu tahu sekarang jam berapa?', 'Hey, do you know what time it is?'],
    ['tiger', '미안, 버스를 놓쳤어.', 'Maaf, aku ketinggalan bus.', 'Sorry, I missed the bus.'],
    ['magpie', '매번 늦으면 어떡해!', 'Kalau telat terus gimana!', 'How can you be late every time!'],
  ], [ex('시간이 늦었습니다.', '너 지금 몇 시야?', 'Sekarang jam berapa?! (= kamu telat!)', 'Do you know the time?! (= you’re late!)', 'Bukan benar-benar tanya jam.', 'Not really asking the time.'), ex('항상 늦으면 곤란합니다.', '매번 늦으면 어떡해!', 'Kalau telat terus gimana!', 'You can’t be late every time!')],
  [play('너 지금 몇 시야?', 'Ini teguran, bukan tanya jam → minta maaf.', 'It’s a scolding, not a time check → apologise.', ['미안, 버스를 놓쳤어.', '지금 세 시예요.', '시계가 없어요.'])]),
  ep(168, 'Salah paham', 'A misunderstanding', [
    ['tiger', '내 말은 그게 아니잖아!', 'Bukan itu maksudku!', 'That’s not what I meant!'],
    ['magpie', '그럼 무슨 뜻인데?', 'Terus maksudnya apa?', 'Then what did you mean?'],
    ['tiger', '끝까지 들어봐.', 'Dengarkan sampai selesai.', 'Hear me out.'],
  ], [ex('그런 의미가 아닙니다.', '내 말은 그게 아니잖아!', 'Bukan itu maksudku!', 'That’s not what I meant!'), ex('끝까지 들어 주십시오.', '끝까지 들어봐.', 'Dengar sampai selesai.', 'Hear me out.')],
  [play('그럼 무슨 뜻인데?', 'Minta kesempatan menjelaskan.', 'Ask for a chance to explain.', ['끝까지 들어봐.', '뜻이 없어요.', '네, 맞습니다.'])]),
  ep(179, 'Minta maaf ala santai', 'A cool apology', [
    ['magpie', '아까는 내가 너무 예민했어.', 'Tadi aku terlalu sensitif.', 'I was too touchy earlier.'],
    ['tiger', '나도 미안해.', 'Aku juga minta maaf.', 'I’m sorry too.'],
    ['magpie', '치킨 시킬까?', 'Pesan ayam goreng yuk?', 'Shall we order chicken?'],
    ['tiger', '콜!', 'Setuju!', 'Deal!'],
  ], [ex('제가 지나치게 민감했습니다.', '내가 너무 예민했어.', 'Aku terlalu sensitif.', 'I was too touchy.'), ex('좋습니다, 찬성합니다.', '콜!', 'Setuju! / Gas!', 'Deal!')],
  [play('치킨 시킬까?', 'Ajakan baikan → terima dengan semangat.', 'A make-up offer → accept with energy.', ['콜!', '치킨이 어디에 있어요?', '아니요, 저는 학생이에요.'])]),
  // 7. Transportasi
  ep(185, 'Ngobrol dengan sopir taksi', 'Small talk with a taxi driver', [
    ['driver', '어디로 모실까요?', 'Mau diantar ke mana?', 'Where can I take you?'],
    ['otter', '서울역이요. 저 앞 사거리에서 세워주세요.', 'Stasiun Seoul. Tolong berhenti di perempatan depan.', 'Seoul Station. Please stop at the intersection ahead.'],
    ['driver', '네, 알겠습니다.', 'Baik.', 'Sure.'],
  ], [ex('어디로 가십니까?', '어디로 모실까요?', 'Mau ke mana? (sangat sopan)', 'Where to? (very polite)'), ex('차를 멈추십시오.', '세워주세요.', 'Tolong berhenti.', 'Please stop here.')],
  [play('어디로 모실까요?', 'Sebut tujuan dengan singkat + 이요.', 'Name the destination briefly + 이요.', ['서울역이요.', '네, 모셔요.', '택시가 좋아요.'])]),
  ep(197, 'Naik kereta salah arah', 'Wrong direction on the subway', [
    ['tiger', '어? 반대편이네!', 'Lho? Arahnya kebalik!', 'Huh? It’s the wrong way!'],
    ['rabbit', '다음 역에서 내려서 건너가자.', 'Turun di stasiun berikutnya, lalu pindah ke seberang.', 'Let’s get off at the next stop and cross over.'],
    ['tiger', '아, 망했다…', 'Aduh, kacau…', 'Oh no, I messed up…'],
  ], [ex('반대 방향입니다.', '반대편이네!', 'Arahnya kebalik!', 'Wrong side!'), ex('실패했습니다.', '망했다…', 'Kacau / gagal total…', 'I’m doomed…')],
  [play('어? 반대 방향이야!', 'Beri solusi.', 'Offer a fix.', ['다음 역에서 내려서 갈아타자.', '반대가 좋아요.', '지하철이 없어요.'])]),
  ep(208, 'Barang ketinggalan di kereta', 'Lost property on the subway', [
    ['otter', '지하철에 가방을 두고 내렸어요.', 'Tas saya ketinggalan di kereta.', 'I left my bag on the subway.'],
    ['rabbit', '몇 호선, 몇 시쯤 내리셨어요?', 'Jalur berapa, turun sekitar jam berapa?', 'Which line, and about what time did you get off?'],
    ['otter', '2호선, 3시쯤이요.', 'Jalur 2, sekitar jam 3.', 'Line 2, around 3.'],
  ], [ex('가방을 잃어버렸습니다.', '가방을 두고 내렸어요.', 'Tasnya ketinggalan waktu turun.', 'I left my bag when I got off.'), ex('분실물 보관소', '분실물 센터', 'pusat barang hilang', 'lost & found')],
  [play('어떤 가방이에요?', 'Jelaskan barangnya.', 'Describe the item.', ['검은색 백팩이에요.', '가방이 좋아요.', '3시예요.'])]),
  // 8. Rumah sakit
  ep(214, 'Gejala flu di klinik', 'Cold symptoms at the clinic', [
    ['doctor', '어디가 불편하세요?', 'Apa keluhannya?', 'What seems to be the problem?'],
    ['otter', '목이 칼칼하고 으슬으슬 몸살 기운이 있어요.', 'Tenggorokan gatal dan badan meriang.', 'My throat is scratchy and I feel achy and chilly.'],
    ['doctor', '열도 좀 있네요.', 'Ada sedikit demam juga.', 'You have a slight fever too.'],
  ], [ex('목이 아픕니다.', '목이 칼칼해요.', 'Tenggorokan gatal/serak.', 'My throat is scratchy.'), ex('춥고 몸이 아픕니다.', '으슬으슬 몸살 기운이 있어요.', 'Meriang, badan pegal-pegal.', 'I feel achy and shivery.')],
  [play('어디가 불편하세요?', 'Jelaskan gejala dengan ungkapan nyata.', 'Describe symptoms like a local.', ['목이 칼칼하고 몸살 기운이 있어요.', '네, 편해요.', '약국이 어디예요?'])]),
  ep(226, 'Gigi ngilu & kaki keseleo', 'Toothache & a sprained ankle', [
    ['otter', '어금니가 시려요.', 'Geraham saya ngilu.', 'My molar is sensitive.'],
    ['doctor', '찬 거 드실 때 그래요?', 'Kalau makan yang dingin begitu?', 'Does it happen with cold things?'],
    ['otter', '네. 그리고 발목도 삐끗했어요.', 'Ya. Dan pergelangan kaki saya juga keseleo.', 'Yes. And I twisted my ankle too.'],
  ], [ex('이가 아픕니다.', '이가 시려요.', 'Gigi ngilu.', 'My tooth is sensitive.'), ex('발목을 다쳤습니다.', '발목을 삐끗했어요.', 'Kaki keseleo.', 'I twisted my ankle.')],
  [play('어디가 아파요?', 'Sebut bagian dan keluhannya.', 'Say where and what.', ['발목을 삐끗했어요.', '아파요가 없어요.', '발목이 예뻐요.'])]),
  ep(238, 'Aturan minum obat', 'How to take your medicine', [
    ['doctor', '식후 30분에 하루 세 번 드세요.', 'Diminum 30 menit setelah makan, tiga kali sehari.', 'Take it three times a day, 30 minutes after meals.'],
    ['otter', '졸린 약이에요?', 'Obatnya bikin ngantuk?', 'Does it make you drowsy?'],
    ['doctor', '네, 운전은 조심하세요.', 'Ya, hati-hati kalau menyetir.', 'Yes, be careful driving.'],
  ], [ex('식사 후', '식후', 'setelah makan', 'after meals'), ex('하루에 세 번 복용하십시오.', '하루 세 번 드세요.', 'Diminum 3x sehari.', 'Take it 3 times a day.')],
  [play('하루 세 번 드세요.', 'Pastikan aturan minumnya.', 'Double-check the instructions.', ['식후에 먹으면 되죠?', '세 번 주세요. 얼마예요?', '저는 약사예요.'])]),
  // 9. Hewan peliharaan
  ep(243, 'Memuji anjing saat jalan-jalan', 'Complimenting a dog on a walk', [
    ['rabbit', '어머, 얘 몇 살이에요? 너무 순하고 예쁘다!', 'Ya ampun, ini umur berapa? Jinak dan cantik banget!', 'Oh my, how old is this one? So gentle and pretty!'],
    ['shiba', '세 살이에요. 이름은 콩이에요.', 'Tiga tahun. Namanya Kong.', 'Three. His name is Kong.'],
    ['rabbit', '콩아, 안녕~', 'Halo, Kong~', 'Hi, Kong~'],
  ], [ex('이 개는 몇 살입니까?', '얘 몇 살이에요?', 'Ini umur berapa?', 'How old is this one?', '얘 = anak ini (dipakai juga untuk hewan)', '얘 = this one (also for pets)'), ex('성격이 온순합니다.', '너무 순하다!', 'Jinak banget!', 'So gentle!')],
  [play('얘 몇 살이에요?', 'Jawab umur + nama hewan.', 'Give the age + the pet’s name.', ['세 살이에요. 이름은 콩이에요.', '저는 스무 살이에요.', '강아지가 없어요.'])]),
  ep(256, 'Istilah "babu kucing"', 'Cat-owner slang', [
    ['shiba', '우리 집 냥이가 꾹꾹이를 해줬어요.', 'Kucingku memijat-mijat aku pakai kakinya.', 'My cat made biscuits on me.'],
    ['rabbit', '와, 완전 행복했겠다!', 'Wah, pasti bahagia banget!', 'Aww, you must’ve been so happy!'],
    ['shiba', '이제 츄르 줄 시간!', 'Sekarang waktunya kasih churu!', 'Now it’s churu time!'],
  ], [ex('고양이', '냥이', 'kucing (imut)', 'kitty'), ex('고양이 주인', '집사', '"babu" kucing (pemilik)', 'cat "butler" (owner)', '꾹꾹이 = kucing menekan-nekan dengan kaki depan', '꾹꾹이 = kneading with front paws')],
  [play('냥이가 꾹꾹이를 해줬어요.', 'Ikut senang!', 'Share the joy!', ['와, 행복했겠다!', '꾹꾹이가 얼마예요?', '고양이를 싫어해요.'])]),
  ep(269, 'Ke dokter hewan', 'At the vet', [
    ['doctor', '어떻게 오셨어요?', 'Ada keperluan apa?', 'How can I help you?'],
    ['shiba', '예방접종 맞히러 왔어요.', 'Mau vaksin (anjing saya).', 'I’m here for vaccinations.'],
    ['doctor', '보호자분 성함이 어떻게 되세요?', 'Nama pemiliknya siapa?', 'What’s the owner’s name?'],
  ], [ex('무슨 일로 오셨습니까?', '어떻게 오셨어요?', 'Ada perlu apa? (bukan "naik apa")', 'What brings you here? (not "how did you travel")'), ex('주사를 놓아 주세요.', '예방접종 맞히러 왔어요.', 'Datang untuk vaksin.', 'Here for shots.')],
  [play('어떻게 오셨어요?', '"어떻게 오셨어요?" = ada keperluan apa, bukan naik apa!', '"어떻게 오셨어요?" = what brings you here, not how you travelled!', ['예방접종 맞히러 왔어요.', '버스 타고 왔어요.', '강아지예요.'])]),
  // 10. Kantor
  ep(275, 'Budaya hoesik', 'Company dinner culture', [
    ['bear', '오늘 회식은 법카로 쏜다!', 'Makan malam kantor hari ini dibayar kartu perusahaan!', 'Tonight’s dinner is on the company card!'],
    ['tiger', '와, 부장님 최고!', 'Wah, Pak manajer terbaik!', 'Wow, best manager ever!'],
    ['bear', '원샷!', 'Habiskan sekali teguk!', 'Bottoms up!'],
    ['tiger', '적당히 마셔요~', 'Minumnya secukupnya ya~', 'Don’t overdo it~'],
  ], [ex('법인 카드', '법카', 'kartu kredit perusahaan', 'company card'), ex('제가 사겠습니다.', '쏜다!', 'Aku traktir!', 'It’s on me!', '쏘다 = menembak → di sini "mentraktir"', '쏘다 = shoot → here "to treat"')],
  [play('오늘은 내가 쏜다!', '쏜다 = mentraktir, bukan menembak!', '쏜다 = treat, not shoot!', ['와, 잘 먹겠습니다!', '쏘지 마세요, 위험해요!', '법카가 뭐예요?'])]),
  ep(288, 'Meminta dengan sopan', 'Asking politely', [
    ['tiger', '죄송한데 이 부분 한 번만 다시 확인해 주실 수 있을까요?', 'Maaf, bisakah bagian ini dicek sekali lagi?', 'Sorry, could you check this part once more?'],
    ['bear', '아, 네. 바로 볼게요.', 'Oh, ya. Saya lihat sekarang.', 'Oh, sure. I’ll look right away.'],
  ], [ex('다시 확인하세요.', '다시 확인해 주실 수 있을까요?', 'Bisakah dicek lagi?', 'Could you check again?', 'Permintaan sebagai pertanyaan = jauh lebih sopan.', 'A request as a question = far more polite.')],
  [play('이거 오늘까지 가능해요?', 'Tolak halus + tawarkan alternatif.', 'Decline softly + offer an alternative.', ['죄송한데 내일 오전까지 가능할까요?', '아니요. 싫어요.', '오늘은 금요일이에요.'])]),
  ep(299, 'Pamit pulang kerja', 'Leaving work for the weekend', [
    ['tiger', '먼저 들어가 보겠습니다!', 'Saya pamit duluan!', 'I’ll head off first!'],
    ['bear', '네, 수고했어요. 주말 잘 보내요.', 'Ya, terima kasih kerja kerasnya. Selamat berakhir pekan.', 'Sure, good work today. Have a nice weekend.'],
    ['tiger', '월요일에 뵙겠습니다!', 'Sampai jumpa hari Senin!', 'See you on Monday!'],
  ], [ex('먼저 퇴근하겠습니다.', '먼저 들어가 보겠습니다!', 'Saya pamit duluan!', 'I’ll head off first!'), ex('고생하셨습니다.', '수고했어요.', 'Terima kasih atas kerja kerasnya.', 'Good work today.')],
  [play('수고했어요!', 'Balas salam pulang dengan sopan.', 'Reply politely as you leave.', ['먼저 들어가 보겠습니다!', '수고가 뭐예요?', '안녕하세요!'])]),
];

export const episode = (no: number) => EPISODES.find((e) => e.no === no);
/** Episode contoh gratis (bisa dicoba sebelum bagiannya terbuka): episode pertama tiap kategori. */
export const PREVIEW = new Set(CATEGORIES.map((c) => EPISODES.find((e) => e.no >= c.from && e.no <= c.to)?.no).filter((x): x is number => !!x));
