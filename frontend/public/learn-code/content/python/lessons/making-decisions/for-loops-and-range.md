---
title: for Loops and range
---

The countdown in the last lesson needed three pieces of bookkeeping: create a counter, test it, and remember to change it — forget the last one and the loop runs forever. But most loops in real programs aren't "repeat until some condition changes". They're "do this once for each item" or "do this exactly N times", and for those, Python has a loop that carries no risk of forgotten counters, because it does the counting itself.

## Looping over a sequence

A `for` loop walks through a sequence, one item at a time. The only sequence you've met so far is the string, so start there:

```python run
for letter in "code":
    print(letter)
```

```output
c
o
d
e
```

Read it aloud and it explains itself: for each letter in `"code"`, print the letter. `letter` is the *loop variable* — a regular variable that the loop assigns for you. On the first iteration it holds `"c"`, on the second `"o"`, and so on until the string runs out, at which point the loop ends. No condition, no counter, no update line: the sequence itself decides how many iterations happen.

You choose the loop variable's name, and the usual honesty rule applies. `for letter in "code"` reads like English; `for x in "code"` reads like algebra homework.

## range: counting without a counter

For "do this N times", Python gives you `range`, which manufactures a sequence of numbers on demand:

```python run
for lap in range(3):
    print("Lap", lap)
```

```output
Lap 0
Lap 1
Lap 2
```

`range(3)` produces 0, 1, 2 — three numbers, starting at 0 and stopping *before* 3. Both halves of that sentence surprise people. Python counts from zero, and `range` never includes its stop value. The payoff for the odd-looking convention: `range(n)` always yields exactly `n` iterations, which is usually the thing you actually care about.

::: note
Stopping just before the end value is called a *half-open* range, and Python uses the convention everywhere. It has a tidy side effect: `range(0, 5)` and `range(5, 10)` meet perfectly, sharing no number and skipping none.
:::

## Start, stop, step

With two arguments, `range` takes a start and a stop:

```python run
for year in range(2024, 2029):
    print(year)
```

```output
2024
2025
2026
2027
2028
```

Again the stop value is excluded: this covers five years, 2024 through 2028. A third argument sets the *step* — the gap between values — and a negative step counts downward:

```python run
for seconds_left in range(10, 0, -2):
    print(seconds_left)
```

```output
10
8
6
4
2
```

The stop value 0 is excluded here too, which is why the countdown ends at 2 rather than 0. One argument, two, or three: `range(stop)`, `range(start, stop)`, `range(start, stop, step)`.

## The accumulator pattern

Loops become genuinely useful when iterations build on each other. Here's a program that totals the day numbers of one week — how many day-slots a daily habit takes in its first seven days, 1 + 2 + ... + 7:

```python run
total = 0
for day in range(1, 8):
    total = total + day
print("Total:", total)
```

```output
Total: 28
```

`total` starts at 0 *before* the loop, each iteration folds the current value into it, and the answer is read *after* the loop. This shape — initialize, accumulate, report — is called the accumulator pattern, and you will write it hundreds of times: summing prices, counting matches, building up results. Only the middle line changes; the shape stays.

## for or while?

Both loops repeat a block; the difference is who decides when to stop. Use `for` when the iterations are laid out in advance — each character of a string, each number in a range. Use `while` when you're repeating until something becomes true and the number of iterations is the unknown, like the savings balance from the previous lesson. If you catch yourself writing a `while` loop with a counter you set up, test, and increment by hand, that's a `for` loop wearing a disguise.

## Checkpoint

```quiz
{
  "question": "How many lines does `for lap in range(5): print(lap)` print, and what is the last one?",
  "options": [
    "5 lines, ending with `4`",
    "5 lines, ending with `5`",
    "4 lines, ending with `4`",
    "6 lines, ending with `5`"
  ],
  "answer": 0,
  "explain": "`range(5)` produces 0, 1, 2, 3, 4 — five numbers, because counting starts at 0, and no 5, because the stop value is excluded. Exactly `n` iterations from `range(n)` is the whole point of the convention."
}
```

```quiz
{
  "question": "You want to keep applying interest to a balance until it passes a target, and you don't know how many passes that will take. Which loop fits?",
  "options": [
    "A `for` loop over `range`, because `for` loops are the newer tool",
    "A `while` loop, because it repeats as long as a condition holds",
    "Either — the two loops are interchangeable in all cases"
  ],
  "answer": 1,
  "explain": "`for` needs a sequence whose length is settled up front. When the stopping point depends on a condition and the iteration count is what you're trying to discover, `while` is the honest tool."
}
```

Both of your loops so far run to the end of their sequence or condition, every time. But sometimes you learn halfway through that you're finished — or that this particular iteration should be abandoned. That's *break, continue, and loop else*.
