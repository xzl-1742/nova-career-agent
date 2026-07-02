create extension if not exists pgcrypto;

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete cascade,
  visitor_id text not null,
  display_name text not null,
  school text not null,
  major text not null,
  grade text not null,
  target_city text not null,
  job_goal text not null,
  target_industry text not null,
  job_type text not null,
  skills jsonb not null default '{}'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  internships jsonb not null default '[]'::jsonb,
  resume_status text not null,
  weekly_study_hours integer not null
);

create table if not exists public.analysis_results (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete cascade,
  visitor_id text not null,
  profile_id uuid not null references public.student_profiles(id) on delete cascade,
  source text not null check (source in ('mock', 'deepseek')),
  summary jsonb not null default '{}'::jsonb,
  job_matches jsonb not null default '[]'::jsonb,
  gap_analysis jsonb not null default '{}'::jsonb,
  resume_advice jsonb not null default '{}'::jsonb,
  roadmap jsonb not null default '{}'::jsonb,
  action_plan jsonb not null default '{}'::jsonb,
  raw_ai_response jsonb
);

alter table public.student_profiles
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

alter table public.analysis_results
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

create index if not exists student_profiles_visitor_created_idx
  on public.student_profiles (visitor_id, created_at desc);

create index if not exists student_profiles_user_created_idx
  on public.student_profiles (user_id, created_at desc);

create index if not exists analysis_results_visitor_created_idx
  on public.analysis_results (visitor_id, created_at desc);

create index if not exists analysis_results_user_created_idx
  on public.analysis_results (user_id, created_at desc);

create index if not exists analysis_results_profile_idx
  on public.analysis_results (profile_id);

alter table public.student_profiles enable row level security;
alter table public.analysis_results enable row level security;

drop policy if exists "anon can insert student profiles" on public.student_profiles;
drop policy if exists "authenticated users can insert own student profiles" on public.student_profiles;
create policy "authenticated users can insert own student profiles"
  on public.student_profiles
  for insert
  to authenticated
  with check (auth.uid() = user_id and visitor_id is not null and visitor_id <> '');

drop policy if exists "anon can read student profiles" on public.student_profiles;
drop policy if exists "authenticated users can read own student profiles" on public.student_profiles;
create policy "authenticated users can read own student profiles"
  on public.student_profiles
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "anon can insert analysis results" on public.analysis_results;
drop policy if exists "authenticated users can insert own analysis results" on public.analysis_results;
create policy "authenticated users can insert own analysis results"
  on public.analysis_results
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and visitor_id is not null
    and visitor_id <> ''
    and exists (
      select 1
      from public.student_profiles
      where student_profiles.id = analysis_results.profile_id
        and student_profiles.user_id = auth.uid()
    )
  );

drop policy if exists "anon can read analysis results" on public.analysis_results;
drop policy if exists "authenticated users can read own analysis results" on public.analysis_results;
create policy "authenticated users can read own analysis results"
  on public.analysis_results
  for select
  to authenticated
  using (auth.uid() = user_id);
