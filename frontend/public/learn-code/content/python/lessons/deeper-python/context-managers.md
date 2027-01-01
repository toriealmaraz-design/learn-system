---
title: Context Managers
---

Every `open` in this course has sat inside a `with` block, on a promise: however the block ends, the file gets closed. The Exceptions lesson actually handed you the machinery to build that guarantee yourself — `finally`. Spelled out by hand, careful file handling looks like this:

```python
file = open("guests.txt", encoding="utf-8")
try:
    text = file.read()
finally:
    file.close()
```

It works, and it's ceremony — four lines of scaffolding around one of substance. Worse, it's the same four lines for every resource that needs undoing: files, network connections, database transactions, locks. Acquire, `try`, release in `finally`. The `with` statement packages that skeleton, and a context manager is any object that plugs into it. As with iteration, the plug is a pair of dunder methods.

## __enter__ and __exit__

```python run
class Transaction:
    def __enter__(self):
        print("BEGIN")
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        if exc_type is None:
            print("COMMIT")
        else:
            print("ROLLBACK")
        return False

with Transaction():
    print("saving order 4021")
```

```output
BEGIN
saving order 4021
COMMIT
```

`with Transaction():` constructs the object, then runs the choreography. At the top of the block Python calls `__enter__` — setup lives there, and its return value is what an `as` name would receive. That's why `with open(...) as file` hands you the file: the file object's `__enter__` returns itself. The block body runs next. When it ends — normally or by exception — Python calls `__exit__`, passing three values describing any exception in flight: its class, the exception object, and a traceback. On a clean exit all three are `None`, which is how this `Transaction` knows to print `COMMIT`. The commit-or-rollback shape isn't invented for the example; it's how database libraries genuinely behave under `with`.

The `return False` answers one further question: should the exception be swallowed? `False` means no — once cleanup is done, let it keep propagating.

## The exit that always runs

The guarantee only means something when things go wrong, so break something on purpose.

```python run
class Transaction:
    def __enter__(self):
        print("BEGIN")
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        if exc_type is None:
            print("COMMIT")
        else:
            print("ROLLBACK")
        return False

try:
    with Transaction():
        print("saving order 4022")
        raise ValueError("card declined")
except ValueError as error:
    print("caught:", error)
```

```output
BEGIN
saving order 4022
ROLLBACK
caught: card declined
```

Read the output in order. `BEGIN`, the body's print — then `ROLLBACK` before `caught`. The `raise` didn't jump straight to `except`: on its way out of the block it triggered `__exit__`, which saw a `ValueError` in `exc_type` rather than `None` and rolled back. Only then, because `__exit__` returned `False`, did the exception continue outward to the `except` clause. Cleanup ran mid-flight, exactly as a `finally` would have — the promise you've been trusting, now visible.

::: warn
If `__exit__` returns `True`, the exception is declared handled and vanishes — every exception, including the `NameError` from a typo inside the block. Silent swallowing makes bugs unfindable. Return `False`, or nothing at all — `None` counts as false — unless suppressing one specific, expected exception is the manager's documented job.
:::

## The generator shortcut

Writing a class for every setup-and-teardown pair gets heavy. The standard library's `contextlib` module offers a shortcut assembled from this module's own parts — a decorator applied to a generator function:

```python run
from contextlib import contextmanager

@contextmanager
def report_section(title):
    print(f"--- {title} ---")
    yield
    print(f"--- end of {title} ---")

with report_section("refunds"):
    print("3 refunds processed")
```

```output
--- refunds ---
3 refunds processed
--- end of refunds ---
```

Read `report_section` as a context manager folded into a function: everything before the `yield` is the `__enter__` half, everything after it is the `__exit__` half, and the `with` block runs during the pause — the same suspended-mid-function trick every generator does. Whatever the `yield` yields is what an `as` name would receive. One caveat carries over: if the block raises, the exception is delivered at the `yield` line, so cleanup that must survive errors belongs in a `try`/`finally` around it. Three lessons of this module, one working tool, six lines.

```quiz
{
  "question": "Which methods must an object define to work in a `with` statement?",
  "options": [
    "`__enter__` and `__exit__`",
    "`__open__` and `__close__`",
    "`__init__` and `__del__`",
    "`__iter__` and `__next__`"
  ],
  "answer": 0,
  "explain": "`with` calls `__enter__` at the top of the block and `__exit__` when the block ends, however it ends. `__init__` often runs too, but only because you constructed the object on the `with` line — the statement itself doesn't require it. `__iter__` and `__next__` belong to this module's other protocol, iteration."
}
```

```quiz
{
  "question": "A `with` block finishes without an exception. What does `__exit__` receive in `exc_type`, `exc_value`, and `traceback`?",
  "options": [
    "It isn't called at all when nothing went wrong",
    "`None`, `None`, `None`",
    "`True`, meaning success, plus two empty strings",
    "The value the block produced"
  ],
  "answer": 1,
  "explain": "`__exit__` runs on every exit — that is its entire point — and the three `None` values are how it distinguishes a clean finish from an exception, which would arrive as class, instance, and traceback. That check is exactly what let `Transaction` choose between COMMIT and ROLLBACK."
}
```

One thread from this module is still hanging: those `title: str` annotations you first wrote for dataclasses, promised a lesson of their own. It's next — Type Hints.
