-- ============================================================================
-- BYUI Pre-Med Course Guide — Production PostgreSQL Schema (Supabase-Ready)
--
-- Security & Governance Design:
--   1. Public visitors can browse approved reviews and aggregate summaries
--      without creating an account.
--   2. Anonymous review submissions are forced to status = 'pending' and
--      cannot read other pending/rejected submissions.
--   3. Moderator actions (list all, approve, reject, delete) require an
--      authenticated user present in `public.moderators`.
--   4. Historical academic outcome tables enforce k-anonymity suppression
--      at the database layer (`sample_size >= 10`) AND require advisor review.
--   5. NEVER store personally identifiable student academic records here.
--      Only approved, de-identified aggregate statistics belong in this DB.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Authorized Moderators
-- ----------------------------------------------------------------------------
create table if not exists public.moderators (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'moderator' check (role in ('moderator', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.moderators enable row level security;

create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.moderators where user_id = auth.uid()
  );
$$;

create policy "Moderators can view moderator list"
  on public.moderators for select
  using (public.is_moderator());

-- ----------------------------------------------------------------------------
-- 2. Course Reviews (Subjective Student Experience)
-- ----------------------------------------------------------------------------
create table if not exists public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  course_id text not null check (length(course_id) between 3 and 16),
  overall_value smallint not null check (overall_value between 1 and 5),
  difficulty smallint not null check (difficulty between 1 and 5),
  exam_difficulty smallint not null check (exam_difficulty between 1 and 5),
  resource_usefulness smallint not null check (resource_usefulness between 1 and 5),
  weekly_hours numeric(4,1) not null check (weekly_hours >= 0 and weekly_hours <= 40),
  would_recommend boolean not null,
  concurrent_courses text[] not null default '{}',
  term_taken text check (term_taken is null or length(term_taken) <= 24),
  advice text not null check (length(trim(advice)) between 20 and 1500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz,
  moderated_by uuid references auth.users (id)
);

create index if not exists idx_reviews_course_status
  on public.course_reviews (course_id, status, created_at desc);

alter table public.course_reviews enable row level security;

-- Public read: ONLY approved reviews
create policy "Public reads approved reviews only"
  on public.course_reviews for select
  using (status = 'approved' or public.is_moderator());

-- Public submit: ONLY allowed to insert pending reviews (no self-approval)
create policy "Public submits pending reviews"
  on public.course_reviews for insert
  with check (
    status = 'pending'
    and moderated_at is null
    and moderated_by is null
  );

-- Moderator update: Approve / reject / return to pending
create policy "Moderators update reviews"
  on public.course_reviews for update
  using (public.is_moderator())
  with check (public.is_moderator());

-- Moderator delete
create policy "Moderators delete reviews"
  on public.course_reviews for delete
  using (public.is_moderator());

-- Automatic aggregate view for approved student reviews
create or replace view public.course_rating_summaries
with (security_invoker = true) as
select
  course_id,
  count(*)::int as review_count,
  round(avg(overall_value)::numeric, 2) as avg_overall,
  round(avg(difficulty)::numeric, 2) as avg_difficulty,
  round(avg(exam_difficulty)::numeric, 2) as avg_exam,
  round(avg(resource_usefulness)::numeric, 2) as avg_resources,
  round(avg(weekly_hours)::numeric, 1) as avg_weekly_hours,
  round(100.0 * count(*) filter (where would_recommend) / nullif(count(*), 0), 1) as recommend_pct
from public.course_reviews
where status = 'approved'
group by course_id;

-- ----------------------------------------------------------------------------
-- 3. Approved Aggregate Historical Outcomes (Populate ONLY after authorization)
-- ----------------------------------------------------------------------------
create table if not exists public.historical_course_outcomes (
  id uuid primary key default gen_random_uuid(),
  course_id text not null,
  cohort_window text not null,             -- e.g., '2020-2025'
  sample_size int not null check (sample_size >= 10), -- k-anonymity floor
  avg_grade_points numeric(3,2) check (avg_grade_points between 0 and 4),
  grade_distribution jsonb,                -- { "A": %, "B": %, "C": %, "D_F": %, "W": % }
  completion_rate numeric(5,2) check (completion_rate between 0 and 100),
  withdrawal_rate numeric(5,2) check (withdrawal_rate between 0 and 100),
  retake_rate numeric(5,2) check (retake_rate between 0 and 100),
  reviewed_by_advising boolean not null default false,
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (course_id, cohort_window)
);

alter table public.historical_course_outcomes enable row level security;

create policy "Public reads published advisor-reviewed outcomes"
  on public.historical_course_outcomes for select
  using ((published = true and reviewed_by_advising = true) or public.is_moderator());

create policy "Moderators manage outcomes"
  on public.historical_course_outcomes for all
  using (public.is_moderator())
  with check (public.is_moderator());

-- ----------------------------------------------------------------------------
-- 4. Approved Course Combination Insights (Feature 1 — Semester Planner)
-- ----------------------------------------------------------------------------
create table if not exists public.historical_course_combinations (
  id uuid primary key default gen_random_uuid(),
  course_ids text[] not null check (array_length(course_ids, 1) >= 2),
  cohort_window text not null,
  sample_size int not null check (sample_size >= 10), -- k-anonymity floor
  term_gpa_mean numeric(3,2) check (term_gpa_mean between 0 and 4),
  term_gpa_iqr_low numeric(3,2),
  term_gpa_iqr_high numeric(3,2),
  withdrawal_rate numeric(5,2) check (withdrawal_rate between 0 and 100),
  confounder_note text not null,           -- e.g., stratified by prior GPA / credit load
  caveat text not null,                    -- Non-causal disclosure statement
  reviewed_by_advising boolean not null default false,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.historical_course_combinations enable row level security;

create policy "Public reads published advisor-reviewed combinations"
  on public.historical_course_combinations for select
  using ((published = true and reviewed_by_advising = true) or public.is_moderator());

create policy "Moderators manage combinations"
  on public.historical_course_combinations for all
  using (public.is_moderator())
  with check (public.is_moderator());

-- ----------------------------------------------------------------------------
-- Spam & Rate-Limiting Note (Production):
--   Before opening public submissions, add a Cloudflare Turnstile verification
--   check + IP rate limit inside a Supabase Edge Function in front of INSERTs,
--   rather than allowing unrestricted anonymous browser inserts directly.
-- ----------------------------------------------------------------------------
