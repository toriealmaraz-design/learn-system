-- Learner submissions reference lesson ids from the app's lesson content (e.g. b4-maths-place-value),
-- which do not live in the LMS course tables. Drop the foreign key so submissions can be stored
-- for those lessons. Safe to run again.
alter table lms_submissions
  drop constraint if exists lms_submissions_lesson_id_fkey;
