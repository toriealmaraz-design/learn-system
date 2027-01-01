---
title: break, continue, and loop else
---

Say you want to know whether 91 is evenly divisible by anything — maybe you're splitting 91 chairs into equal rows. You loop over candidate divisors, and on the sixth try you find one. The question is answered. But the loop doesn't know that: it will grind through the remaining eighty-odd candidates anyway, doing work whose result you'll ignore. Loops need an emergency exit, and a way to skip a single iteration, and — this one is Python's own oddity — a way to know whether the exit was ever used.

## break: stop the whole loop

`break` ends the loop immediately. Not the current iteration — the entire loop. Execution jumps to the first line after the block. Here it is finding the smallest divisor of 91, using the remainder operator `%` you met back in Numbers and Math — a remainder of zero means the division came out even:

```python run
for candidate in range(2, 91):
    if 91 % candidate == 0:
        print("91 divides by", candidate)
        break
```

```output
91 divides by 7
```

The loop tests 2, 3, 4, 5, 6 — remainders all nonzero — then hits 7, prints, and breaks. Candidates 8 through 90 are never tried. Notice the structure: the `if` sits indented inside the `for`, and the `break` sits inside the `if`. Nesting blocks inside blocks is how the two statements you already know combine into something new — a loop that searches.

## continue: skip this iteration

Where `break` abandons the loop, `continue` abandons only the current iteration: the rest of the block is skipped and the loop moves straight on to the next item. Many buildings pretend the 13th floor doesn't exist; here's an elevator panel that agrees:

```python run
for floor in range(10, 16):
    if floor == 13:
        continue
    print("Floor", floor)
```

```output
Floor 10
Floor 11
Floor 12
Floor 14
Floor 15
```

When `floor` is 13, `continue` fires, the `print` is skipped, and the loop carries on with 14. The loop still completes all six iterations — one of them just does nothing. Use `continue` sparingly: when the skip-condition is simple, `if floor != 13:` around the print reads just as well. `continue` earns its place when the "skip this one" checks would otherwise bury the real work under indentation.

## else: did the loop break, or finish?

Back to the divisor search, with a harder question: is 97 *prime* — divisible by nothing but 1 and itself? Now the interesting case is the loop finding no divisor at all. You need to know whether the loop broke early or ran to completion, and Python has a dedicated clause for exactly that:

```python run
number = 97
for candidate in range(2, number):
    if number % candidate == 0:
        print(number, "divides by", candidate)
        break
else:
    print(number, "is prime")
```

```output
97 is prime
```

An `else` attached to a loop — aligned with the `for`, not with the `if` — runs only if the loop finished without hitting `break`. Here no candidate from 2 to 96 divides 97, no `break` ever fires, so the `else` runs. Change one line and the story flips:

```python run
number = 91
for candidate in range(2, number):
    if number % candidate == 0:
        print(number, "divides by", candidate)
        break
else:
    print(number, "is prime")
```

```output
91 divides by 7
```

The `break` fires, so the `else` is skipped. Without this clause you'd need a boolean flag: set `found_divisor = False` before the loop, flip it to `True` beside the `break`, test it with an `if` afterward. The loop `else` replaces all three lines. All three statements in this lesson work with `while` loops too — and `while True:` with a `break` inside is a common idiom for "loop until I say otherwise", where the exit condition lives mid-block instead of at the top.

::: warn
Read a loop's `else` as "no break", because the keyword suggests two wrong meanings people actually assume: that it pairs with the `if` inside the loop, or that it runs when the loop had zero iterations. Neither is true — it belongs to the loop, and a loop with zero iterations never breaks, so its `else` *does* run.
:::

## Checkpoint

```quiz
{
  "question": "When does the `else` clause attached to a `for` loop run?",
  "options": [
    "When the loop had zero iterations",
    "When the loop completed without executing `break`",
    "When the `if` inside the loop was `False` on the final iteration",
    "Never — `else` can only follow `if`"
  ],
  "answer": 1,
  "explain": "Loop `else` means \"the loop was never broken out of\". A zero-iteration loop also never breaks, so its `else` runs too — but that's a consequence of the rule, not the rule itself. The `if` inside the loop has its own separate story."
}
```

```quiz
{
  "question": "A loop over `range(1, 6)` hits `continue` when the number is 3. What happens?",
  "options": [
    "The loop ends immediately at 3",
    "The rest of that iteration is skipped and the loop moves on to 4",
    "The iteration for 3 is retried from the top",
    "Python raises an error, because `continue` only works in `while` loops"
  ],
  "answer": 1,
  "explain": "`continue` gives up on the current iteration only; the loop itself survives and proceeds to the next item. Ending the whole loop is `break`'s job, and both statements work in `for` and `while` loops alike."
}
```

So far everything you've looped over was a string or a range. The next module opens with *Lists* — Python's workhorse for holding many values in one place, and the thing your loops have been waiting for.
