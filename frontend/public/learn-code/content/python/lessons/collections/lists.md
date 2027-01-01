---
title: Lists
---

Say you're logging the daily high temperature for a week. With the tools you have so far, that means seven variables — `monday_high`, `tuesday_high`, and five more — plus seven `print` calls and no sane way to loop over any of it. Scale the idea to a month and the approach collapses entirely. The problem isn't the temperatures; it's that you have no way to keep many values under one name.

That is exactly what a list is: a single value that holds a sequence of other values, in order.

## Making a list and reaching inside

Square brackets and commas build a list; square brackets after its name reach into it:

```python run
temperatures = [61, 65, 68, 72, 70]
print(temperatures)
print(temperatures[0])
print(temperatures[4])
print(temperatures[-1])
print(len(temperatures))
```

```output
[61, 65, 68, 72, 70]
61
70
70
5
```

The number in brackets is called an index — the position of the item you want. Python counts positions from zero, so `temperatures[0]` is the first item and `temperatures[4]` is the fifth. Negative indexes count from the far end: `-1` is the last item, `-2` the one before it, which is why `temperatures[4]` and `temperatures[-1]` printed the same value here.

`len` is a built-in function like `print`: hand it a list and it reports how many items are inside. Ask for an index that doesn't exist — `temperatures[7]`, say — and Python raises an `IndexError`, naming the problem as precisely as ever.

## Lists change

A list isn't frozen at birth. You can grow it, replace items, and remove them:

```python run
errands = ["post office", "pharmacy", "bakery"]
errands.append("hardware store")
errands[0] = "bank"
print(errands)
last = errands.pop()
print(last)
print(errands)
```

```output
['bank', 'pharmacy', 'bakery', 'hardware store']
hardware store
['bank', 'pharmacy', 'bakery']
```

`append` adds an item at the end. The word after the dot is a method — a function that belongs to a particular value — and you'll meet many more of them. Assigning to `errands[0]` replaces whatever was at that position. `pop` removes the last item and hands it back, which is why you can catch it in a variable like `last`.

There's a word for all this: lists are *mutable*, meaning you can change one in place after it's made. Hold onto that term — it earns its keep in the next lesson.

## Slices

An index gets you one item; a slice gets you a run of them:

```python run
scores = [88, 92, 79, 95, 84, 67]
print(scores[1:4])
print(scores[:3])
print(scores[3:])
```

```output
[92, 79, 95]
[88, 92, 79]
[95, 84, 67]
```

`scores[1:4]` means "start at index 1, stop *before* index 4" — three items, not four. Excluding the stop feels odd at first, but it keeps the arithmetic clean: the slice `[1:4]` contains 4 minus 1 items. Leave off the start and the slice runs from the beginning; leave off the stop and it runs to the end. A slice is a new list — the original stays untouched.

## Loops, meet lists

You met `for` in the company of `range`, but `for` walks any collection directly, no counting required:

```python run
prices = [4.50, 12.00, 3.25]
total = 0
for price in prices:
    total = total + price
print(total)
```

```output
19.75
```

The accumulator pattern from the loops module works unchanged — start `total` at zero, fold each price in. Notice there isn't an index in sight: `for price in prices` hands you each item itself, in order.

You can also ask whether a list contains something without writing any loop at all, using the `in` operator:

```python run
cart = ["milk", "eggs", "bread"]
print("eggs" in cart)
print("coffee" in cart)
```

```output
True
False
```

`in` produces a plain boolean, so it drops straight into any `if` or `while` condition you care to write.

## Two ways to sort

Python will give you a sorted list two different ways, and the difference matters:

```python run
ages = [34, 19, 27, 41]
print(sorted(ages))
print(ages)
ages.sort()
print(ages)
```

```output
[19, 27, 34, 41]
[34, 19, 27, 41]
[19, 27, 34, 41]
```

`sorted` is a built-in function: it hands back a *new* list in ascending order and leaves the original alone — the second line proves `ages` survived unharmed. The `sort` method is the mutable move: it reorders the list itself, in place.

::: warn
`sort` returns nothing. Write `ages = ages.sort()` and you'll replace your list with `None`, Python's value for "nothing here". Almost everyone gets bitten by this exactly once.
:::

```quiz
{
  "question": "Given `colors = [\"red\", \"green\", \"blue\"]`, what is `colors[1]`?",
  "options": [
    "`\"red\"`, because indexes start at 1",
    "`\"green\"`, because indexes start at 0",
    "`\"blue\"`, because 1 counts from the end",
    "An `IndexError`"
  ],
  "answer": 1,
  "explain": "Python counts positions from zero: `colors[0]` is `\"red\"`, so `colors[1]` is `\"green\"`. Counting from the end is what negative indexes like `colors[-1]` are for."
}
```

```quiz
{
  "question": "After `ranked = scores.sort()`, what is `ranked`?",
  "options": [
    "A sorted copy of `scores`",
    "The same list `scores` refers to",
    "`None`, because `sort` reorders in place and returns nothing",
    "An error — lists can't be assigned from a method call"
  ],
  "answer": 2,
  "explain": "`sort` mutates the list and hands back `None`. When you want a sorted copy to assign somewhere, use `sorted(scores)` and leave the original alone."
}
```

Lists are built for change — append, pop, reorder. But some groups of values should never change after they're made: a pair of map coordinates, a calendar date. Python has a collection that promises exactly that, and it's next: Tuples.
