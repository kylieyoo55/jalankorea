-- Jalan Korea · tabel kemajuan belajar demo (dipakai oleh src/demo/state/sync.ts)
-- Jalankan sekali di Supabase → SQL Editor. Aman dijalankan ulang.
-- Nama diawali jk_ supaya tidak bentrok dengan tabel aplikasi lain di proyek yang sama.

create table if not exists public.jk_demo_progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

alter table public.jk_demo_progress enable row level security;

-- Setiap pengguna hanya bisa membaca dan mengubah barisnya sendiri.
drop policy if exists "jk_demo_progress_select_own" on public.jk_demo_progress;
create policy "jk_demo_progress_select_own" on public.jk_demo_progress
  for select using (auth.uid() = user_id);

drop policy if exists "jk_demo_progress_insert_own" on public.jk_demo_progress;
create policy "jk_demo_progress_insert_own" on public.jk_demo_progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "jk_demo_progress_update_own" on public.jk_demo_progress;
create policy "jk_demo_progress_update_own" on public.jk_demo_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Izin untuk pengguna yang login (RLS di atas tetap membatasi ke baris sendiri). Tamu (anon) tidak diberi izin.
grant select, insert, update on public.jk_demo_progress to authenticated;
