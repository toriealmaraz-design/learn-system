-- Long-term platform: SHS levels, curriculum drafts, course sources, graduation helpers.
-- Apply after 2026-12-28_expansion.sql. Idempotent where possible.

-- Relax level checks to include SHS1–SHS3
alter table school_classes drop constraint if exists school_classes_level_check;
alter table school_classes add constraint school_classes_level_check
  check (level in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3'));

alter table lms_cohorts drop constraint if exists lms_cohorts_level_check;
alter table lms_cohorts add constraint lms_cohorts_level_check
  check (level in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3'));

alter table lms_courses drop constraint if exists lms_courses_level_check;
alter table lms_courses add constraint lms_courses_level_check
  check (level in ('B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3'));

-- Pupil level is free text historically; keep flexible but recommend CLASS_IDS values
alter table pupil_accounts add column if not exists graduated_to text;
alter table pupil_accounts add column if not exists graduated_at timestamptz;

-- Curriculum automation (admin-only)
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

create index if not exists course_sources_fetched_idx on course_sources (fetched_at desc);

-- Graduation log (optional audit of level promotions)
create table if not exists pupil_graduations (
  id text primary key,
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  from_level text not null,
  to_level text not null,
  promoted_by text references parent_accounts(id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists pupil_graduations_pupil_idx on pupil_graduations (pupil_id, created_at desc);
