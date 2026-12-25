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
  class_id text not null check (class_id in ('B1','B2','B3','B4','B5','B6','B7','B8','B9')),
  passcode_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists child_profiles_parent_idx on child_profiles (parent_id, created_at);

-- Migration for existing installs (only if child_profiles already existed with B4/B7 only):
-- alter table child_profiles drop constraint if exists child_profiles_class_id_check;
-- alter table child_profiles add constraint child_profiles_class_id_check check (class_id in ('B1','B2','B3','B4','B5','B6','B7','B8','B9'));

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
