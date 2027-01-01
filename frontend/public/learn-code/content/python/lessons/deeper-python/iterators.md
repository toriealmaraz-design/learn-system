---
title: Iterators
---

Since the Making Decisions module you've pointed `for` loops at lists, strings, ranges, dictionaries, and — in the files lesson — an open file, and every time the loop simply knew what to do. That should strike you as suspicious. A list sits fully formed in memory; a file lives on disk and might be ten gigabytes; a range is two numbers and a promise. One piece of syntax walks them all, which means they must all be answering the same question in the same way.

They are. The agreement is called the iteration protocol, it consists of two dunder methods, and once you've seen it you can make classes of your own loopable — and you'll know precisely what Python's most-typed statement has been doing all along.

## The loop, operated by hand

Two built-in functions expose the machinery. `iter` asks a value for its iterator; `next` asks that iterator for one value.

```python run
guests = ["Amira", "Jonas", "Priya"]
steps = iter(guests)
print(next(steps))
print(next(steps))
print(next(steps))
```

```output
Amira
Jonas
Priya
```

`iter(guests)` doesn't copy the list. It returns an iterator: a small object that keeps a position and hands over the next value each time `next` is called. Call `next` a fourth time here and the iterator raises `StopIteration` — an exception, kin to the ones from the Exceptions lesson, but used as a signal rather than a failure. It means "there are no more values", not "something broke".

That's the whole trick. `for guest in guests:` calls `iter(guests)` once, then calls `next` again and again, running the loop body with each value, until `StopIteration` arrives — which the loop catches silently and treats as the finish line. No counting, no indexing, no per-type special cases. Anything that can produce an iterator gets a `for` loop for free.

Two terms keep the rest of this module honest. An iterable is anything `iter` accepts: lists, strings, dictionaries, files, ranges. An iterator is the position-keeping object `iter` returns — the thing `next` drives. The distinction sounds fussy for about one more section, and then it starts explaining real bugs.

## Iterators run out

An iterator moves in one direction and never rewinds.

```python run
readings = iter([12.5, 12.7, 12.9])
print(list(readings))
print(list(readings))
```

```output
[12.5, 12.7, 12.9]
[]
```

The first `list(...)` drives the iterator to exhaustion, collecting every value. The second finds nothing left and builds an empty list — no error, just silence. The underlying list of readings is unharmed and reusable, because each call to `iter` on a list manufactures a fresh iterator. It's the iterator that's one-shot, not the data.

This is also the honest explanation of behavior you've already met: an open file serves as its own iterator over its lines, so looping over the same file object a second time yields nothing — the position reached the end of the file and stayed there. And notice what an iterator refuses to do: produce values before it's asked. A file iterator holds one line at a time, never the whole ten gigabytes. That on-demand habit is called laziness, and the next lesson is built on it.

## Making your own class loopable

The protocol is public, and the Dunder Methods lesson taught you the bargain: implement the agreed names and Python's syntax picks your class up. `iter(x)` calls `x.__iter__()`; `next(x)` calls `x.__next__()`.

```python run
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current == 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

for number in Countdown(3):
    print(number)
```

```output
3
2
1
```

`__iter__` answers "give me your iterator" with `self` — this object tracks its own position, the way a file does. `__next__` does the real work: while values remain it saves one, moves the position, and returns what it saved; when the count hits zero it raises `StopIteration`, which every `for` loop reads as "done". Nothing else is required. `Countdown` now works anywhere iterables work: `list(Countdown(5))`, `sum(Countdown(100))`, `for number in Countdown(3)`.

::: note
Everything that consumes sequences speaks this protocol: `for`, `list`, `tuple`, `sum`, `max`, `sorted`, the `in` operator, comprehensions. Teach one class to iterate and the whole language accepts it.
:::

```quiz
{
  "question": "What does `for guest in guests:` actually do?",
  "options": [
    "Calls `iter(guests)` once, then `next` repeatedly until `StopIteration` is raised",
    "Looks up `guests[0]`, `guests[1]`, and so on until the index runs out",
    "Asks `len(guests)` first, then counts up to that number",
    "Copies the list and removes one element per pass until it's empty"
  ],
  "answer": 0,
  "explain": "The loop is protocol all the way down: one `iter` call, then `next` until the `StopIteration` signal, which it absorbs as the normal end. That's why it works identically on lists, files, and ranges — no lengths or indexes involved, which is fortunate, since a file has neither."
}
```

```quiz
{
  "question": "`positions = iter(waypoints)` runs, then `list(positions)` returns all the values. What does a second `list(positions)` return?",
  "options": [
    "The same values again, since `waypoints` is unchanged",
    "An empty list — the iterator was exhausted by the first call and never rewinds",
    "It raises `StopIteration` and halts the program",
    "The values in reverse order"
  ],
  "answer": 1,
  "explain": "Iterators are one-shot. The first `list` drove `positions` to the end, and there it stays. The `waypoints` list itself is fine — call `iter` on it again for a fresh iterator. And `StopIteration` never escapes: `list` catches it internally, exactly like `for` does."
}
```

`Countdown` works, but tally the cost: three methods and a hand-maintained counter to express an idea you could say aloud in five words. Python can write all of that bookkeeping for you, starting from one ordinary-looking function. That's Generators.
