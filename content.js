// Jalan Korea – course content and UI text (English / Bahasa Indonesia)
window.T = {
  en: {
    tagline: "Learn Korean from zero.\nPass TOPIK step by step.",
    start: "Get started", haveAcc: "I already started",
    q_lang: "Which language should I explain things in?",
    q_level: "How much Korean do you know?",
    q_time: "When will you study?",
    cont: "Continue",
    levels: [
      ["I don't know Korean", "Start from the alphabet"],
      ["I can read Hangul", "I know the letters"],
      ["TOPIK I", "Prepare for levels 1–2"],
      ["TOPIK II", "Prepare for levels 3–6"]
    ],
    times: [["Morning", "before work or on the bus"], ["Lunch break", "a quick lesson"], ["Night", "after dinner"], ["Anytime", "whenever I'm free"]],
    planTitle: "Your learning plan",
    planBasic: "We'll start with Hangul, the Korean alphabet. In a few days you'll read your first words.",
    planTopik: "We'll start with TOPIK-style reading and listening practice. You can review the basics anytime.",
    guideHi: "Hi! I'm Dol, your stepping-stone teacher. Let's walk the road to Korea together.",
    home: "Home", courses: "Courses", me: "Me",
    recommended: "Recommended", level: "LEVEL",
    continueCourse: "Continue course", startCourse: "Start",
    nextLesson: "Next lesson", allDone: "All lessons done!",
    soon: "Soon", locked: "Finish the lesson before to unlock this.",
    check: "Check", next: "Continue",
    right: ["Great job!", "Correct!", "Perfect!", "You got it!"],
    wrong: "Not quite.", answerIs: "Answer:",
    askTutor: "Ask Dol why",
    tutorTitle: "Dol the tutor", tutorPh: "Ask anything about this question…",
    quick: ["Explain more simply", "Give me an example", "How do I remember it?"],
    send: "Send",
    tutorOffline: "I can't reach my AI brain right now, but here's the key idea again:",
    lessonDone: "Lesson complete!", xpEarned: "XP earned", streak: "Day streak",
    keepGoing: "Keep going", backHome: "Back to home",
    listen: "Tap to listen", pickSound: "What sound does this make?", pickMeaning: "What does this mean?",
    pickHeard: "Which one did you hear?", buildIt: "Make this in Korean:", readQ: "Read and answer",
    meTitle: "My progress", lessonsDone: "Lessons done", reset: "Start over",
    crew: "Your neighbourhood crew", crewSub: "You'll meet them in conversation lessons.",
    crewNames: ["Convenience tiger", "Delivery magpie", "Office bear", "Street stall shiba", "Subway rabbit", "Café otter"],
    lang: "EN"
  },
  id: {
    tagline: "Belajar bahasa Korea dari nol.\nLulus TOPIK langkah demi langkah.",
    start: "Mulai", haveAcc: "Saya sudah mulai",
    q_lang: "Saya jelaskan dalam bahasa apa?",
    q_level: "Seberapa bisa bahasa Korea kamu?",
    q_time: "Kapan kamu akan belajar?",
    cont: "Lanjut",
    levels: [
      ["Belum bisa sama sekali", "Mulai dari huruf"],
      ["Bisa baca Hangul", "Sudah tahu hurufnya"],
      ["TOPIK I", "Persiapan level 1–2"],
      ["TOPIK II", "Persiapan level 3–6"]
    ],
    times: [["Pagi", "sebelum kerja atau di bus"], ["Istirahat siang", "pelajaran singkat"], ["Malam", "setelah makan malam"], ["Kapan saja", "saat ada waktu"]],
    planTitle: "Rencana belajarmu",
    planBasic: "Kita mulai dari Hangul, huruf Korea. Dalam beberapa hari kamu sudah bisa membaca kata pertamamu.",
    planTopik: "Kita mulai dengan latihan membaca dan mendengar gaya TOPIK. Dasar-dasarnya bisa diulang kapan saja.",
    guideHi: "Halo! Aku Dol, guru batu loncatanmu. Ayo jalan bersama menuju Korea.",
    home: "Beranda", courses: "Kursus", me: "Saya",
    recommended: "Disarankan", level: "LEVEL",
    continueCourse: "Lanjutkan kursus", startCourse: "Mulai",
    nextLesson: "Pelajaran berikutnya", allDone: "Semua pelajaran selesai!",
    soon: "Segera", locked: "Selesaikan pelajaran sebelumnya untuk membuka ini.",
    check: "Periksa", next: "Lanjut",
    right: ["Bagus sekali!", "Benar!", "Sempurna!", "Tepat!"],
    wrong: "Belum tepat.", answerIs: "Jawaban:",
    askTutor: "Tanya Dol kenapa",
    tutorTitle: "Guru Dol", tutorPh: "Tanya apa saja tentang soal ini…",
    quick: ["Jelaskan lebih sederhana", "Beri contoh", "Bagaimana cara mengingatnya?"],
    send: "Kirim",
    tutorOffline: "Aku belum bisa terhubung ke AI sekarang, tapi ini intinya sekali lagi:",
    lessonDone: "Pelajaran selesai!", xpEarned: "XP didapat", streak: "Hari beruntun",
    keepGoing: "Lanjut belajar", backHome: "Kembali ke beranda",
    listen: "Ketuk untuk mendengar", pickSound: "Bunyinya apa?", pickMeaning: "Artinya apa?",
    pickHeard: "Mana yang kamu dengar?", buildIt: "Buat dalam bahasa Korea:", readQ: "Baca dan jawab",
    meTitle: "Kemajuanku", lessonsDone: "Pelajaran selesai", reset: "Mulai dari awal",
    crew: "Teman-teman di lingkunganmu", crewSub: "Kamu akan bertemu mereka di pelajaran percakapan.",
    crewNames: ["Harimau minimarket", "Murai pengantar", "Beruang kantor", "Shiba warung tenda", "Kelinci kereta", "Berang-berang kafe"],
    lang: "ID"
  }
};

// q types: pick (show Korean, choose sound/meaning), listen (TTS, choose Korean),
// build (tap tiles to make Korean), read (TOPIK-style reading)
// x = explanation {en,id} used as the tutor's first answer
window.COURSES = [
  {
    id: "hangul", cover: "course_hangul", level: 1,
    title: { en: "Hangul Basics", id: "Dasar Hangul" },
    units: [
      {
        title: { en: "Unit 1 · Simple vowels", id: "Unit 1 · Vokal dasar" }, img: "guide_teacher",
        sub: { en: "ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ", id: "ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ" },
        nodes: [
          { id: "h1", type: "lesson", title: { en: "ㅏ ㅓ ㅗ", id: "ㅏ ㅓ ㅗ" }, qs: [
            { t: "pick", ko: "아", ask: "pickSound", opts: ["a", "eo", "o"], a: 0, x: { en: "아 = ㅇ + ㅏ. The circle ㅇ is silent at the start of a syllable, so 아 sounds just like 'a' in 'father'. The short line points right →.", id: "아 = ㅇ + ㅏ. Lingkaran ㅇ tidak berbunyi di awal suku kata, jadi 아 dibaca 'a'. Garis pendeknya menunjuk ke kanan →." } },
            { t: "pick", ko: "어", ask: "pickSound", opts: ["o", "eo", "a"], a: 1, x: { en: "어 sounds like 'u' in 'up' (open your mouth more than 'o'). The short line points left ←, the opposite of 아.", id: "어 dibaca seperti 'eo' – mulut lebih terbuka dari 'o'. Garis pendeknya ke kiri ←, kebalikan dari 아." } },
            { t: "pick", ko: "오", ask: "pickSound", opts: ["eo", "u", "o"], a: 2, x: { en: "오 sounds like 'o' with rounded lips. The short line points up ↑.", id: "오 dibaca 'o' dengan bibir bulat. Garis pendeknya ke atas ↑." } },
            { t: "listen", say: "아", ask: "pickHeard", opts: ["아", "어", "오"], a: 0, x: { en: "You heard 아 (a) – the clearest, most open vowel.", id: "Yang kamu dengar 아 (a) – vokal paling terbuka." } },
            { t: "listen", say: "오", ask: "pickHeard", opts: ["어", "오", "아"], a: 1, x: { en: "You heard 오 (o) – lips are rounded. 어 sounds similar but the lips stay relaxed.", id: "Yang kamu dengar 오 (o) – bibir bulat. 어 mirip, tapi bibirnya santai." } }
          ]},
          { id: "h2", type: "lesson", title: { en: "ㅜ ㅡ ㅣ", id: "ㅜ ㅡ ㅣ" }, qs: [
            { t: "pick", ko: "우", ask: "pickSound", opts: ["u", "o", "i"], a: 0, x: { en: "우 sounds like 'oo' in 'moon'. The short line points down ↓ – the opposite of 오.", id: "우 dibaca 'u'. Garis pendeknya ke bawah ↓ – kebalikan dari 오." } },
            { t: "pick", ko: "으", ask: "pickSound", opts: ["i", "eu", "u"], a: 1, x: { en: "으 (eu) has no English twin: smile slightly and say 'u' without rounding your lips. It's one flat line ―.", id: "으 (eu) tidak ada di bahasa Indonesia: tersenyum sedikit lalu ucapkan 'u' tanpa membulatkan bibir. Bentuknya satu garis datar ―." } },
            { t: "pick", ko: "이", ask: "pickSound", opts: ["eu", "a", "i"], a: 2, x: { en: "이 sounds like 'ee' in 'see'. It's one standing line |.", id: "이 dibaca 'i'. Bentuknya satu garis berdiri |." } },
            { t: "listen", say: "우", ask: "pickHeard", opts: ["으", "우", "이"], a: 1, x: { en: "You heard 우 (u). For 으 the lips stay flat; for 우 they're rounded.", id: "Yang kamu dengar 우 (u). Untuk 으 bibir datar; untuk 우 bibir bulat." } },
            { t: "build", mean: { en: "child", id: "anak" }, tiles: ["아", "이", "오", "우"], a: ["아", "이"], x: { en: "아이 = child. Just put 아 (a) and 이 (i) together: 'a-i'.", id: "아이 = anak. Gabungkan 아 (a) dan 이 (i): 'a-i'." } }
          ]},
          { id: "h3", type: "review", title: { en: "Vowel review", id: "Ulang vokal" }, qs: [
            { t: "listen", say: "이", ask: "pickHeard", opts: ["이", "으", "아"], a: 0, x: { en: "이 (i) – a standing line.", id: "이 (i) – garis berdiri." } },
            { t: "pick", ko: "오이", ask: "pickMeaning", opts: ["cucumber|mentimun", "child|anak", "milk|susu"], a: 0, x: { en: "오이 (o-i) means cucumber. Read each block: 오 + 이.", id: "오이 (o-i) artinya mentimun. Baca per blok: 오 + 이." } },
            { t: "listen", say: "어", ask: "pickHeard", opts: ["오", "우", "어"], a: 2, x: { en: "어 (eo) – mouth open, lips relaxed.", id: "어 (eo) – mulut terbuka, bibir santai." } },
            { t: "build", mean: { en: "cucumber", id: "mentimun" }, tiles: ["이", "오", "어", "으"], a: ["오", "이"], x: { en: "오이 = 오 (o) + 이 (i).", id: "오이 = 오 (o) + 이 (i)." } }
          ]}
        ]
      },
      {
        title: { en: "Unit 2 · First consonants", id: "Unit 2 · Konsonan pertama" }, img: "tiger",
        sub: { en: "ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ", id: "ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ" },
        nodes: [
          { id: "h4", type: "lesson", title: { en: "ㄱ ㄴ ㄷ", id: "ㄱ ㄴ ㄷ" }, qs: [
            { t: "pick", ko: "가", ask: "pickSound", opts: ["na", "ga", "da"], a: 1, x: { en: "ㄱ is a 'g/k' sound. Its shape is like the back of your tongue touching the roof of your mouth. ㄱ + ㅏ = 가 (ga).", id: "ㄱ berbunyi 'g/k'. Bentuknya seperti pangkal lidah menyentuh langit-langit. ㄱ + ㅏ = 가 (ga)." } },
            { t: "pick", ko: "나", ask: "pickSound", opts: ["na", "ra", "ma"], a: 0, x: { en: "ㄴ is 'n' – the tip of your tongue touches behind your teeth. ㄴ + ㅏ = 나 (na). 나 also means 'I/me'!", id: "ㄴ berbunyi 'n' – ujung lidah menyentuh belakang gigi. ㄴ + ㅏ = 나 (na). 나 juga berarti 'aku'!" } },
            { t: "pick", ko: "다", ask: "pickSound", opts: ["ga", "ba", "da"], a: 2, x: { en: "ㄷ is 'd/t'. It looks like ㄴ with a lid on top. ㄷ + ㅏ = 다 (da).", id: "ㄷ berbunyi 'd/t'. Bentuknya seperti ㄴ dengan tutup di atas. ㄷ + ㅏ = 다 (da)." } },
            { t: "listen", say: "나", ask: "pickHeard", opts: ["다", "나", "가"], a: 1, x: { en: "You heard 나 (na).", id: "Yang kamu dengar 나 (na)." } },
            { t: "build", mean: { en: "I / me", id: "aku" }, tiles: ["나", "다", "가"], a: ["나"], x: { en: "나 (na) = I / me (casual).", id: "나 (na) = aku (santai)." } }
          ]},
          { id: "h5", type: "lesson", title: { en: "ㄹ ㅁ ㅂ", id: "ㄹ ㅁ ㅂ" }, qs: [
            { t: "pick", ko: "라", ask: "pickSound", opts: ["ra", "ma", "ba"], a: 0, x: { en: "ㄹ is between 'r' and 'l'. At the start it's a light 'r'. ㄹ + ㅏ = 라 (ra).", id: "ㄹ antara 'r' dan 'l'. Di awal dibaca 'r' ringan. ㄹ + ㅏ = 라 (ra)." } },
            { t: "pick", ko: "마", ask: "pickSound", opts: ["ba", "ma", "na"], a: 1, x: { en: "ㅁ is 'm' – a closed square like closed lips. ㅁ + ㅏ = 마 (ma).", id: "ㅁ berbunyi 'm' – kotak tertutup seperti bibir tertutup. ㅁ + ㅏ = 마 (ma)." } },
            { t: "pick", ko: "바", ask: "pickSound", opts: ["da", "ra", "ba"], a: 2, x: { en: "ㅂ is 'b/p' – like ㅁ with two little ears. ㅂ + ㅏ = 바 (ba).", id: "ㅂ berbunyi 'b/p' – seperti ㅁ dengan dua telinga kecil. ㅂ + ㅏ = 바 (ba)." } },
            { t: "pick", ko: "나무", ask: "pickMeaning", opts: ["tree|pohon", "sea|laut", "pig|babi"], a: 0, x: { en: "나무 (na-mu) = tree. 나 + 무.", id: "나무 (na-mu) = pohon. 나 + 무." } },
            { t: "build", mean: { en: "sea", id: "laut" }, tiles: ["다", "바", "나", "마"], a: ["바", "다"], x: { en: "바다 (ba-da) = sea.", id: "바다 (ba-da) = laut." } }
          ]},
          { id: "h6", type: "review", title: { en: "Consonant review", id: "Ulang konsonan" }, qs: [
            { t: "listen", say: "바다", ask: "pickHeard", opts: ["나무", "바다", "가다"], a: 1, x: { en: "바다 (ba-da) = sea.", id: "바다 (ba-da) = laut." } },
            { t: "pick", ko: "어머니", ask: "pickMeaning", opts: ["mother|ibu", "father|ayah", "friend|teman"], a: 0, x: { en: "어머니 (eo-meo-ni) = mother. 어 + 머 + 니.", id: "어머니 (eo-meo-ni) = ibu. 어 + 머 + 니." } },
            { t: "listen", say: "나무", ask: "pickHeard", opts: ["나무", "너무", "나라"], a: 0, x: { en: "나무 (na-mu) = tree. 너무 means 'too much' – listen for ㅏ vs ㅓ.", id: "나무 (na-mu) = pohon. 너무 artinya 'terlalu' – dengarkan beda ㅏ dan ㅓ." } }
          ]},
          { id: "h7", type: "exam", title: { en: "Checkpoint", id: "Ujian kecil" }, qs: [
            { t: "pick", ko: "가다", ask: "pickMeaning", opts: ["to go|pergi", "to come|datang", "to eat|makan"], a: 0, x: { en: "가다 (ga-da) = to go. Verbs in the dictionary end in 다.", id: "가다 (ga-da) = pergi. Kata kerja dasar berakhiran 다." } },
            { t: "listen", say: "우리", ask: "pickHeard", opts: ["우리", "오리", "아이"], a: 0, x: { en: "우리 (u-ri) = we / our.", id: "우리 (u-ri) = kami / kita." } },
            { t: "build", mean: { en: "mother", id: "ibu" }, tiles: ["니", "머", "어", "나"], a: ["어", "머", "니"], x: { en: "어머니 = 어 + 머 + 니.", id: "어머니 = 어 + 머 + 니." } }
          ]}
        ]
      },
      {
        title: { en: "Unit 3 · At the convenience store", id: "Unit 3 · Di minimarket" }, img: "tiger",
        sub: { en: "With the convenience tiger", id: "Bersama harimau minimarket" },
        nodes: [
          { id: "h8", type: "lesson", title: { en: "Hello & thank you", id: "Halo & terima kasih" }, qs: [] },
          { id: "h9", type: "lesson", title: { en: "How much is it?", id: "Berapa harganya?" }, qs: [] }
        ]
      }
    ]
  },
  {
    id: "conv", cover: "course_conv", level: 1,
    title: { en: "Everyday Conversation", id: "Percakapan Sehari-hari" },
    units: [
      {
        title: { en: "Unit 1 · Convenience store", id: "Unit 1 · Minimarket" }, img: "tiger",
        sub: { en: "Greetings and paying", id: "Salam dan membayar" },
        nodes: [
          { id: "c1", type: "lesson", title: { en: "Hello & thank you", id: "Halo & terima kasih" }, qs: [
            { t: "pick", ko: "안녕하세요", ask: "pickMeaning", opts: ["Hello|Halo", "Thank you|Terima kasih", "Goodbye|Sampai jumpa"], a: 0, x: { en: "안녕하세요 (an-nyeong-ha-se-yo) is the polite 'hello' you can say to anyone, any time of day.", id: "안녕하세요 (an-nyeong-ha-se-yo) adalah 'halo' yang sopan untuk siapa saja, kapan saja." } },
            { t: "listen", say: "감사합니다", ask: "pickHeard", opts: ["안녕하세요", "감사합니다", "죄송합니다"], a: 1, x: { en: "감사합니다 (gam-sa-ham-ni-da) = thank you (polite). The ㅂ before ㄴ sounds like 'm'.", id: "감사합니다 (gam-sa-ham-ni-da) = terima kasih (sopan). ㅂ sebelum ㄴ dibaca 'm'." } },
            { t: "pick", ko: "얼마예요?", ask: "pickMeaning", opts: ["Where is it?|Di mana?", "How much is it?|Berapa harganya?", "What is it?|Apa ini?"], a: 1, x: { en: "얼마 = how much, 예요 = is. 얼마예요? = How much is it?", id: "얼마 = berapa, 예요 = adalah. 얼마예요? = Berapa harganya?" } },
            { t: "build", mean: { en: "This one, please.", id: "Ini saja, ya." }, tiles: ["주세요", "이거", "얼마", "네"], a: ["이거", "주세요"], x: { en: "이거 = this (thing), 주세요 = please give me. Point and say 이거 주세요!", id: "이거 = ini, 주세요 = tolong berikan. Tunjuk lalu bilang 이거 주세요!" } }
          ]},
          { id: "c2", type: "lesson", title: { en: "Delivery & directions", id: "Antar & arah" }, qs: [] }
        ]
      }
    ]
  },
  {
    id: "read", cover: "course_read", level: 2,
    title: { en: "TOPIK I Reading", id: "Membaca TOPIK I" },
    units: [
      {
        title: { en: "Unit 1 · What is this about?", id: "Unit 1 · Ini tentang apa?" }, img: "bear",
        sub: { en: "TOPIK I questions 31–33 style", id: "Gaya soal TOPIK I no. 31–33" },
        nodes: [
          { id: "r1", type: "lesson", title: { en: "Pick the topic", id: "Pilih topiknya" }, qs: [
            { t: "read", text: "사과가 있습니다. 바나나도 있습니다.", ask: { en: "What is this about?", id: "Ini tentang apa?" }, opts: ["과일 (fruit|buah)", "날씨 (weather|cuaca)", "나라 (country|negara)", "가족 (family|keluarga)"], a: 0, x: { en: "사과 = apple, 바나나 = banana. Both are 과일 (fruit). In TOPIK I Q31–33, find the nouns and ask what group they belong to.", id: "사과 = apel, 바나나 = pisang. Keduanya 과일 (buah). Di soal TOPIK I no. 31–33, cari kata bendanya lalu tentukan kelompoknya." } },
            { t: "read", text: "오늘은 비가 옵니다. 그리고 춥습니다.", ask: { en: "What is this about?", id: "Ini tentang apa?" }, opts: ["음식 (food|makanan)", "날씨 (weather|cuaca)", "취미 (hobby|hobi)", "주말 (weekend|akhir pekan)"], a: 1, x: { en: "비가 옵니다 = it rains, 춥습니다 = it's cold → 날씨 (weather).", id: "비가 옵니다 = hujan, 춥습니다 = dingin → 날씨 (cuaca)." } },
            { t: "read", text: "저는 한국 사람입니다. 동생은 학생입니다.", ask: { en: "What is this about?", id: "Ini tentang apa?" }, opts: ["직업 (job|pekerjaan)", "장소 (place|tempat)", "가족 (family|keluarga)", "시간 (time|waktu)"], a: 2, x: { en: "동생 = younger sibling. Talking about yourself and your sibling → 가족 (family).", id: "동생 = adik. Membicarakan diri sendiri dan adik → 가족 (keluarga)." } }
          ]},
          { id: "r2", type: "exam", title: { en: "Mini test", id: "Tes mini" }, qs: [] }
        ]
      }
    ]
  },
  { id: "listen", cover: "course_listen", level: 2, title: { en: "TOPIK I Listening", id: "Mendengar TOPIK I" }, soon: true },
  { id: "write", cover: "course_write", level: 3, title: { en: "Writing", id: "Menulis" }, soon: true },
  { id: "exam", cover: "course_exam", level: 2, title: { en: "Mock Exam", id: "Ujian Simulasi" }, soon: true }
];
