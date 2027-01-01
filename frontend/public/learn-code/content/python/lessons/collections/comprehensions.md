---
title: Comprehensions
---

By now you've written this shape more than once: create an empty list, loop over an existing collection, append something to the new list on every pass. Here it is again, doubling a batch of sensor readings for calibration:

```python run
readings = [3.1, 4.7, 2.2, 5.0]
doubled = []
for reading in readings:
    doubled.append(reading * 2)
print(doubled)
```

```output
[6.2, 9.4, 4.4, 10.0]
```

Four lines of machinery, and the actual idea — *a new list where every element is the old one times two* — is smeared across all of them. Python considers this pattern so central that it has dedicated syntax for it.

## The loop, folded into a line

```python run
readings = [3.1, 4.7, 2.2, 5.0]
doubled = [reading * 2 for reading in readings]
print(doubled)
```

```output
[6.2, 9.4, 4.4, 10.0]
```

That bracketed expression is a list comprehension. Read it from the middle out: `for reading in readings` is the same loop as before, and to its left sits the expression to keep on each pass, `reading * 2`. The surrounding brackets say the results collect into a new list. Nothing new is happening at runtime — the loop-and-append machinery is identical. What changed is the reading experience: the transformation now sits up front, where your eye lands first, and the whole intent fits in one glance.

## Filtering

A comprehension can also skip items. Add an `if` at the end:

```python run
scores = [88, 42, 95, 61, 30, 74]
passing = [score for score in scores if score >= 60]
print(passing)
print(len(passing))
```

```output
[88, 95, 61, 74]
4
```

The condition examines each original element, and only the ones that pass make it through the expression into the new list. Here the expression is just `score` itself — a comprehension that filters without transforming is perfectly respectable. The clause order is fixed and worth internalizing: expression, then loop, then filter. *What* to keep, *from where*, *under what condition*.

## Dictionaries and sets have them too

Swap the brackets for braces and you can comprehend your way into the other collections:

```python run
words = ["kiwi", "fig", "banana", "cherry"]
lengths = {word: len(word) for word in words}
print(lengths)
sizes = {len(word) for word in words}
print(sorted(sizes))
```

```output
{'kiwi': 4, 'fig': 3, 'banana': 6, 'cherry': 6}
[3, 4, 6]
```

With a colon in the expression — `word: len(word)` — braces build a dict comprehension: each word becomes a key mapped to its length. (`len` counts characters when handed a string, just as it counts items in a list.) Without the colon, braces build a set comprehension, and since `"banana"` and `"cherry"` share a length, the set quietly collapses the duplicate — exactly what sets do, displayed through `sorted` as usual so the output is predictable.

## Knowing when to stop

Comprehensions can nest and stack, and that power is a trap:

```python
grid = [[row * 3 + col for col in range(3)] for row in range(3)]
```

This is legal Python, and it builds a three-by-three grid of the numbers zero through eight — but you almost certainly didn't read that from the code, because doing so means unwinding two loops in your head. The honest rule: a comprehension earns its place when it says *one* thing — a transform, maybe a filter, done. The moment you need to read it twice, or you want several steps per item, write the plain loop instead. Both versions run the same; only one of them can be read at a glance by the next person, who is usually you in three months. Nobody was ever promoted for line count.

```quiz
{
  "question": "What does `[n * n for n in range(4)]` produce?",
  "options": [
    "`[1, 4, 9, 16]`",
    "`[0, 1, 4, 9]`",
    "`[0, 1, 2, 3]`",
    "`[16]`"
  ],
  "answer": 1,
  "explain": "`range(4)` yields 0, 1, 2, 3 — starting from zero, as ranges do — and the expression squares each one, giving `[0, 1, 4, 9]`."
}
```

```quiz
{
  "question": "What does `[price * 2 for price in prices if price > 10]` build?",
  "options": [
    "Every price doubled, keeping only results over 10",
    "A new list of the prices over 10, each doubled",
    "The original list, with prices over 10 doubled in place",
    "A list of `True` and `False`, one per price"
  ],
  "answer": 1,
  "explain": "The `if` tests each original element before the expression runs: prices over 10 pass the filter, then get doubled into the new list. The original list is never touched — a comprehension always builds something new."
}
```

You can now hold data in four shapes and reshape any of them in a line. The next step is doing the same for behavior: naming a computation once so you can reuse it everywhere. That's where the next module begins, with Defining Functions.
