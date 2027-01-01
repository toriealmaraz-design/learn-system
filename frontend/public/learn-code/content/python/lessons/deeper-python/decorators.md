---
title: Decorators
---

Suppose three functions in your billing code talk to a payment service, and after an outage post-mortem the team decides every one of those calls must be logged: one line going in, one line coming out. You could paste the same two `print` calls into all three bodies. Then the format changes, or logging moves to a file, and you're editing three copies — six by next quarter — hoping you found them all. The duplication itself is the bug.

The First-Class Functions lesson established the two facts needed to fix this properly: a function is a value, so it can be passed into another function, and it can be returned from one. A decorator is the pattern those facts add up to — and you've been using one since Dataclasses.

## Wrapping a function by hand

```python run
def announce(func):
    def wrapper():
        print("calling", func.__name__)
        result = func()
        print("finished", func.__name__)
        return result
    return wrapper

def fetch_report():
    print("report ready")

fetch_report = announce(fetch_report)
fetch_report()
```

```output
calling fetch_report
report ready
finished fetch_report
```

`announce` takes a function and manufactures its replacement. `wrapper` is an ordinary function defined inside `announce`: it prints, calls the original — still reachable as `func` — prints again, and passes the original's return value through. Nested functions keep access to the variables of the function that made them, so `wrapper` remembers `func` even after `announce` has returned; that's the Scope lesson's rules working in your favor. One genuinely new detail: every function object carries its own name as a string in `__name__`, which is what the log lines print.

Then the line that makes the pattern click: `fetch_report = announce(fetch_report)`. After it runs, the name `fetch_report` points at `wrapper`. Callers notice nothing — they call `fetch_report()` as always and get the logged version. The original function isn't gone; it lives on privately as `func`.

## The @ sign

Rebinding a name to its wrapped self is so common that Python gave it syntax.

```python run
def announce(func):
    def wrapper():
        print("calling", func.__name__)
        return func()
    return wrapper

@announce
def fetch_report():
    print("report ready")

fetch_report()
```

```output
calling fetch_report
report ready
```

`@announce` directly above the `def` means precisely `fetch_report = announce(fetch_report)`, performed the moment the `def` completes. That's the entire feature. A decorator is any function used in this position: it receives the function defined below it, and whatever it returns takes over the name.

The timing deserves a slow sentence, because it trips people up. `announce` itself runs once, at definition time — that's when `wrapper` is built. `wrapper`'s body runs at every call. Two different moments, years apart in program time. And `@dataclass` from two modules back now reads plainly: a decorator that happens to receive a class, generate methods onto it, and hand it back — the `@` works above `class` statements too.

## Letting arguments through

`wrapper()` as written accepts nothing, so decorating any function that takes parameters would crash at call time. Parameters and Arguments gave you the collectors: `*args` gathers all positional arguments into a tuple, `**kwargs` gathers all keyword arguments into a dictionary. A wrapper that collects everything and forwards it all fits any function:

```python run
def announce(func):
    def wrapper(*args, **kwargs):
        print("calling", func.__name__)
        return func(*args, **kwargs)
    return wrapper

@announce
def add_tax(price, rate):
    return round(price * (1 + rate), 2)

print(add_tax(120, 0.2))
print(add_tax.__name__)
```

```output
calling add_tax
144.0
wrapper
```

The arguments flow through untouched — collected by `wrapper`, spread back out by `func(*args, **kwargs)`, the result returned to the caller. One `announce` now fits functions of any signature, and this collect-and-forward shape is the decorator workhorse; you'll write it dozens of times.

But the last line of output says `wrapper`. The disguise leaks: the object answering to the name `add_tax` genuinely is `wrapper`, and its `__name__` admits it. Harmless in a demo, miserable in a real traceback, where every decorated function in the program suddenly reports the same name.

## Keeping the name straight

The standard library closes the leak. `functools.wraps` copies the wrapped function's name and other identifying details onto the wrapper — and it is itself a decorator, applied to `wrapper`:

```python
from functools import wraps

def announce(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print("calling", func.__name__)
        return func(*args, **kwargs)
    return wrapper
```

This is a drop-in replacement for the `announce` above; nothing else changes. With it, the previous program's final line prints `add_tax` instead of `wrapper`. Make `@wraps(func)` a reflex — one line, and every traceback stays honest.

::: note
You'll now recognize decorators across the ecosystem: `@dataclass` generating methods, web frameworks routing requests with lines like `@app.get("/orders")`, `functools.lru_cache` remembering the results of slow functions. Different jobs, identical mechanism — a function passed in, a replacement handed back.
:::

```quiz
{
  "question": "What is `@announce` placed directly above `def fetch_report():` equivalent to?",
  "options": [
    "`fetch_report = announce(fetch_report)`, run right after the `def` completes",
    "Calling `announce(fetch_report)` fresh every time `fetch_report` is called",
    "A marker that changes nothing until other code activates it",
    "`announce = fetch_report(announce)`"
  ],
  "answer": 0,
  "explain": "The `@` line is shorthand for the rebinding, and it runs once, at definition time. Per-call behavior lives inside whatever function `announce` returned — the wrapper — not in re-running `announce` itself."
}
```

```quiz
{
  "question": "Why does the reusable `wrapper` declare `*args` and `**kwargs` instead of specific parameters?",
  "options": [
    "It's the only signature Python permits inside a decorator",
    "So one wrapper accepts whatever arguments the wrapped function's callers send, and forwards them unchanged",
    "It makes the call faster by skipping argument checks",
    "It converts all arguments to strings so they can be logged"
  ],
  "answer": 1,
  "explain": "The decorator can't know the signatures of the functions it will wrap — `fetch_report` takes nothing, `add_tax` takes two arguments. The collectors accept anything, and `func(*args, **kwargs)` spreads it all back out, making the wrapper transparent for every signature. Python allows any signature you like in a wrapper; specific parameters would just limit which functions fit."
}
```

A wrapper puts behavior before and after a function call. Python has an entire statement devoted to before-and-after — you've trusted it with every file you've opened since the Working With Data module. Next you'll see what it actually does: Context Managers.
