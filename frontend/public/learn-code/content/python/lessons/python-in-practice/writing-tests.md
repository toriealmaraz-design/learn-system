---
title: Writing Tests
---

Here's a moment every programmer meets. You fix a bug in a function, run the program once, see the right answer, and move on. Two weeks later something else is broken — and it turns out your fix broke it, quietly, in a part of the program you didn't think to re-check. Running code by hand and eyeballing the output doesn't scale past a screenful of program, because your memory of what to check shrinks just as the list of things to check grows.

A test is that check, written down as code, so a machine can re-run all of them every time you change anything.

## assert: the smallest possible test

Python has a statement built for claims: `assert` takes an expression, does nothing if it's truthy, and raises an `AssertionError` if it isn't. That's enough to pin down a function's behavior:

```python run
def apply_discount(price, percent):
    return round(price * (1 - percent / 100), 2)

assert apply_discount(100, 20) == 80.0
assert apply_discount(19.99, 0) == 19.99
assert apply_discount(100, 100) == 0.0
print("all checks passed")
```

```output
all checks passed
```

Three claims: a discount discounts, zero percent changes nothing, one hundred percent means free. Silence from an `assert` is success. Change the function, run the file again, and any claim that stopped being true crashes the program at the guilty line.

This works, but it's cramped. The run stops at the first failure, so you learn about one problem per run. Nothing collects results or tells you what was expected versus what happened. The professional tool for this job is `pytest` — the most widely used Python testing library, and a `pip install pytest` away inside the environment you built last lesson.

## A real test file

pytest asks for a naming deal. Put your tests in files named `test_*.py`, as functions named `test_*`, and it will find and run every one of them with no further wiring. Say the discount function lives in `cart.py`:

```python
def apply_discount(price, percent):
    return round(price * (1 - percent / 100), 2)
```

Next to it, `test_cart.py`:

```python
from cart import apply_discount

def test_twenty_percent_off():
    assert apply_discount(100, 20) == 80.0

def test_zero_percent_changes_nothing():
    assert apply_discount(19.99, 0) == 19.99

def test_full_discount_is_free():
    assert apply_discount(100, 100) == 0.0
```

The bodies are the same asserts as before, but each claim now has its own function and its own name. Run `pytest -q` in that folder (`-q` trims the banner) and it reports:

```text
...                                                                      [100%]
3 passed in 0.03s
```

Each dot is one passing test; the time will differ on your machine. Three tests is a modest start, but notice what you already have: one command, every claim re-checked, any time you want.

::: tip
Name each test after the behavior it protects, and test one behavior per function. When `test_zero_percent_changes_nothing` fails, the name alone tells you what your program just stopped doing — before you read a single line of the report.
:::

## What failure looks like

Now the payoff. Suppose that during a refactor a parenthesis slips:

```python
def apply_discount(price, percent):
    return round(price * (1 - percent) / 100, 2)
```

To a human skimming the diff, that's nearly invisible. To the test suite, it isn't — all three tests fail, and the first report reads:

```text
    def test_twenty_percent_off():
>       assert apply_discount(100, 20) == 80.0
E       assert -19.0 == 80.0
E        +  where -19.0 = apply_discount(100, 20)
```

This is pytest's signature move. A plain `assert` failure says only `AssertionError`; pytest reopens the expression and shows its parts — the call, the value it actually produced, and the value the test expected. `-19.0` where `80.0` should be isn't just a red light, it's a diagnosis: negative and a hundred times too small points you straight at the moved parenthesis. The bug that would have surfaced in two weeks surfaced in two seconds.

## Testing that errors happen

Correct code doesn't only produce right answers — it refuses bad input. You know from the exceptions lesson that a function should `raise` when it can't do its job, and that behavior deserves a test too. Asserting that an exception *happens* takes a different shape, because a raised exception would normally end the test as a failure. `pytest.raises` inverts the rule:

```python
import pytest

def test_rejects_percent_over_100():
    with pytest.raises(ValueError):
        apply_discount(100, 150)
```

The `with` block passes if a `ValueError` is raised inside it and fails if the code sails through. Add this test before the guard exists and pytest says so, in plain words:

```text
    def test_rejects_percent_over_100():
>       with pytest.raises(ValueError):
             ^^^^^^^^^^^^^^^^^^^^^^^^^
E       Failed: DID NOT RAISE ValueError
```

A discount of 150 percent currently returns `-50.0` without complaint — the test just documented a hole. Closing it is two lines you already know how to write:

```python
def apply_discount(price, percent):
    if not 0 <= percent <= 100:
        raise ValueError(f"percent must be between 0 and 100, got {percent}")
    return round(price * (1 - percent / 100), 2)
```

Run `pytest -q` once more: `4 passed`. That failing-first rhythm — write the test, watch it fail, make it pass — is worth keeping, because a test you've never seen fail hasn't yet proved it tests anything.

What tests buy you, in the end, is nerve. With a suite you trust, refactoring stops being a gamble: change anything, run the tests, and know in seconds whether the program still keeps all its promises.

```quiz
{
  "question": "You run `pytest` in a project folder. How does it decide what to run?",
  "options": [
    "It runs every `.py` file in the folder from top to bottom",
    "It collects files named `test_*.py` and runs the functions in them named `test_*`",
    "It runs whichever file you edited most recently",
    "It runs only tests listed in `requirements.txt`"
  ],
  "answer": 1,
  "explain": "Discovery is by naming convention: `test_*.py` files, `test_*` functions. Your program's own files are imported by the tests but never run directly — which is why the tests live in a separate file from the code they check."
}
```

```quiz
{
  "question": "A test contains `with pytest.raises(ValueError):` around a call. When does the test pass?",
  "options": [
    "When the call completes without raising anything",
    "When the call raises `ValueError`",
    "Never — a raised exception always fails a test",
    "When the call returns `None`"
  ],
  "answer": 1,
  "explain": "`pytest.raises` flips the usual rule for its block: the expected exception is success, and completing without it is the failure — reported as `DID NOT RAISE`. An unexpected exception type still fails the test."
}
```

A trustworthy suite matters most when you attempt something genuinely tricky — and the next lesson is exactly that: making programs do several things at once, in Threads, Processes, and asyncio.
