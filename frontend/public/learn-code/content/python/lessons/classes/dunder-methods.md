---
title: Dunder Methods
---

Build a small class for money — an amount and a currency — and then try to actually use it the way you use built-in values:

```python
class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency

price = Money(499, "USD")
print(price)
print(Money(499, "USD") == Money(499, "USD"))
```

The first print produces something like `<__main__.Money object at 0x000001A89B158590>` — the class name and a memory address, useless for debugging. The second prints `False`: two objects with identical contents, judged unequal. Both behaviors are defaults inherited from `object`, the ancestor of every class, and both defaults are cautious to the point of uselessness. By default, printing shows identity, and `==` *is* identity — is this the very same object — because Python can't guess what equality should mean for your class.

You can tell it. The channel is a family of methods with double underscores on both ends: `__init__`, which you've been writing all module, plus dozens of siblings. "Double underscore" gets shortened to dunder. The bargain is always the same — Python's syntax reaches for an agreed method name at an agreed moment, and if your class defines it, your code runs.

## __repr__: how an object shows itself

When something needs to display an object — `print`, error messages, the interactive interpreter — Python asks the object to describe itself. Define `__repr__` and return the description:

```python run
class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"

price = Money(499, "USD")
print(price)
print([Money(499, "USD"), Money(1250, "USD")])
```

```output
Money(499, 'USD')
[Money(499, 'USD'), Money(1250, 'USD')]
```

The convention for `__repr__` is to return the code you'd type to recreate the object — honest, unambiguous, exactly what you want mid-debug. The `!r` inside the f-string asks for the value's own repr, which is why the currency keeps its quotes. Note the second line: when a list displays its contents, it uses each element's `__repr__` too. Write this method for every class you keep; it repays the one line of effort the first time something goes wrong.

::: note
There's a second display method, `__str__`, meant for friendly end-user output — `print` prefers it when it exists, and falls back to `__repr__` otherwise. Defining only `__repr__` covers both jobs until you genuinely need two different renderings.
:::

## __eq__ and __add__: teaching the operators

Equality and arithmetic route through dunders too. `a == b` runs `a.__eq__(b)`; `a + b` runs `a.__add__(b)`:

```python run
class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"

    def __eq__(self, other):
        return self.amount == other.amount and self.currency == other.currency

    def __add__(self, other):
        if self.currency != other.currency:
            raise ValueError("cannot add different currencies")
        return Money(self.amount + other.amount, self.currency)

subtotal = Money(499, "USD") + Money(1250, "USD")
print(subtotal)
print(subtotal == Money(1749, "USD"))
```

```output
Money(1749, 'USD')
True
```

`__eq__` replaces the identity default with something meaningful: same amount, same currency. `__add__` does two jobs worth copying. It enforces a domain rule — dollars plus euros is an error, not a guess — and it returns a *new* `Money` rather than modifying either operand, which is how `+` behaves everywhere else in Python. Both methods here assume `other` is a `Money`; a sturdier version would check with `isinstance` first, but the shape of the idea is what matters.

This is the pattern behind nearly every piece of syntax you've learned. `len(order)` asks for `order.__len__()`. `"USD" in wallet` asks `wallet.__contains__("USD")`. Square brackets, `<`, even the `with` statement from the files lesson — each is a knock on an agreed door. You don't memorize the catalog; you look up the dunder when you catch yourself wishing your class worked with some operator.

```quiz
{
  "question": "Without a `__eq__` method, why does `Money(499, \"USD\") == Money(499, \"USD\")` evaluate to `False`?",
  "options": [
    "The default `==` inherited from `object` compares identity, and these are two separate objects",
    "Python compares classes, not contents, and both sides are the same class",
    "`==` never works on programmer-defined classes until you enable it",
    "The amounts are equal but string attributes are always compared by identity"
  ],
  "answer": 0,
  "explain": "Every class inherits a default `__eq__` that answers 'are these the very same object'. Two separately constructed instances are not, no matter how identical their attributes. Defining `__eq__` replaces that default with a comparison you choose."
}
```

```quiz
{
  "question": "Following the convention shown for `__add__`, what should `Money(10, \"USD\") + Money(5, \"USD\")` do?",
  "options": [
    "Increase the first object's `amount` to 15 and return `None`",
    "Return the string `\"Money(15, 'USD')\"`",
    "Return a brand-new `Money(15, \"USD\")`, leaving both originals unchanged",
    "Return `15`, since addition should produce a number"
  ],
  "answer": 2,
  "explain": "Operators in Python produce new values rather than mutating their operands — `3 + 4` doesn't change `3`. `__add__` should follow suit and return a fresh instance. Returning a string or a bare number would make the result useless for further `Money` arithmetic."
}
```

Between `__init__`, `__repr__`, and `__eq__`, you've now written the same three near-identical methods for several data-carrying classes. Python noticed this pattern years ago and automated it — that's the next lesson, Dataclasses.
