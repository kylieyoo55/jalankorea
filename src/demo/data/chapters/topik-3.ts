// 챕터 3 · TOPIK · "처음 뵙겠습니다!" — perkenalan: nama, negara, pekerjaan (struktur 6 node).
import { L } from '../types';
import { rq } from '../make';
import type { ChapterSpec } from '../chapter';

const spec: ChapterSpec = {
  chars: ['rabbit', 'shiba'],
  scene: '👋',
  words1: [
    ['저', 'saya (sopan)', 'I (polite)', '🙋'],
    ['이름', 'nama', 'name', '🏷️'],
    ['나라', 'negara', 'country', '🌏'],
    ['사람', 'orang', 'person', '🧑'],
    ['한국', 'Korea', 'Korea', '🇰🇷'],
    ['인도네시아', 'Indonesia', 'Indonesia', '🇮🇩'],
  ],
  words2: [
    ['학생', 'pelajar', 'student', '🎒'],
    ['회사원', 'pegawai kantor', 'office worker', '💼'],
    ['선생님', 'guru', 'teacher', '👩‍🏫'],
    ['의사', 'dokter', 'doctor', '🩺'],
    ['친구', 'teman', 'friend', '🧑‍🤝‍🧑'],
    ['가수', 'penyanyi', 'singer', '🎤'],
  ],
  sent1: [
    ['저는 인도네시아 사람이에요.', 'Saya orang Indonesia.', 'I’m Indonesian.'],
    ['제 이름은 토리예요.', 'Nama saya Tori.', 'My name is Tori.'],
    ['이름이 뭐예요?', 'Siapa namamu?', 'What’s your name?'],
    ['어느 나라 사람이에요?', 'Orang negara mana?', 'Which country are you from?'],
    ['저는 한국 사람이에요.', 'Saya orang Korea.', 'I’m Korean.'],
    ['수리 씨는 인도네시아 사람이에요.', 'Suri orang Indonesia.', 'Suri is Indonesian.'],
    ['한국은 좋은 나라예요.', 'Korea negara yang bagus.', 'Korea is a nice country.'],
    ['범이 씨는 한국 사람이에요?', 'Beomi orang Korea?', 'Is Beomi Korean?'],
  ],
  sent2: [
    ['저는 학생이에요.', 'Saya pelajar.', 'I’m a student.'],
    ['시루 씨는 회사원이에요.', 'Siru pegawai kantor.', 'Siru is an office worker.'],
    ['제 친구는 의사예요.', 'Teman saya dokter.', 'My friend is a doctor.'],
    ['저는 선생님이 아니에요.', 'Saya bukan guru.', 'I’m not a teacher.'],
    ['토리 씨는 가수예요?', 'Tori penyanyi?', 'Is Tori a singer?'],
    ['우리 선생님은 한국 사람이에요.', 'Guru kami orang Korea.', 'Our teacher is Korean.'],
    ['제 친구는 인도네시아 사람이에요.', 'Teman saya orang Indonesia.', 'My friend is Indonesian.'],
    ['학생이에요? 회사원이에요?', 'Pelajar? Pegawai kantor?', 'A student? An office worker?'],
  ],
  scene1: {
    title: L('Pertemuan pertama', 'First meeting'), bg: '/art/bg/bg-cafe.webp',
    lines: [
      ['안녕하세요. 저는 토리예요.', 'Halo. Saya Tori.', 'Hello. I’m Tori.'],
      ['이름이 뭐예요?', 'Siapa namamu?', 'What’s your name?'],
      ['저는 인도네시아 사람이에요.', 'Saya orang Indonesia.', 'I’m Indonesian.'],
      ['어느 나라 사람이에요?', 'Orang negara mana?', 'Which country are you from?'],
      ['저는 한국 사람이에요.', 'Saya orang Korea.', 'I’m Korean.'],
    ],
  },
  scene2: {
    title: L('Teman-teman di kantor', 'Friends at the office'), bg: '/art/bg/bg-office.webp',
    lines: [
      ['저는 회사원이에요.', 'Saya pegawai kantor.', 'I’m an office worker.'],
      ['제 친구는 선생님이에요.', 'Teman saya guru.', 'My friend is a teacher.'],
      ['시루 씨는 의사예요.', 'Siru dokter.', 'Siru is a doctor.'],
      ['토리 씨는 학생이에요.', 'Tori pelajar.', 'Tori is a student.'],
      ['수리 씨는 가수예요.', 'Suri penyanyi.', 'Suri is a singer.'],
    ],
  },
  dialog: {
    title: L('Kenalan di kafe', 'Meeting at a café'), bg: '/art/bg/bg-cafe.webp',
    lines: [
      ['rabbit', '안녕하세요. 제 이름은 토리예요.', 'Halo. Nama saya Tori.', 'Hello. My name is Tori.'],
      ['shiba', '안녕하세요. 저는 시루예요. 반가워요.', 'Halo. Saya Siru. Senang bertemu.', 'Hi. I’m Siru. Nice to meet you.'],
      ['rabbit', '시루 씨는 어느 나라 사람이에요?', 'Siru orang negara mana?', 'Which country are you from, Siru?'],
      ['shiba', '저는 한국 사람이에요. 토리 씨는요?', 'Saya orang Korea. Kalau Tori?', 'I’m Korean. And you, Tori?'],
      ['rabbit', '저는 인도네시아 사람이에요. 학생이에요.', 'Saya orang Indonesia. Saya pelajar.', 'I’m Indonesian. I’m a student.'],
      ['shiba', '아, 저는 회사원이에요.', 'Oh, saya pegawai kantor.', 'Oh, I’m an office worker.'],
    ],
    qs: [
      rq('Siru orang negara mana?', 'Where is Siru from?', [L('Korea', 'Korea'), L('Indonesia', 'Indonesia'), L('Jepang', 'Japan')], 0),
      rq('Apa pekerjaan Tori?', 'What does Tori do?', [{ t: '학생', art: '🎒' }, { t: '회사원', art: '💼' }, { t: '의사', art: '🩺' }], 0),
      rq('Siapa pegawai kantor?', 'Who is an office worker?', [L('Siru', 'Siru'), L('Tori', 'Tori'), L('Suri', 'Suri')], 0),
      rq('Tori orang negara mana?', 'Where is Tori from?', [{ t: '인도네시아', art: '🇮🇩' }, { t: '한국', art: '🇰🇷' }, { t: '일본', art: '🇯🇵' }], 0),
      rq('Mereka sedang apa?', 'What are they doing?', [L('berkenalan', 'introducing themselves'), L('berbelanja', 'shopping'), L('bekerja', 'working')], 0),
    ],
  },
  sent4: [
    ['저는 일본 사람이 아니에요.', 'Saya bukan orang Jepang.', 'I’m not Japanese.'],
    ['우리는 친구예요.', 'Kami berteman.', 'We are friends.'],
    ['이 사람은 제 선생님이에요.', 'Orang ini guru saya.', 'This person is my teacher.'],
    ['만나서 반가워요.', 'Senang bertemu denganmu.', 'Nice to meet you.'],
    ['시루 씨는 어디 사람이에요?', 'Siru orang mana?', 'Where is Siru from?'],
  ],
};

export default spec;
