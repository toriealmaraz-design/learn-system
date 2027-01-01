---
title: Tuples
---

Some values only make sense together, in a fixed shape. A point on a map is a latitude and a longitude — always two numbers, always in that order. A color on a screen is red, green, blue. A list could hold them, but a list makes a promise you don't want here: *this can grow, shrink, and be reordered.* Nothing about a coordinate should ever grow.

A tuple is Python's collection for exactly this: a sequence, like a list, that cannot change once made.

## Parentheses instead of brackets

```python run
position = (48.8584, 2.2945)
print(position)
print(position[0])
print(len(position))
```

```output
(48.8584, 2.2945)
48.8584
2
```

Reading a tuple works exactly as it does with lists: index from zero, negative indexes from the end, `len` for the size, slices if you want them. The difference is one-way glass — you can look, but you can't touch.

## No changes, ever

```python
rgb = (255, 200, 0)
rgb[0] = 128
```

```output
TypeError: 'tuple' object does not support item assignment
```

Tuples are *immutable* — the opposite of mutable, the word you picked up in the Lists lesson. No `append`, no `pop`, no assigning to a position. This isn't Python being difficult; it's a guarantee. Any code, anywhere in your program, that holds this tuple knows nobody can quietly rearrange it. The guarantee also communicates intent to the humans reading your code: a tuple says "this shape is settled", the way a list never can. The working rule: use a list for many things of the same kind that come and go — errands, scores, temperatures — and a tuple for a fixed shape where each position *means* something: latitude then longitude, red then green then blue. Need a changed version anyway? Build a new tuple from the parts and assign it; the variable can move to a new tuple even though no tuple itself ever changes.

::: note
The parentheses are usually optional — `position = 48.8584, 2.2945` builds the same tuple, because the commas do the real work. That's also why a one-element tuple needs a trailing comma: `(7)` is just the number 7 wrapped in grouping parentheses, while `(7,)` is a tuple.
:::

## Unpacking

Tuples earn their keep when you take them apart. Unpacking assigns each element to its own name in a single line:

```python run
launch_date = (2031, 5, 14)
year, month, day = launch_date
print(year)
print(month)
print(day)
```

```output
2031
5
14
```

Three names on the left, three elements on the right, matched up by position. The counts must agree — unpack a three-element tuple into two names and Python raises a `ValueError` on the spot rather than guessing which value you meant to drop. That loudness is a feature: shape mistakes surface at the exact line where they happen.

## The swap

Unpacking enables a small classic. Swapping two variables normally needs a third to hold one value while the other moves; in Python it's one line:

```python run
first_place = "Ana"
second_place = "Ravi"
first_place, second_place = second_place, first_place
print(first_place, second_place)
```

```output
Ravi Ana
```

The right-hand side builds a tuple — parentheses optional, remember — and the left-hand side unpacks it. Both old values are captured before either name is reassigned, so nothing is lost in transit.

```quiz
{
  "question": "Which of these creates a tuple containing the single number 7?",
  "options": [
    "`(7)`",
    "`(7,)`",
    "`[7]`"
  ],
  "answer": 1,
  "explain": "Commas make tuples; parentheses only group. `(7)` is just the number 7, and `[7]` is a one-element list. The trailing comma in `(7,)` is what makes it a tuple."
}
```

```quiz
{
  "question": "What happens when you run `point = (3, 4)` and then `point[0] = 5`?",
  "options": [
    "`point` becomes `(5, 4)`",
    "Python silently builds a new tuple `(5, 4)` and rebinds `point` to it",
    "Python raises a `TypeError`, because tuples are immutable",
    "Python raises an `IndexError`"
  ],
  "answer": 2,
  "explain": "Item assignment is exactly what tuples refuse to support — that refusal is their whole contract. To get `(5, 4)` you'd build a new tuple yourself and assign it deliberately."
}
```

Indexing by position works when position carries the meaning. Just as often you want to look values up by *name* — the price of a latte, the stock count for a wrench. That's the job of Python's most useful collection, and it's next: Dictionaries.
