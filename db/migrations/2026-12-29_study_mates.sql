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