# Writing lessons for NexusLearn

This guide is the quality bar. Every lesson in every course follows it, whichever language it teaches.

## The shape of a lesson

A lesson is one Markdown file. It teaches one idea in 500–1,100 words of prose, shows that idea in 2–6 code blocks, and ends with at least one checkpoint quiz. A learner should finish in roughly the `minutes` estimate its course.json entry promises.

Structure that works:

1. Frontmatter with the lesson `title`.
2. An opening of one or two short paragraphs that grounds the idea in a problem the learner can already feel. No throat-clearing, no "In this lesson, we will…".
3. Sections under `##` headings. Each section: a little prose, then code, then prose explaining what the code just demonstrated.
4. One or two `quiz` blocks at the end, under a final section or standing alone.
5. A closing sentence or two that bridges to the next lesson by name.

## Voice

Write like a good teacher at a whiteboard: direct, plain, occasionally dry. Address the learner as "you". Contractions are fine. Humor is welcome when it costs nothing — a wry aside, not a comedy routine.

Never:

- Exclamation-mark enthusiasm ("Amazing! You did it!").
- Filler transitions ("Now, let's dive in and explore…").
- Marketing verbs: unleash, empower, supercharge, unlock.
- Apologizing for the material ("This might seem scary, but…").

Define every piece of jargon the first time it appears, then use it without apology. Assume an intelligent adult who has never programmed — for beginner modules — or who has completed every prior lesson, for everything else. Later lessons may and should use ideas from earlier ones.

## Code samples

Explain code in the prose around it, not in comments inside it. Samples should be comment-free; the sole exception is a lesson whose actual topic is comment syntax. Keep samples short — the ideal is the smallest program that makes the idea undeniable. Prefer runnable, complete programs over fragments; when you must show a fragment, make that obvious in the surrounding prose.

Names inside samples should be honest and concrete (`price`, `retries`, `find_shortest`), never metasyntactic mush (`foo`, `my_var`, `data2`) unless the lesson is about naming itself.

Every code sample that claims an output must be correct. If you show an `output` block, it must be exactly what the program prints.

## Block reference

Prose is plain Markdown: paragraphs, `##`/`###` headings, `**bold**`, `*italic*`, `` `inline code` ``, links, lists, blockquotes, tables, and `---` rules.

Fenced blocks carry everything else:

````markdown
```python
print("a static, highlighted sample")
```

```python run
print("adds a run affordance — in-browser for JavaScript, a REPL link otherwise")
```

```output
adds a run affordance — in-browser for JavaScript, a REPL link otherwise
```

```quiz
{
  "question": "What does the `run` flag on a code fence do?",
  "options": [
    "Nothing — it's decorative",
    "Marks the sample as executable, so the reader can run it",
    "Runs the code at build time"
  ],
  "answer": 1,
  "explain": "The engine wires a Run button (JavaScript) or a REPL link (everything else) onto blocks marked `run`."
}
```
````

Callouts, used sparingly — at most two per lesson:

```markdown
::: note
A fact worth setting off from the main flow.
:::

::: tip
A working habit or shortcut.
:::

::: warn
A mistake people actually make, and its consequence.
:::

::: deep
Optional depth for the curious — safe to skip on first read.
:::
```

Quiz rules: three or four options, exactly one correct (`answer` is its zero-based index), wrong options must be plausible — real misconceptions, not jokes — and `explain` should teach, not just confirm.

## What lessons are not

Not reference documentation: don't enumerate every method. Not a blog post: no personal anecdotes. Not a transcript: never write "as we saw above" more than once, and never "as you remember". Each lesson stands alone well enough that a returning learner can re-enter cold.
