-- Skema Supabase untuk Jalan Korea (disesuaikan dari rancangan pengguna).
-- Jalankan di Supabase SQL Editor. Data soal diisi dengan: npm run seed:sql  (menghasilkan supabase/seed.sql)

create table if not exists knowledge_tags (
  id uuid primary key default gen_random_uuid(),
  code varchar(50) unique not null,
  category varchar(30) not null,
  name_id varchar(100) not null,
  name_en varchar(100) not null,
  weight numeric(3,2) default 1.00
);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  question_code varchar(30) unique not null,
  section varchar(20) not null check (section in ('READING','LISTENING')),
  category varchar(20) not null,
  question_type varchar(5) not null,
  target_level int check (target_level between 1 and 4),
  step int not null,
  tag_code varchar(50) references knowledge_tags(code),
  grammar_pattern varchar(60),
  prompt_text text not null,
  passage_text text,
  audio_text text,
  media_url text,
  options jsonb not null,
  correct_option int not null check (correct_option between 1 and 4),
  explanations jsonb
);

create table if not exists user_question_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  question_code varchar(30) not null references questions(question_code) on delete cascade,
  selected_option int not null,
  is_correct boolean not null,
  time_spent_sec int,
  attempt_mode varchar(20) not null check (attempt_mode in ('LESSON','SRS_REVIEW','MOCK_EXAM')),
  solved_at timestamptz default now()
);

create table if not exists user_tag_mastery (
  user_id uuid references auth.users(id) on delete cascade,
  tag_code varchar(50) references knowledge_tags(code) on delete cascade,
  mastery_score numeric(5,2) default 0,
  total_attempts int default 0,
  correct_attempts int default 0,
  srs_box int default 1,
  next_review_at timestamptz default now(),
  primary key (user_id, tag_code)
);

create index if not exists idx_logs_user_date on user_question_logs(user_id, solved_at desc);
create index if not exists idx_mastery_due on user_tag_mastery(user_id, next_review_at);
create index if not exists idx_questions_step on questions(step, section);

alter table user_question_logs enable row level security;
alter table user_tag_mastery enable row level security;
create policy "logs: pemilik saja" on user_question_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mastery: pemilik saja" on user_tag_mastery for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table questions enable row level security;
create policy "questions: baca untuk semua" on questions for select using (true);
alter table knowledge_tags enable row level security;
create policy "tags: baca untuk semua" on knowledge_tags for select using (true);

-- Progres belajar per akun (disimpan setelah login Google/Apple)
create table if not exists user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table user_progress enable row level security;
create policy "progress: pemilik saja" on user_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- Skema Supabase untuk Jalan Korea (disesuaikan dari rancangan pengguna).
-- Jalankan di Supabase SQL Editor. Data soal diisi dengan: npm run seed:sql  (menghasilkan supabase/seed.sql)

create table if not exists knowledge_tags (
  id uuid primary key default gen_random_uuid(),
  code varchar(50) unique not null,
  category varchar(30) not null,
  name_id varchar(100) not null,
  name_en varchar(100) not null,
  weight numeric(3,2) default 1.00
);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  question_code varchar(30) unique not null,
  section varchar(20) not null check (section in ('READING','LISTENING')),
  category varchar(20) not null,
  question_type varchar(5) not null,
  target_level int check (target_level between 1 and 4),
  step int not null,
  tag_code varchar(50) references knowledge_tags(code),
  grammar_pattern varchar(60),
  prompt_text text not null,
  passage_text text,
  audio_text text,
  media_url text,
  options jsonb not null,
  correct_option int not null check (correct_option between 1 and 4),
  explanations jsonb
);

create table if not exists user_question_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  question_code varchar(30) not null references questions(question_code) on delete cascade,
  selected_option int not null,
  is_correct boolean not null,
  time_spent_sec int,
  attempt_mode varchar(20) not null check (attempt_mode in ('LESSON','SRS_REVIEW','MOCK_EXAM')),
  solved_at timestamptz default now()
);

create table if not exists user_tag_mastery (
  user_id uuid references auth.users(id) on delete cascade,
  tag_code varchar(50) references knowledge_tags(code) on delete cascade,
  mastery_score numeric(5,2) default 0,
  total_attempts int default 0,
  correct_attempts int default 0,
  srs_box int default 1,
  next_review_at timestamptz default now(),
  primary key (user_id, tag_code)
);

create index if not exists idx_logs_user_date on user_question_logs(user_id, solved_at desc);
create index if not exists idx_mastery_due on user_tag_mastery(user_id, next_review_at);
create index if not exists idx_questions_step on questions(step, section);

alter table user_question_logs enable row level security;
alter table user_tag_mastery enable row level security;
create policy "logs: pemilik saja" on user_question_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mastery: pemilik saja" on user_tag_mastery for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table questions enable row level security;
create policy "questions: baca untuk semua" on questions for select using (true);
alter table knowledge_tags enable row level security;
create policy "tags: baca untuk semua" on knowledge_tags for select using (true);

-- Progres belajar per akun (disimpan setelah login Google/Apple)
create table if not exists user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table user_progress enable row level security;
create policy "progress: pemilik saja" on user_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
