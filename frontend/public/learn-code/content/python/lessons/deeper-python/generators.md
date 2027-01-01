---
title: Generators
---

The `Countdown` class from the last lesson earned its keep, but look at the ratio: an `__init__` to store one number, an `__iter__` of pure boilerplate, and a `__next__` juggling a guard, a saved value, and a decrement in exactly the right order. Shuffle those lines and you count down from the wrong number, or never stop. All that machinery to say: three, then two, then one.

A generator lets you just say that.

## yield

```python run
def countdown(start):
    while start > 0:
        yield start
        start -= 1

for number in countdown(3):
    print(number)
```

```output
3
2
1
```

One new keyword, and it rewires how the function runs. A function with `yield` anywhere in its body is a generator function, and calling it executes none of the body. Instead, the call builds and returns a generator: a ready-made iterator, obeying last lesson's protocol to the letter. Each `next` runs the body until it reaches a `yield`, hands the yielded value out, and freezes right there — local variables intact, position remembered. The following `next` resumes on the line after the `yield`. When the function body ends, the generator raises `StopIteration` for you.

So the `for` loop above is doing nothing new: `iter` on a generator returns the generator itself, `next` drives it, `StopIteration` ends it. It's `Countdown` again — except the counter, the guard, and the "where was I" all live in the paused function instead of in attributes you maintain by hand.

## Watching it pause

Pausing mid-function is a strange enough idea to deserve direct evidence.

```python run
def briefing():
    print("generator starts")
    yield "first report"
    print("resumed")
    yield "second report"

updates = briefing()
print(next(updates))
print(next(updates))
```

```output
generator starts
first report
resumed
second report
```

Trace it against the output. `briefing()` printed nothing — proof the body didn't start. The first `next` ran from the top: `generator starts` appeared, execution reached the first `yield`, and `first report` came back to the caller. At that moment the function sits suspended mid-body. The second `next` woke it on the line after the `yield` — hence `resumed` — and ran to the second one. A third `next` would fall off the end of the body and raise `StopIteration`.

::: warn
Calling a generator function and never iterating it means the body never runs at all. Any argument checking or setup at the top of a generator waits for the first `next`, which may happen far from the call site — or never. A generator function that seems to "do nothing" when called is doing exactly what it should.
:::

## Laziness is the point

Everything so far could have been a list. The reason generators matter is that values are produced on demand, one at a time, and never stored. A generator walking a ten-gigabyte log file holds one line in memory. A generator built around `while True:` can yield forever, because nothing is computed until something asks.

Comprehensions have a lazy sibling. Swap the square brackets for parentheses and you get a generator expression: same clause syntax, but it builds a generator instead of a list.

```python run
squares = (n * n for n in range(1, 11))
print(sum(squares))
print(sum(squares))
```

```output
385
0
```

`sum` pulls one square at a time; a list of ten never exists. Then the second line: `0`. A generator expression is an iterator, and last lesson's rule applies — the first `sum` exhausted it, and the sum of no values is zero. No error, just a quietly wrong number, which makes this the sneakiest exhaustion bug in the family. One notational courtesy: when a generator expression is the only argument in a call, you may drop the inner parentheses and write `sum(n * n for n in range(1, 11))` — that's how you'll usually see them.

The payoff shows at scale. `[n * n for n in range(10_000_000)]` builds ten million results before you can touch the first; the parenthesized version holds one value at a time and finishes in the memory it started with.

```quiz
{
  "question": "What happens on the line `updates = briefing()` when `briefing` is a generator function?",
  "options": [
    "The body runs until the first `yield`, then pauses",
    "None of the body runs; `updates` receives a generator object awaiting its first `next`",
    "The whole body runs and `updates` receives a list of the yielded values",
    "Python raises an error because the function has no `return`"
  ],
  "answer": 1,
  "explain": "Calling a generator function only constructs the generator. Not even the first line of the body executes until something calls `next` — which is why the sample printed nothing at the call. Running-to-the-first-`yield` is the natural guess, but the pause comes before any of the body."
}
```

```quiz
{
  "question": "After `squares = (n * n for n in range(1, 11))`, `print(sum(squares))` runs twice. Why does the second print show `0`?",
  "options": [
    "The generator restarts, but `range` is empty on a second pass",
    "The generator is an iterator and was exhausted by the first `sum`; summing no values gives 0",
    "`sum` caches its first result and returns 0 to signal a repeat",
    "The second `sum` raises `StopIteration`, which prints as 0"
  ],
  "answer": 1,
  "explain": "Generator expressions obey iterator rules: one pass, no rewind. The first `sum` drained it; the second received nothing and returned an empty total. Rebuild the expression — or use a list comprehension — when you need multiple passes. `StopIteration` never escapes; consumers like `sum` absorb it as the end signal."
}
```

For two modules now you've stacked a line reading `@dataclass` on top of classes and taken it on faith. That `@` isn't special to dataclasses — it's a general mechanism, ordinary functions rewriting other functions, and you now hold every tool needed to open it up. Next: Decorators.
