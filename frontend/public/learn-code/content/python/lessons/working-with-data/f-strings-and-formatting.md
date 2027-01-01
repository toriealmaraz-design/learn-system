---
title: f-strings and Formatting
---

So far your output has come from handing `print` a comma-separated pile of pieces: `print("Total:", total)`. That works, but you have no say in how the result looks. A total of `13.5` should appear on a receipt as `$13.50`. A population of `87654321` is unreadable without separators. A report with columns should have columns that line up. Python's tool for output you actually control is the f-string, and it will quietly replace most of the printing you've done until now.

## The f prefix

An f-string is a string literal with the letter `f` immediately before the opening quote. Inside it, curly braces are live: Python evaluates whatever expression sits between `{` and `}` and splices the result into the text.

```python run
name = "Priya"
plants = 3
print(f"{name} owns {plants} plants, or {plants * 2} after the sale.")
```

```output
Priya owns 3 plants, or 6 after the sale.
```

Any expression is allowed inside the braces — a variable, arithmetic, a method call, a call to one of your own functions. `{plants * 2}` was computed right there, mid-string. The values don't need to be strings, either: `plants` is an integer, and the f-string converts it to text for you, which is exactly the drudgery that made building output with `+` so tedious.

## Format specs

The braces accept a second part. After the expression, a colon introduces a format spec — a compact instruction for how the value should be displayed:

```python run
price = 4.5
total = price * 3
print(f"Total: ${total:.2f}")
print(f"Population: {87654321:,}")
```

```output
Total: $13.50
Population: 87,654,321
```

`.2f` means fixed-point notation with exactly two digits after the decimal point — the spelling that turns `13.5` into `13.50` and would round `13.499` to `13.50` as well. The bare comma inserts thousands separators. Specs combine, so `{total:,.2f}` gives you both at once. There's a small language of these codes; you don't need to memorize it, just to recognize the colon as the place where display instructions live, and to look the rest up when a report calls for it.

One thing a format spec never does is change the value. `total` is still the float `13.5` after that `print` runs — the spec only controls how the value is rendered into text on its way into the string.

## Making columns line up

A number in the spec sets a minimum width, and an alignment character says which side to pad: `<` pushes the value left, `>` pushes it right.

```python run
inventory = {"nails": 480, "hammers": 12, "tape": 3}
for item, count in inventory.items():
    print(f"{item:<10} {count:>5}")
```

```output
nails        480
hammers       12
tape           3
```

`{item:<10}` left-aligns each name in a slot ten characters wide; `{count:>5}` right-aligns each number in a slot of five. The convention is worth adopting: text reads best left-aligned, and numbers read best right-aligned, so their ones digits stack into a column you can compare at a glance.

## An = for debugging

One more trick earns its keep daily. Put `=` after the expression and the f-string prints the expression itself, then the value:

```python run
retries = 4
limit = 3
print(f"{retries=} {retries > limit=}")
```

```output
retries=4 retries > limit=True
```

That single character replaces the `print("retries is", retries)` incantation you'd otherwise type dozens of times while hunting a bug — and it works for whole expressions, not just names, as `retries > limit=True` shows.

::: note
Older code formats strings two other ways: `"Total: {}".format(total)` and `"Total: %s" % total`. Both still run, and you'll meet them in code written before f-strings arrived in 2016. Read them without fear; write f-strings.
:::

```quiz
{
  "question": "With `price = 5`, what does `print(f\"{price:.2f}\")` output?",
  "options": [
    "5",
    "5.00",
    "5.0",
    "An error, because `.2f` only works on floats"
  ],
  "answer": 1,
  "explain": "`.2f` formats the value in fixed-point notation with two digits after the decimal point, and it happily accepts an integer — 5 becomes 5.00."
}
```

```quiz
{
  "question": "What does `f\"{2 + 2}\"` evaluate to?",
  "options": [
    "The string \"4\"",
    "The number 4",
    "The string \"2 + 2\"",
    "An error — only variable names may appear inside the braces"
  ],
  "answer": 0,
  "explain": "Braces in an f-string hold any expression, which Python evaluates and converts to text. The result of an f-string is always a string, so you get \"4\", not the number 4."
}
```

You can now produce output worth reading — and watch it vanish the instant your program exits, like everything else it computes. Getting data to outlive the program means putting it on disk, which is the business of Reading and Writing Files.
