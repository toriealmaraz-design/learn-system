---
title: while Loops
---

Suppose you put 1,000 in a savings account earning 4% a year and want to know how long until it doubles. You could multiply by 1.04, then again, then again, pasting the same line down the file — but how many times? You don't know; finding out is the whole point. What you can say precisely is the rule: *keep going while the balance is under 2,000*. Python has a statement that says exactly that.

## Anatomy of a while loop

Start with something simpler than money — a countdown:

```python run
count = 3
while count > 0:
    print(count)
    count = count - 1
print("Liftoff")
```

```output
3
2
1
Liftoff
```

The shape should look familiar: a keyword, a condition, a colon, an indented block. It's the same anatomy as `if`, with one changed rule. An `if` checks its condition once and runs its block at most once. A `while` checks the condition, runs the block if it's `True`, then goes back and checks again — around and around until the check comes up `False`, at which point execution continues past the block. Each trip through is called an *iteration*.

Walk it: `count` is 3, `3 > 0` holds, so the block prints 3 and drops `count` to 2. Check again, print 2, drop to 1. Check, print 1, drop to 0. Check: `0 > 0` is `False`. The loop is done and `"Liftoff"` prints.

The line `count = count - 1` is what makes the whole thing work. The condition watches `count`, so something inside the block has to change `count`, or the answer to the check can never change either.

## Loops that discover answers

Now the savings question. The number of iterations is unknown — and irrelevant, because the condition does the deciding:

```python run
balance = 1000.0
years = 0
while balance < 2000.0:
    balance = balance * 1.04
    years = years + 1
print("Doubled after", years, "years")
```

```output
Doubled after 18 years
```

Each iteration applies one year of interest and counts it. The loop runs as many times as the arithmetic demands and not one more. This is the signature use of `while`: repeating until a condition you can state is reached, when the count of repetitions is something the program figures out rather than something you knew going in.

## The loop that never ends

Delete the line that changes the watched variable and the machinery turns against you:

```python
count = 3
while count > 0:
    print(count)
```

`count` stays 3 forever, `3 > 0` stays `True` forever, and this program prints 3 until you stop it by force. This is an *infinite loop*, and every programmer writes one eventually — usually by forgetting the update line, occasionally by updating in the wrong direction.

::: tip
When a program seems to hang, or floods the screen, press Ctrl+C in the terminal. It interrupts the running program and hands you back control. Then look at the loop and ask: what does the condition watch, and does the body actually change it?
:::

## The loop that never starts

The condition is checked *before* the first iteration, not after. If it's already `False`, the body runs zero times:

```python run
stock = 0
while stock > 0:
    print("Selling one")
    stock = stock - 1
print("Sold out")
```

```output
Sold out
```

Nothing sells because there was nothing to sell — which is correct behavior, not a bug. A `while` loop's body runs zero or more times. Code after the loop can't assume the body ran even once, the same way code after an `if` can't assume the branch was taken.

## Checkpoint

```quiz
{
  "question": "When does a `while` loop check its condition?",
  "options": [
    "Once, before the first iteration only",
    "After each iteration, so the body always runs at least once",
    "Before every iteration, including the first — so the body may run zero times"
  ],
  "answer": 2,
  "explain": "The check comes first, every time. If the condition is `False` on the very first check, the body is skipped entirely. Some languages have a loop that checks afterward; Python's `while` is not one of them."
}
```

```quiz
{
  "question": "`count` starts at 5, the loop is `while count > 0:`, and the body runs `count = count - 2`. How many times does the body run?",
  "options": [
    "2",
    "3",
    "5",
    "Forever — `count` skips over 0 and never equals it"
  ],
  "answer": 1,
  "explain": "The values go 5, 3, 1, then -1. The condition is `count > 0`, not `count == 0`, so skipping past zero still stops the loop: `-1 > 0` is `False`. Three iterations. Writing conditions with `>` rather than `==` is exactly what makes them safe against skips like this."
}
```

Look back at the countdown: three lines of bookkeeping — set up the counter, test it, decrement it — wrapped around one line of actual work. Counting is so common that Python has a second loop that does the bookkeeping for you. That's *for Loops and range*.
