---
title: Example Lesson
---

Open with one or two short paragraphs that ground the lesson's single idea in a problem the learner can already feel. No "in this lesson we will" — start with the itch, then scratch it.

## A section heading in sentence case

Prose explains; code demonstrates. Static samples are plain fences with a language name:

```python
print("replace this with your language")
```

Add the `run` flag when the sample is a complete, deterministic program worth executing — it becomes a Run button for JavaScript courses and a REPL link for everything else:

```python run
print("hello from the template")
```

```output
hello from the template
```

An `output` block must contain exactly what the program prints. Run it yourself; paste the result.

## Callouts, sparingly

::: tip
At most two callouts per lesson. Kinds: note, tip, warn, deep.
:::

## Checkpoint

```quiz
{
  "question": "When does a code fence get the `run` flag?",
  "options": [
    "On every code block, always",
    "When the sample is a complete program the learner can sensibly execute",
    "Only in JavaScript courses"
  ],
  "answer": 1,
  "explain": "Fragments stay static. Complete, deterministic programs earn the run flag — the engine decides whether that means an in-browser runner or a REPL link."
}
```

Close with a sentence that bridges to the next lesson by name.
