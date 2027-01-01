# Contributing

The whole point of this project is that a course can be improved by the person who just struggled through it. If a paragraph confused you, that's a bug report — and you're the most qualified person alive to fix it.

## Ways in, smallest first

1. **Fix a sentence.** Typos, unclear wording, a wrong output. Edit the lesson's `.md` file, open a PR. Two-minute contribution.
2. **Add a quiz.** Many lessons could use a second checkpoint. Follow the quiz JSON shape in [content/STYLE.md](content/STYLE.md).
3. **Write a lesson or module.** 47 languages have complete curricula with zero lessons written. Every module of an outlined course is a well-scoped, self-contained piece of work.
4. **Write a whole course.** Claim a language by opening an issue titled `Claiming: <language>` so two people don't duplicate the work. Ship it one module at a time if you like.
5. **Improve the engine.** It's ~1,500 lines of dependency-free JavaScript in `js/`. Keep it that way.

## Ground rules

- **Read [content/STYLE.md](content/STYLE.md) before writing prose.** It is short and it is the actual quality bar reviewers hold PRs to.
- **Lessons teach; they don't enumerate.** One idea per lesson, grounded in a problem, with runnable evidence.
- **Code samples are comment-free** — the prose around a sample does the explaining. So is the engine code: if it needs a comment, rewrite it until it doesn't.
- **Every claimed output must be real.** If you show an `output` block, you ran the program and pasted what it printed.
- **Validate before you push:**

  ```
  node scripts/validate.mjs --fix
  node scripts/run-samples.mjs <course-id>
  ```

  PRs that fail `validate.mjs` will be sent back by the robot before a human ever reads them.

## The mechanics

1. Fork, branch from `main`, make your change.
2. Run the validators (above).
3. Open a PR. For content changes, say which course and lessons; for engine changes, say what you tested in the browser.

Small PRs merge fast. A PR that touches one lesson is easier to review than one that touches ten.

## What reviewers look for

- Does the lesson still fit its `minutes` estimate?
- Do new samples follow the course's `run` policy (JavaScript: console-safe; everything else: complete, deterministic, stdin-free programs)?
- Do quiz wrong-answers represent real misconceptions?
- Does the voice still sound like the rest of the site — direct, plain, no cheerleading?

## Adding a language that isn't in the catalog

Open an issue first and make the case. The bar: real-world use, an accessible toolchain, and someone (you) willing to write at least the curriculum outline. The catalog holding at a round 50 is a nice-to-have, not a law.
