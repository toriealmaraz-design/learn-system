---
title: Sets
---

A workshop signup form has been live for a week, and the resulting list of usernames is a mess: some people clicked submit twice, one enthusiast three times. The question "how many actual people signed up" is not a question about a list — order doesn't matter, repeats don't matter. It's a question about *which distinct things are present*. Python has a collection built for precisely that: the set, which holds each value at most once and doesn't bother keeping an order.

## Duplicates, gone

```python run
signups = ["ana", "ravi", "ana", "chen", "ravi", "ana"]
unique = set(signups)
print(len(unique))
print(sorted(unique))
```

```output
3
['ana', 'chen', 'ravi']
```

`set()` converts any collection into a set, and the repeats simply vanish in the conversion. Six signups, three people, one line.

Because a set has no order, it has no indexes either — `unique[0]` is an error — and printing one directly shows its elements in whatever arrangement Python pleases, which can differ from one run to the next. That's why the sample prints `sorted(unique)` instead: `sorted`, which you met with lists, accepts any collection and always hands back a list, here in alphabetical order.

## Membership is the whole job

Braces build a set directly — like a dictionary without the colons — and `add` grows one:

```python run
badges = {"python", "git"}
badges.add("sql")
badges.add("python")
print(len(badges))
print("sql" in badges)
print("rust" in badges)
```

```output
3
True
False
```

Adding `"python"` a second time did nothing: no error, no duplicate, the set just quietly holds one of each. And `in` is the operation sets were born for. Checking membership in a set is fast, and it *stays* fast when the set holds a million elements — the same check against a list slows down in proportion to the list's length, because Python has to walk it item by item.

## Set arithmetic

Sets borrow operators from mathematics that compare whole collections at once:

```python run
backend = {"priya", "marco", "jo"}
frontend = {"jo", "sam", "priya"}
print(sorted(backend & frontend))
print(sorted(backend | frontend))
print(sorted(backend - frontend))
```

```output
['jo', 'priya']
['jo', 'marco', 'priya', 'sam']
['marco']
```

`&` is intersection: elements in both sets — the people on both teams. `|` is union: elements in either — everyone involved. `-` is difference: elements in the first but not the second — backend-only people. Try answering "who's on both teams" with two lists, a loop, and an `if`, and you'll appreciate what one character just did.

Difference is the sneaky-useful one. Convert yesterday's subscriber list and today's into sets, subtract one way to find who joined, subtract the other way to find who left. Two lines that replace a page of careful loop-writing, with fewer places for a bug to hide.

## One trap

```python run
empty = {}
print(type(empty))
```

```output
<class 'dict'>
```

Empty braces do *not* make an empty set. Braces belonged to dictionaries first, so `{}` is an empty dictionary — `type`, a built-in that names the kind of any value, confirms it. When you need an empty set, write `set()`.

The shared braces aren't a coincidence. A set behaves like a dictionary that kept its keys and threw away its values, which is also why set elements obey the same rule dictionary keys do: they must be immutable. Strings, numbers, and tuples can go in a set; lists can't.

```quiz
{
  "question": "What is `len({2, 4, 4, 8, 8, 8})`?",
  "options": [
    "6",
    "3",
    "It raises an error, because sets forbid duplicates"
  ],
  "answer": 1,
  "explain": "Sets don't reject arriving duplicates — they quietly keep one of each. This set holds 2, 4, and 8, so its length is 3."
}
```

```quiz
{
  "question": "You need an empty set. Which expression creates one?",
  "options": [
    "`{}`",
    "`set()`",
    "`[]`",
    "`()`"
  ],
  "answer": 1,
  "explain": "`{}` is an empty dictionary, `[]` an empty list, and `()` an empty tuple. Braces only make a set when at least one element sits inside them, so the empty set is spelled `set()`."
}
```

All four collections are now yours. And much of what you'll do with them follows a single rhythm: start with an empty collection, loop over an existing one, add a transformed item each pass. Python compresses that entire rhythm into one expression — that's next, in Comprehensions.
