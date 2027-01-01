---
title: Exceptions
---

The last lesson ended on a threat: open a missing file for reading and your program dies. And it isn't just files. `int("twelve")` dies. Looking up a key that isn't in a dictionary dies. Dividing by a zero that arrived in your data dies. You've been seeing these sudden stops since your first `NameError` — now it's time to understand what they are and how a program survives them.

## Anatomy of a crash

Save this two-line program as `orders.py` and run it:

```python
count = int("twelve")
print("Ordered", count, "units")
```

```output
ValueError: invalid literal for int() with base 10: 'twelve'
```

What Python actually prints is a *traceback* — a crash report several lines long that names the file, the line number, and the code that was running, and finishes with the line shown above. Read tracebacks bottom-up: the last line carries the exception type and a message saying exactly what went wrong. Here the type is `ValueError` — the value had the right type (a string is what `int` accepts) but unusable content. An exception is an object Python creates the moment something goes wrong. If nothing catches it, it travels up through your program, terminates it, and prints the traceback on the way out. Notice the second line of `orders.py` never ran.

You've already met several types without naming the family: `NameError`, `TypeError`, `IndexError` from lists, `KeyError` from dictionaries, `FileNotFoundError` from the previous lesson. The type is information — it tells you which kind of thing went wrong, and it's what you catch by.

## try and except

Catching is what turns a fatal crash into a handled event. Suppose a batch of survey answers is supposed to contain numbers, and mostly does:

```python run
entries = ["12", "7", "twelve", "30"]
total = 0
for entry in entries:
    try:
        total += int(entry)
    except ValueError:
        print("Skipping bad entry:", entry)

print("Total:", total)
```

```output
Skipping bad entry: twelve
Total: 49
```

The risky code goes inside `try`. If it runs cleanly, the `except` block is skipped entirely. If a `ValueError` is raised inside the `try`, execution jumps straight to the `except` block, runs it, and carries on afterward — which is why one bad entry cost a warning line instead of the whole batch. The three good entries still made it into the total.

Catch the narrowest exception that you expect. `except ValueError` says "I anticipated this one specific failure and here's the plan for it". A `KeyError` in the same block would still crash the program — and it should, because you had no plan for it.

::: warn
A bare `except:` with no type catches everything — including the `TypeError` from a bug you haven't found yet and the `NameError` from a variable you misspelled. Your mistakes get silently swallowed instead of reported, and you'll hunt them for hours. Always name the exception you mean.
:::

## The message is data

The exception object carries its message with it. Add `as` and a name to get hold of it:

```python run
try:
    count = int("about 40")
except ValueError as err:
    print("Could not convert:", err)
```

```output
Could not convert: invalid literal for int() with base 10: 'about 40'
```

Printing the exception yields the same message the traceback would have shown, which makes `as err` the difference between logging "something failed" and logging what failed. In real programs that message goes into a log file — using, conveniently, skills from the last lesson.

## Raising your own

Your functions can refuse bad input the same way Python's built-ins do — with `raise`:

```python run
def book_seats(requested, available):
    if requested > available:
        raise ValueError(f"only {available} seats left")
    return available - requested

try:
    remaining = book_seats(5, 3)
except ValueError as err:
    print("Booking failed:", err)
```

```output
Booking failed: only 3 seats left
```

`raise` creates the exception and throws it, ending `book_seats` on the spot. What happens next is up to the caller: here, a `try`/`except` at the call site catches it and prints a civil message. This division of labor is the whole idea. The function that *detects* the problem raises, because it knows what went wrong; the code that *called* it catches, because it knows what to do about it — retry, apologize to the user, pick a default. A function that returns `-1` or `None` to signal failure is easy to ignore by accident; a raised exception refuses to be ignored.

::: deep
`try` has two more optional clauses. `else` runs only if the `try` block raised nothing, and `finally` runs no matter what — exception or not — which makes it a home for cleanup. You'll write them rarely at this stage; `with` already handles the most common cleanup, closing files.
:::

```quiz
{
  "question": "Inside a `try` block, `prices[\"milk\"]` fails because the key is missing. The block's only handler is `except ValueError:`. What happens?",
  "options": [
    "The except block runs, since ValueError catches lookup errors too",
    "The program still crashes, because a KeyError was raised and only ValueError is caught",
    "Python retries the lookup once before crashing",
    "The expression quietly evaluates to None"
  ],
  "answer": 1,
  "explain": "An except clause catches only the type it names. A missing dictionary key raises KeyError, which sails past `except ValueError` and terminates the program exactly as if there were no try at all."
}
```

```quiz
{
  "question": "Why is a bare `except:` discouraged?",
  "options": [
    "It only catches ValueError, which is too narrow",
    "It makes the program run measurably slower",
    "It catches every exception, including ones caused by bugs in your own code, and hides them",
    "It is a syntax error in Python 3.12"
  ],
  "answer": 2,
  "explain": "Bare except catches everything — anticipated failures and unanticipated bugs alike. A misspelled name or a type mix-up gets silently absorbed instead of crashing loudly where you can see it. Catch the specific exception you have a plan for."
}
```

With files and exceptions in hand, you can read data that might be missing and parse data that might be malformed. The next step is data with structure — dictionaries and tables that travel between programs as text — which is the territory of JSON and CSV.
