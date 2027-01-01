---
title: String Methods
---

Real data is messy. A signup form hands you `"   Amira Hassan  "` because someone's thumb grazed the space bar. One customer types her email as `Amira@Example.COM`, then tries to log in as `amira@example.com` and swears it's the same address. Before your program can compare, store, or count anything, it usually has to clean it first — and strings ship with a toolkit built for exactly that.

You've called methods before: `append` on lists, `get` on dictionaries. A method is a function that belongs to a value, reached with a dot. Strings have dozens of them. This lesson covers the handful you'll reach for constantly.

## Trimming the edges

`strip` returns a copy of the string with the whitespace removed from both ends:

```python run
raw = "   Amira Hassan  "
name = raw.strip()
print(name)
print(len(raw), len(name))
```

```output
Amira Hassan
17 12
```

Seventeen characters in, twelve out — the three leading spaces and two trailing ones are gone, while the space between the names survives. `strip` only touches the ends. Its siblings `lstrip` and `rstrip` trim just the left or right side.

## The same text in different cases

To Python, `A` and `a` are entirely different characters, which is why the two spellings of that email refuse to match:

```python run
signup = "Amira@Example.COM"
on_file = "amira@example.com"
print(signup == on_file)
print(signup.lower() == on_file)
```

```output
False
True
```

`lower` returns an all-lowercase copy; `upper` does the opposite. The trick for comparing text that humans typed is to compare like with like: pick one form — lowercase, usually — and convert both sides to it before the `==`.

Notice the word *copy*, because it hides a rule that governs every method in this lesson: strings are immutable. Once a string exists, nothing can modify it. Every string method leaves the original alone and hands you a new string. That's why these methods chain so naturally — `email.strip().lower()` works because `strip` returns a string, and that string, like any other, has a `lower` method.

::: tip
Normalize text once, at the door. When an email or username enters your program, apply `strip().lower()` immediately and store the result — rather than trying to remember the cleanup at every comparison for the rest of the program.
:::

## Search and replace

`replace` swaps every occurrence of one substring for another:

```python run
headline = "Sales Report 2025"
print(headline.replace("2025", "2026"))
print(headline)
```

```output
Sales Report 2026
Sales Report 2025
```

The second line is immutability caught in the act: `headline` still holds the original text, because `replace` built a new string rather than editing the old one. If you want to keep the result, assign it — `headline = headline.replace("2025", "2026")`.

## Splitting and joining

`split` cuts a string wherever a separator appears and returns the pieces as a list. `join` runs the other way, gluing a list of strings together with a separator:

```python run
line = "bread,eggs,coffee,apples"
items = line.split(",")
print(items)
print(" and ".join(items))
```

```output
['bread', 'eggs', 'coffee', 'apples']
bread and eggs and coffee and apples
```

`join`'s syntax surprises people: the separator is the string you call the method on, and the list goes in the parentheses. Read `" and ".join(items)` as "use `' and '` to join these items". Called with no argument at all, `split()` cuts on any run of whitespace — the quickest way to break a sentence into words.

## Questions with yes-or-no answers

Some methods don't transform the string; they interrogate it and return a boolean:

```python run
filename = "budget_2026.xlsx"
print(filename.endswith(".xlsx"))
print("budget" in filename)
```

```output
True
True
```

`endswith` and its partner `startswith` check the edges. The `in` operator — the same one you use to test membership in lists and sets — checks whether one string appears anywhere inside another. All three slot straight into `if` statements: skip files that don't end in `.xlsx`, flag messages containing a keyword, route names starting with a prefix.

```quiz
{
  "question": "After `name = \"amira\"` and then `name.upper()` on its own line, what does `name` hold?",
  "options": [
    "\"AMIRA\", because upper changed the string",
    "\"amira\" — upper returned a new string that was never assigned to anything",
    "\"Amira\", because upper capitalizes the first letter",
    "Nothing; calling a method without assignment is an error"
  ],
  "answer": 1,
  "explain": "Strings are immutable, so no method can change one in place. `name.upper()` built and returned \"AMIRA\", but since nothing captured the result, it was discarded and `name` still points at the original."
}
```

```quiz
{
  "question": "What does `\"-\".join([\"2026\", \"07\", \"18\"])` produce?",
  "options": [
    "\"2026-07-18\"",
    "An error — join is a list method, so the list must come first",
    "[\"2026-\", \"07-\", \"18-\"]",
    "\"-20260718\""
  ],
  "answer": 0,
  "explain": "join is a string method: the separator is the string it's called on, and it returns one new string with that separator placed between the list's items. The list never changes."
}
```

Cleaning strings is half the everyday work; the other half is building them — turning your program's values into output a person actually wants to read. That control lives in f-strings and Formatting, next.
