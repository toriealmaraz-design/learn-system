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
