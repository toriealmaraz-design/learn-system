---
title: Type Hints
---

Back in Dataclasses you wrote `title: str` because the decorator needed field markers, and this course promised the full story later. Here it is, and it starts with a bug that refuses to crash:

```python run
def total_price(price: float, quantity: int) -> float:
    return price * quantity

print(total_price(4.25, 3))
print(total_price("na", 3))
```

```output
12.75
nanana
```

The first call is honest arithmetic. The second hands `price` a string, and instead of failing it succeeds: `*` between a string and an integer means repetition — one of the first things you learned about strings — so `"na" * 3` is `"nanana"`. The wrong value now sails onward through the program until something far away finally chokes on it, and the traceback will point there, not here.

Notice what the annotations did about it: nothing. `price: float` and `-> float` are type hints — declarations of intent in a precise grammar: parameter, colon, type, with `->` introducing the return type — and rule one is that Python ignores them at runtime. No checking, no conversion, no error. So what good is a promise nobody enforces? Two audiences read it. Humans, first: the signature now documents itself, and honest names plus honest types answer most "what do I pass here?" questions before they're asked. And second, more interestingly, tools.

## A program that reads your program

`mypy` is a type checker: a separate program that reads your source without running it and reports every place the code contradicts its own hints. Save the sample above as `pricing.py` — the bad call lands on line 5 — and aim mypy at it from your terminal:

```bash
mypy pricing.py
```

```output
pricing.py:5: error: Argument 1 to "total_price" has incompatible type "str"; expected "float"  [arg-type]
Found 1 error in 1 file (checked 1 source file)
```

The bug from the top of the lesson, caught before the program ran, with the file, the line, and the reason. No test produced this, no crash — the checker simply compared the call against the signature. Editors run the same analysis continuously: VS Code's Python support, for one, uses a checker to draw a red underline beneath `"na"` as you type it. That is the trade type hints offer — a whole class of runtime surprises converted into squiggles at editing time.

## Containers, and values that might be missing

Hints get more useful as they get more specific. Container types take their contents in square brackets, and `|` between types means "either":

```python run
def find_discount(code: str, discounts: dict[str, float]) -> float | None:
    return discounts.get(code)

autumn_sale = {"SAVE10": 0.10, "VIP": 0.25}
print(find_discount("VIP", autumn_sale))
print(find_discount("EXPIRED", autumn_sale))
```

```output
0.25
None
```

`dict[str, float]` promises string keys and float values. The return annotation `float | None` is the honest signature for this function, because `get` — from the Dictionaries lesson — returns `None` for a missing key. Checkers take that seriously: write `round(find_discount(code, autumn_sale))` and mypy objects, because the value might be `None`. The forgotten-`None` crash is the single bug type checkers catch most often.

The same grammar annotates variables — and it's exactly the syntax dataclasses have had you writing all along:

```python
max_retries: int = 3
completed_orders: list[int] = []
```

You don't have to annotate everything. Checkers accept unannotated code without complaint, so teams add hints gradually — public functions first, tricky internals as they get touched. The style even has a name, gradual typing, and it means the cost of starting is one function's worth of colons.

::: note
Python will happily run a program mypy rejects — the checker is advice you choose to consult, not a gate. This cuts both ways: hints by themselves make no program faster or safer. All their value arrives through the tools and humans that read them.
:::

```quiz
{
  "question": "Given `def total_price(price: float, quantity: int) -> float:`, what happens at runtime when code calls `total_price(\"na\", 3)`?",
  "options": [
    "Python raises `TypeError` because the annotation is violated",
    "Python converts `\"na\"` to a float, or fails trying",
    "The call proceeds normally — annotations are ignored at runtime — and returns `\"nanana\"`",
    "A warning is printed but the call continues"
  ],
  "answer": 2,
  "explain": "The interpreter never enforces hints; the call runs exactly as it would without them, and string repetition quietly produces `\"nanana\"`. Catching the mismatch is a checker's job — mypy flags this call without running the program at all."
}
```

```quiz
{
  "question": "What does the annotation `-> float | None` tell a reader or a checker?",
  "options": [
    "The function returns either a `float` or `None`, so callers should handle both",
    "The function returns a `float` unless an exception occurs",
    "The `| None` part marks the function's parameters as optional",
    "Returns of `None` are automatically converted to `0.0`"
  ],
  "answer": 0,
  "explain": "`|` builds a union of acceptable types, so this reads \"a float, or nothing found\" — the shape `dict.get` naturally produces. A checker will then insist that call sites deal with the `None` case before using the result as a number."
}
```

One practical detail points forward: `mypy` isn't part of Python. It's a package, fetched by an installer, like most of the tools working Python programmers lean on daily. Installing packages without tangling every project on your machine into one snarl is exactly where the final module begins: Virtual Environments and pip.
