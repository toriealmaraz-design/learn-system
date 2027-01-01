---
title: First-Class Functions
---

Here's a chore from the Collections module, one step harder. Your groceries are a list of tuples, and you want them ordered by price. `sorted(groceries)` compares tuples element by element, so it sorts alphabetically by name — bananas, oats, salmon — which is not what you asked for. What `sorted` needs from you isn't a value; it's a rule: given one item, what should I sort by? In Python you hand over a rule the same way you hand over anything else, because functions are values — created, assigned, passed, and returned like numbers and lists. The term of art is that Python's functions are first-class.

## A function is a value

```python run
def double(n):
    return n * 2

twice = double
print(twice(7))
print(twice is double)
```

```output
14
True
```

A `def` does two things: it creates a function object, and it binds a name to it — the same way `price = 4.5` binds a name to a number. So a function can be assigned to another name. After `twice = double`, both names refer to the same object, which `is` confirms (`is` asks whether two names point at the very same object, not merely equal ones). Keep hold of the distinction that makes this lesson work: `double` is the function itself, while `double(7)` is a call that evaluates to `14`. Parentheses are the act of calling. No parentheses, no call.

## Passing behavior as an argument

Since a function is a value, it can be an argument:

```python run
def double(n):
    return n * 2

def square(n):
    return n * n

def apply_to_all(func, numbers):
    results = []
    for n in numbers:
        results.append(func(n))
    return results

print(apply_to_all(double, [1, 2, 3]))
print(apply_to_all(square, [1, 2, 3]))
```

```output
[2, 4, 6]
[1, 4, 9]
```

`apply_to_all` accepts a parameter called `func`, and inside the loop `func(n)` calls whatever was handed in. Pass `double` and it doubles; pass `square` and it squares. Notice what gets passed: the bare name. Writing `apply_to_all(double(3), ...)` would call `double` immediately and pass `6` — a number — and the loop would then try to call a number. A function that accepts or returns functions is called a higher-order function; you've just written one.

## The payoff: sorted's key

Back to the groceries. `sorted` accepts a keyword argument named `key`: a function it calls on each element, sorting by what comes back rather than by the elements themselves.

```python run
def price_of(item):
    return item[1]

groceries = [("oats", 3.49), ("salmon", 11.99), ("bananas", 1.25)]
print(sorted(groceries, key=price_of))
```

```output
[('bananas', 1.25), ('oats', 3.49), ('salmon', 11.99)]
```

`price_of` pulls the price out of one tuple; `sorted` calls it on every element and orders by the results. The function exists purely to be handed over — it's a rule, packaged and delivered.

## lambda: a rule too small for a name

Writing a full `def` for a one-line rule can feel like ceremony. Python has an expression that builds a nameless function in place:

```python run
groceries = [("oats", 3.49), ("salmon", 11.99), ("bananas", 1.25)]
print(sorted(groceries, key=lambda item: item[1]))
```

```output
[('bananas', 1.25), ('oats', 3.49), ('salmon', 11.99)]
```

`lambda item: item[1]` means "the function that takes `item` and produces `item[1]`" — the same rule `price_of` expressed, minus the name. A lambda's body must be a single expression: no statements, no loops, no assignments. That's a boundary worth respecting rather than fighting; the moment a rule outgrows one expression, define it with `def` and give it a name that explains itself.

::: tip
If you catch yourself squeezing tricky logic into a lambda, or typing the same lambda in three places, promote it to a `def`. The name is documentation you get for free.
:::

## Functions that build functions

The last direction: a function can be a return value.

```python run
def make_multiplier(factor):
    def multiply(n):
        return n * factor
    return multiply

triple = make_multiplier(3)
print(triple(10))
print(make_multiplier(5)(4))
```

```output
30
20
```

Each call to `make_multiplier` defines a fresh `multiply` and returns it — the function itself is the return value. Look at what `multiply` uses: `factor`, which is not local to it and not global either. It lives in the enclosing scope, the missing rung from the Scope lesson. The returned function keeps its access to `factor` even after `make_multiplier` has finished; a function that carries names from its enclosing scope like this is called a closure. The last line runs the whole pipeline in one expression: `make_multiplier(5)` evaluates to a function, and the `(4)` immediately calls it.

```quiz
{
  "question": "Why is the call written `sorted(groceries, key=price_of)` rather than `key=price_of(groceries)`?",
  "options": [
    "`sorted` needs the function itself, so it can call it once per element",
    "Parentheses are not allowed inside a call's arguments",
    "`price_of(groceries)` would sort in descending order",
    "The two spellings do the same thing"
  ],
  "answer": 0,
  "explain": "`price_of` without parentheses is the function as a value, which `sorted` will call on each element. `price_of(groceries)` would call it immediately — on the whole list, which it isn't built for — and pass along a result instead of a rule."
}
```

```quiz
{
  "question": "What may the body of a `lambda` contain?",
  "options": [
    "One expression, whose value the function returns",
    "Any number of statements, like a `def` body",
    "Only calls to built-in functions",
    "One expression plus an optional `return` statement"
  ],
  "answer": 0,
  "explain": "A lambda is a single expression that evaluates to a function; its body is one expression, and its value is returned automatically. Anything bigger deserves a `def` and a name."
}
```

A function like `price_of` or `apply_to_all` is worth keeping — and right now every function you write is trapped in the file where you wrote it. Giving functions a permanent home that any program can borrow from is the business of Modules and Imports, next.
