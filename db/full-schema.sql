-- Study Portal — Neon Postgres schema (accounts, parent passwords, child profiles, sync)
-- Run in the Neon SQL editor. Safe to run again (idempotent).
--
-- SECURITY MODEL
-- * parent_accounts.password_hash stores ONLY a salted, slow PBKDF2-HMAC-SHA256 hash
--   (600,000 iterations, 16-byte per-user salt, optional server-side pepper).
--   Plaintext passwords are never stored, logged, or sent to the browser.
-- * parent_sessions.token_hash stores SHA-256 of a 256-bit random cookie token.
-- * recovery_codes.code_hash stores hashes of one-time recovery codes.
-- * child_profiles never store real names, dates of birth or school details:
--   only a self-chosen nickname, avatar, class and an optional local passcode hash.
-- * No analytics, tracking, advertising or third-party sharing tables.

create table if not exists parent_accounts (
  id text primary key,
  email text not null unique check (email = lower(email) and char_length(email) <= 254),
  password_hash text not null,
  role text not null default 'admin' check (role in ('admin')),
  consent_at timestamptz not null,
  failed_logins integer not null default 0,
  locked_until timestamptz,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists parent_sessions (
  token_hash text primary key,
  parent_id text not null references parent_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists parent_sessions_parent_idx on parent_sessions (parent_id, expires_at desc);
create index if not exists parent_sessions_expires_idx on parent_sessions (expires_at);

create table if not exists recovery_codes (
  id text primary key,
  parent_id text not null references parent_accounts(id) on delete cascade,
  code_hash text not null,
  created_at timestamptz not null default now(),
  used_at timestamptz
);

create index if not exists recovery_codes_parent_idx on recovery_codes (parent_id);

-- Child profiles linked to a parent account. `id` matches the local IndexedDB profile id
-- so cloud restore and device sync keep the same profile identity.
create table if not exists child_profiles (
  id text primary key,
  parent_id text not null references parent_accounts(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  avatar_id text not null,
  class_id text not null check (class_id in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3')),
  passcode_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists child_profiles_parent_idx on child_profiles (parent_id, created_at);

-- Migration for existing installs (only if child_profiles already existed with B4/B7 only):
-- alter table child_profiles drop constraint if exists child_profiles_class_id_check;
-- alter table child_profiles add constraint child_profiles_class_id_check check (class_id in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3'));

-- One family snapshot per parent (all children + learning history + settings).
-- Kept separate from the older profile-level `sync_snapshots` table for compatibility.
create table if not exists family_snapshots (
  parent_id text primary key references parent_accounts(id) on delete cascade,
  profile_count integer not null default 0,
  payload jsonb not null,
  exported_at timestamptz not null,
  updated_at timestamptz not null default now()
);

-- Optional parent-assigned lessons with due dates, shared across devices.
create table if not exists assignments (
  id text primary key,
  parent_id text not null references parent_accounts(id) on delete cascade,
  child_profile_id text not null,
  lesson_id text not null,
  due_date date,
  note text not null default '',
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists assignments_parent_child_idx on assignments (parent_id, child_profile_id, due_date);

-- Cross-invocation rate limiting for signup, login and recovery.
create table if not exists auth_throttle (
  key_hash text primary key,
  attempts integer not null default 0,
  window_start timestamptz not null default now()
);

-- Minimal parent-action audit log (no IP addresses, no child data).
create table if not exists audit_log (
  id bigserial primary key,
  parent_id text references parent_accounts(id) on delete set null,
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);

create index if not exists audit_log_parent_at_idx on audit_log (parent_id, at desc);

-- Useful checks in the Neon SQL editor:
-- select id, email, created_at, last_login_at from parent_accounts order by created_at desc;
-- select parent_id, profile_count, exported_at, updated_at from family_snapshots;
-- delete from parent_accounts where email = 'parent@example.com';  -- cascades to sessions & snapshots

-- ---------------------------------------------------------------------------
-- LMS expansion (single instructor, many learners) — additive/idempotent
-- ---------------------------------------------------------------------------

create table if not exists lms_cohorts (
  id text primary key,
  name text not null,
  level text not null check (level in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3')),
  track text not null default 'core',
  academic_year text not null default '',
  term text not null default '',
  created_by text references parent_accounts(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists lms_enrollments (
  id text primary key,
  cohort_id text not null references lms_cohorts(id) on delete cascade,
  child_profile_id text not null references child_profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active','archived')),
  enrolled_at timestamptz not null default now(),
  unique (cohort_id, child_profile_id)
);

create table if not exists lms_courses (
  id text primary key,
  title text not null,
  subject text not null,
  level text not null check (level in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3')),
  track text not null default 'core',
  description text not null default '',
  published boolean not null default false,
  version integer not null default 1,
  created_by text references parent_accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists lms_modules (
  id text primary key,
  course_id text not null references lms_courses(id) on delete cascade,
  title text not null,
  order_index integer not null,
  unique (course_id, order_index)
);

create table if not exists lms_lessons (
  id text primary key,
  module_id text not null references lms_modules(id) on delete cascade,
  title text not null,
  objective text not null default '',
  order_index integer not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  version integer not null default 1,
  estimated_minutes integer not null default 8,
  content_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, order_index)
);

create table if not exists lms_activities (
  id text primary key,
  lesson_id text not null references lms_lessons(id) on delete cascade,
  type text not null,
  order_index integer not null,
  prompt text not null,
  config_json jsonb not null default '{}'::jsonb,
  answer_json jsonb,
  max_score integer not null default 1,
  passing_score integer not null default 1,
  auto_gradable boolean not null default true
);

create table if not exists lms_lesson_progress (
  learner_id text not null references child_profiles(id) on delete cascade,
  lesson_id text not null references lms_lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed','mastered')),
  completion_pct integer not null default 0,
  mastery_pct integer not null default 0,
  last_activity_at timestamptz,
  completed_at timestamptz,
  mastered_at timestamptz,
  primary key (learner_id, lesson_id)
);

create table if not exists lms_attempts (
  id text primary key,
  learner_id text not null references child_profiles(id) on delete cascade,
  activity_id text not null references lms_activities(id) on delete cascade,
  lesson_id text not null references lms_lessons(id) on delete cascade,
  attempt_number integer not null default 1,
  response_json jsonb not null default '{}'::jsonb,
  score integer not null default 0,
  max_score integer not null default 1,
  status text not null default 'auto_graded' check (status in ('auto_graded','pending_review','reviewed')),
  feedback text not null default '',
  reviewed_by text references parent_accounts(id) on delete set null,
  created_at timestamptz not null default now()
);

-- lesson_id is the app's lesson id (src/content/lessons), not an lms_lessons row, so no FK there.
create table if not exists lms_submissions (
  id text primary key,
  attempt_id text references lms_attempts(id) on delete set null,
  learner_id text not null references child_profiles(id) on delete cascade,
  lesson_id text not null,
  activity_id text references lms_activities(id) on delete set null,
  note text not null default '',
  file_url text,
  status text not null default 'pending_review' check (status in ('pending_review','approved','needs_changes')),
  instructor_feedback text not null default '',
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists lms_events (
  id bigserial primary key,
  learner_id text references child_profiles(id) on delete set null,
  lesson_id text,
  activity_id text,
  event_type text not null,
  meta_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists lms_events_learner_time_idx on lms_events (learner_id, created_at desc);
create index if not exists lms_submissions_status_idx on lms_submissions (status, created_at desc);
create index if not exists lms_attempts_learner_idx on lms_attempts (learner_id, created_at desc);

-- Pupil accounts / join codes (v1 alignment: admin approves pupils)
create table if not exists school_classes (
  id text primary key,
  name text not null,
  level text not null check (level in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3')),
  join_code text not null unique,
  created_by text references parent_accounts(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists pupil_accounts (
  id text primary key,
  class_id text references school_classes(id) on delete set null,
  full_name text not null,
  username text not null unique,
  password_hash text not null,
  status text not null default 'pending' check (status in ('pending','approved','active','disabled')),
  guardian_consented_at timestamptz,
  approved_at timestamptz,
  approved_by text references parent_accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create index if not exists pupil_accounts_status_idx on pupil_accounts (status, created_at desc);

-- No-class-code onboarding: learners choose level/subjects/goal and wait for admin approval.
-- Safe to run again (idempotent).
alter table pupil_accounts add column if not exists level text;
alter table pupil_accounts add column if not exists onboarding_subjects text not null default '';
alter table pupil_accounts add column if not exists goal text not null default '';

create table if not exists pupil_sessions (
  token_hash text primary key,
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists pupil_sessions_pupil_idx on pupil_sessions (pupil_id, expires_at desc);
create index if not exists pupil_sessions_expires_idx on pupil_sessions (expires_at);


-- ---------------------------------------------------------------------------
-- Long-term curriculum drafts + SHS-ready levels (also in migrations/)
-- ---------------------------------------------------------------------------
alter table pupil_accounts add column if not exists graduated_to text;
alter table pupil_accounts add column if not exists graduated_at timestamptz;

create table if not exists curriculum_drafts (
  id text primary key,
  class_id text not null,
  subject text not null,
  title text not null,
  status text not null default 'draft'
    check (status in ('draft','ready_for_review','published','archived')),
  source_url text,
  source_text text,
  notes text not null default '',
  outline_json jsonb not null default '{}'::jsonb,
  created_by text references parent_accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists curriculum_drafts_class_idx on curriculum_drafts (class_id, subject, updated_at desc);

create table if not exists course_sources (
  id text primary key,
  url text not null,
  title text not null default '',
  text_excerpt text not null default '',
  fetched_by text references parent_accounts(id) on delete set null,
  fetched_at timestamptz not null default now()
);

create table if not exists pupil_graduations (
  id text primary key,
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  from_level text not null,
  to_level text not null,
  promoted_by text references parent_accounts(id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now()
);

-- Backfill level for existing class-code pupils (safe to run again).
update pupil_accounts p
set level = c.level
from school_classes c
where p.class_id = c.id and (p.level is null or p.level = '');
-- Learner submissions reference lesson ids from the app's lesson content (e.g. b4-maths-place-value),
-- which do not live in the LMS course tables. Drop the foreign key so submissions can be stored
-- for those lessons. Safe to run again.
alter table lms_submissions
  drop constraint if exists lms_submissions_lesson_id_fkey;
-- Apply after schema.sql. Local learning remains independent of this optional Neon extension.
-- Existing account roles and learner rows are preserved. Guardian accounts are provisioned only by admins.
alter table parent_accounts drop constraint if exists parent_accounts_role_check;
alter table parent_accounts add constraint parent_accounts_role_check check (role in ('admin','guardian'));
create table if not exists guardian_links (
  guardian_id text not null references parent_accounts(id) on delete cascade,
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  primary key (guardian_id, pupil_id)
);
create table if not exists study_assessments (
  id text primary key,
  creator_id text not null references parent_accounts(id),
  definition jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists study_test_attempts (
  id text primary key,
  test_id text not null references study_assessments(id),
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  answers jsonb,
  score integer check (score between 0 and 100),
  reviewed_at timestamptz,
  reviewed_by text references parent_accounts(id),
  feedback text not null default '',
  unique (test_id, pupil_id)
);
create table if not exists study_certificates (
  id text primary key,
  attempt_id text not null unique references study_test_attempts(id) on delete cascade,
  verified_by text not null references parent_accounts(id),
  issued_at timestamptz not null default now()
);
create index if not exists study_test_attempts_pupil_idx on study_test_attempts(pupil_id);
-- These tables are accessed only by cookie-authenticated edge handlers; never grant anonymous SQL access.
create table if not exists study_practice_summaries (
  pupil_id text primary key references pupil_accounts(id) on delete cascade,
  completed integer not null check (completed >= 0),
  mastered integer not null check (mastered >= 0 and mastered <= completed),
  total integer not null check (total >= completed),
  updated_at timestamptz not null default now()
);
-- Optional anonymous read-only share codes for learner progress.
-- A learner (or admin) can create a short code that lets anyone with the
-- code view a read-only progress summary. Codes can be revoked by deleting
-- the row. Local learning remains independent of this Neon extension.
create table if not exists study_share_codes (
  code text primary key,
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
create index if not exists study_share_codes_pupil_idx on study_share_codes(pupil_id);
-- Optional study mates for signed-in learners.
-- A learner can add another approved learner by username. Stored in Neon when
-- DATABASE_URL is configured; local-first learning keeps working offline.
-- Local learning remains independent of this optional Neon extension.
create table if not exists study_mates (
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  mate_pupil_id text not null references pupil_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (pupil_id, mate_pupil_id),
  check (pupil_id <> mate_pupil_id)
);

create index if not exists study_mates_pupil_idx on study_mates (pupil_id, created_at desc);