# Jalan Korea (React + TypeScript + Tailwind)

EPS-TOPIK 준비 학습 앱의 React 버전입니다. 기존 단일 HTML 앱의 콘텐츠(문제 1,020개, 단어 811개, 한글 6과, 96주 지도)와 학습 로직을 그대로 옮겼어요.

## 실행
```bash
npm install
npm run dev        # 개발 서버
npm test           # 로직 + 화면 렌더링 자체 테스트 (tsx)
npm run build      # 배포용 빌드
```

## Supabase (선택)
1. `supabase/schema.sql`을 SQL Editor에서 실행합니다.
2. `npm run seed:sql`로 `supabase/seed.sql`을 만들고 같은 방식으로 실행합니다.
3. `.env.example`을 `.env`로 복사해 URL과 anon key를 넣습니다.
4. 로그인한 사용자의 풀이 기록이 `user_question_logs`에 저장됩니다. 설정이 없으면 브라우저 localStorage만 쓰고 앱은 그대로 동작해요.

로그인 화면, 진도/숙련도의 서버 동기화, 구독 결제는 아직 구현하지 않았습니다(`src/lib/supabase.ts`의 `syncLogs`만 연결돼 있어요).

## 구조
- `src/data/*.json`: 문제, 단어, 한글, 96주 커리큘럼 (AI 초안이므로 원어민 검수 필요)
- `src/lib/`: `srs`(간격 반복), `queue`(듀오링고식 재출제), `mastery`(태그 숙련도, 예상 수준), `placement`(배치 테스트), `store`(상태·localStorage), `speech`(음성), `supabase`
- `src/components/MicroLessonPlayer.tsx`: 첨부해 주신 컴포넌트를 이 앱의 데이터에 맞춰 옮긴 것. 듣기 2회 제한(시험 모드), 해설 시트, 풀이 로그, 오답 재출제를 포함합니다.
- `src/pages/`: 홈, 9개 과제, 복습, 약점 클리닉, 모의시험(레이더 차트), 96주 지도, 배치 테스트, 한글

## 알아둘 점
- 듣기 음성은 기본적으로 기기의 한국어 TTS를 씁니다. 자체 제작 mp3를 쓰려면 문제의 `audioUrl`을 채우세요.
- 모의시험의 50분 타이머는 아직 구현하지 않았어요(40문항 구성과 듣기 2회 제한만 적용).
- 영어 전환은 화면 문구와 단어 뜻/예문만 영어이고, 문제 해설은 아직 인도네시아어입니다.
- 이 폴더는 네트워크가 막힌 환경에서 만들어서 `vite build`와 Tailwind 스타일링은 실행해 보지 못했습니다. `npm test`로 로직과 모든 화면의 서버 렌더링은 확인했어요.

## 로그인 (Google, Apple) 설정

앱 코드는 이미 들어 있습니다 (`src/lib/auth.ts`, `src/pages/Login.tsx`). `.env`에 Supabase 값을 넣으면 로그인 화면이 켜지고, 비워 두면 이전처럼 "계정 없이" 동작합니다. 아래 외부 설정은 직접 해야 하고, 저는 이 환경에서 실제로 시험해 보지 못했습니다 (외부 접속 불가). 각 서비스의 화면은 바뀔 수 있으니 공식 문서를 같이 확인하세요.

1. **Supabase**: 프로젝트를 만들고 `supabase/schema.sql`을 SQL Editor에서 실행합니다 (`user_progress` 테이블 포함). `.env`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 넣습니다 (anon 키만 사용, service_role 키는 절대 앱에 넣지 마세요).
2. **Authentication → URL Configuration**: Site URL과 Redirect URLs에 앱 주소(개발 시 `http://localhost:5173`, 배포 시 실제 도메인)를 추가합니다.
3. **Google**: Google Cloud Console에서 OAuth 클라이언트(웹)를 만들고, 승인된 리디렉션 URI에 Supabase가 보여 주는 `https://<프로젝트>.supabase.co/auth/v1/callback`을 넣습니다. 클라이언트 ID와 비밀키를 Supabase의 Authentication → Providers → Google에 붙여 넣습니다. OAuth 동의 화면(앱 이름, 개인정보처리방침 주소)도 채워야 합니다.
4. **Apple**: Apple Developer 계정(연 $99)이 필요합니다. Services ID를 만들어 "Sign in with Apple"을 켜고, Return URL에 위 Supabase 콜백 주소를 넣고, 키(.p8)를 만들어 Supabase의 Apple provider에 Services ID와 비밀키 정보를 입력합니다. Apple의 비밀키(JWT)는 정해진 기간마다 갱신해야 하니 Supabase 문서의 안내를 확인하세요.
5. **iOS 앱스토어 출시**: 다른 소셜 로그인을 제공하는 iOS 앱은 Apple 로그인도 함께 제공하는 것이 심사 기준에 있습니다. 앱을 스토어용으로 감싸면(Capacitor 등) 로그인 방식이 웹 리디렉션과 달라질 수 있어 따로 점검이 필요합니다. `Login.tsx`의 Apple/Google 버튼 모양은 임시 그림이라, 제출 전에 각 회사의 공식 버튼 가이드라인에 맞게 바꾸세요.
6. **개인정보처리방침**: Google과 Apple 심사에는 공개된 개인정보처리방침 주소가 필요합니다. 이름과 이메일만 저장한다고 적고 삭제 요청 방법도 넣으세요.

동작: 로그인하면 서버의 진행 상황과 기기의 진행 상황을 비교해 더 많이 진행한 쪽을 사용하고, 이후 변경은 2초 뒤 서버에 자동 저장됩니다. "계정 없이 계속"을 누르면 기존처럼 이 기기에만 저장됩니다.
