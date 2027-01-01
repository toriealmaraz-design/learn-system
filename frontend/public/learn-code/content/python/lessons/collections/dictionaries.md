---
title: Dictionaries
---

Picture the till program for a café. A customer says "latte", and you need the price. With lists, you'd keep two of them side by side — drink names in one, prices in the other — then loop through the names to find the position of `"latte"` so you can index the prices. It works, barely, right up until someone inserts a drink into one list and forgets the other, and every price after it is silently wrong. What you actually want to state is one fact: *a latte costs 3.75.* Look things up by name, not by position.

That's a dictionary: a collection that maps keys to values.

## Keys and values

```python run
prices = {"espresso": 2.50, "latte": 3.75, "cappuccino": 3.25}
print(prices["latte"])
print(len(prices))
```

```output
3.75
3
```

Braces build a dictionary, and inside them go pairs: a key, a colon, a value, with commas between pairs. The names on the left are keys; the data on the right, values; the whole structure is a mapping from one to the other. Lookup uses square brackets, just as list indexing does — except what goes in the brackets is a key. Each key appears at most once; a dictionary holding two prices for `"latte"` wouldn't mean anything.

## Missing keys are loud

Ask for a key that isn't there — this fragment carries on from the menu above — and Python answers with its usual precision:

```python
print(prices["mocha"])
```

```output
KeyError: 'mocha'
```

Same family as `NameError` and `IndexError`: not "something failed", but exactly *which key* failed. There are two civilized ways to avoid it, and the next sample shows both alongside how dictionaries change.

## Growing and changing

Dictionaries are mutable in the same spirit as lists:

```python run
stock = {"hammer": 12, "wrench": 7}
stock["screwdriver"] = 25
stock["hammer"] = 11
print(stock)
print("wrench" in stock)
print(stock.get("drill", 0))
```

```output
{'hammer': 11, 'wrench': 7, 'screwdriver': 25}
True
0
```

One syntax, two jobs: assigning to a key that doesn't exist adds the pair, and assigning to one that does replaces its value. Note the printed order — dictionaries remember insertion order, so `screwdriver` sits at the end while `hammer`, though updated, keeps its original spot.

The last two lines are your defenses against `KeyError`. The `in` operator on a dictionary asks about keys, giving you a boolean to branch on. The `get` method looks a key up like brackets do, but with a net: if the key is missing, it hands back the fallback you supply — here, a stock count of `0` for the drill we don't carry — instead of raising.

## Looping over a dictionary

```python run
ages = {"amira": 34, "ben": 19, "chloe": 27}
for name in ages:
    print(name)
for name, age in ages.items():
    print(name, age)
```

```output
amira
ben
chloe
amira 34
ben 19
chloe 27
```

Loop over a dictionary and you get its keys, one per pass. When you want both halves, the `items` method produces each pair as a tuple, and the `for` line unpacks it — the same tuple unpacking from the previous lesson, now doing daily work. There's a `values` method too, for when only the right-hand column matters.

## The counting pattern

Here is the dictionary's signature move — tallying how often things occur:

```python run
votes = ["tea", "coffee", "tea", "water", "tea", "coffee"]
tally = {}
for drink in votes:
    if drink in tally:
        tally[drink] = tally[drink] + 1
    else:
        tally[drink] = 1
print(tally)
```

```output
{'tea': 3, 'coffee': 2, 'water': 1}
```

Walk the votes; the first time a drink appears, create its entry at 1; every time after, increment it. Read the loop until it feels inevitable, because this shape is everywhere: counting words, grouping records, indexing data by any property you care about all reduce to *loop, check, update a mapping*.

::: note
Keys must be immutable values — strings, numbers, tuples. A list can't be a key, and after the last two lessons you have the vocabulary to say why. Values face no such rule: they can be anything, including lists and other dictionaries.
:::

```quiz
{
  "question": "`stock` has no key `\"bolt\"`. What does `stock[\"bolt\"] = 40` do?",
  "options": [
    "Raises a `KeyError` — you can only assign to keys that already exist",
    "Adds the pair `\"bolt\": 40` to the dictionary",
    "Creates a separate variable named `stock[\"bolt\"]`",
    "Replaces the oldest pair to make room"
  ],
  "answer": 1,
  "explain": "Assignment never raises `KeyError`: it creates missing keys and overwrites existing ones. Only reading a missing key — `stock[\"bolt\"]` on the right-hand side of things — raises."
}
```

```quiz
{
  "question": "When `menu` is a dictionary, what does `for entry in menu:` give you on each pass?",
  "options": [
    "Each value",
    "Each key-value pair as a tuple",
    "Each key",
    "Each pair's position number"
  ],
  "answer": 2,
  "explain": "Plain iteration over a dictionary walks its keys. For the pairs you ask explicitly with `menu.items()`; for the values alone, `menu.values()`."
}
```

A dictionary maps keys to values. Sooner or later you'll notice a program where you don't care about the values at all — you only want to know *which things are present*. Python has a collection for exactly that stripped-down job, and it's next: Sets.
