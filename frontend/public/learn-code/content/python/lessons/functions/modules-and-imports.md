---
title: Modules and Imports
---

Every program you've written in this course has been one self-contained file, and that has two costs you may have started to feel. Anything useful you write — a tax calculator, a tidy sorting rule — dies with the file it lives in, and gets rewritten the next time you need it. And you occasionally need code you shouldn't have to write at all: a square root, a median, a proper shuffle. Both problems have the same fix. A module is a file of Python code whose names other files can use, and `import` is how you reach them.

## import

Python ships with the standard library: a few hundred modules installed alongside the language itself, covering math, text, dates, files, networks, and more. `math` is the classic first stop:

```python run
import math

print(math.sqrt(1764))
print(math.floor(9.7))
print(math.pi)
```

```output
42.0
9
3.141592653589793
```

`import math` finds the module, runs it, and binds the single name `math` in your file. Everything the module defines hangs off that name behind a dot: `math.sqrt` and `math.floor` are functions, while `math.pi` is a plain variable — a reminder that modules can share values as well as behavior. The prefix costs a few keystrokes and buys clarity: anywhere it appears, `math.floor` announces exactly where `floor` came from.

## from ... import

When the prefix gets heavy, you can import names directly:

```python run
from math import sqrt, pi

print(sqrt(2))
print(pi / 2)
```

```output
1.4142135623730951
1.5707963267948966
```

`from math import sqrt, pi` binds just those two names in your file, no prefix required. The trade is transparency: three hundred lines later, a bare `sqrt` no longer announces its origin, and a `from` import can collide with a name you already use. Both styles are common and respectable. What you should avoid is `from math import *`, which dumps every name in the module into your file at once and makes any collision invisible.

## Renaming with as

A third form gives the module a name of your choosing:

```python run
import statistics as stats

print(stats.mean([2, 4, 6, 8]))
print(stats.median([1, 3, 5, 7, 100]))
```

```output
5
5
```

`import statistics as stats` behaves exactly like a plain import, except the name bound in your file is `stats`. The `statistics` module itself is a small pleasure to meet after you've computed averages by hand with `sum` and `len` — and notice how the median shrugs off that outlier of `100`. Two more standard-library modules worth exploring on your own time: `random`, for dice rolls and shuffles, and `datetime`, for dates that survive month boundaries.

## Your own modules

Here is the part that changes how you organize programs: a module is nothing more than a `.py` file. Put this in a file named `pricing.py`:

```python
def with_tax(price, rate):
    return price * (1 + rate)
```

Then, in a second file in the same folder, `receipt.py`:

```python
import pricing

print(pricing.with_tax(40, 0.25))
```

Running `python receipt.py` prints:

```output
50.0
```

`import pricing` looks for `pricing.py` in the running program's folder first, then among the standard library. At the moment of import, Python runs `pricing.py` from top to bottom, once — the `def` executes and creates the function, exactly as it would anywhere else. That "runs the file" detail matters: if `pricing.py` had a `print` at top level, importing it would print. Well-behaved modules therefore mostly define things — functions, a few constants — and leave doing things to the file being run. Python caches each module after its first import, so importing it again elsewhere in the program doesn't rerun it.

::: deep
When a file is run directly, Python sets a special variable inside it, `__name__`, to the string `"__main__"`; when the same file is imported, `__name__` holds the module's own name instead. The guard `if __name__ == "__main__":` marks code that should run only on direct execution — it lets one file serve as both an importable module and a runnable program.
:::

```quiz
{
  "question": "After `import math`, which line correctly computes a square root?",
  "options": [
    "`sqrt(25)`",
    "`math.sqrt(25)`",
    "`math(sqrt, 25)`",
    "`import sqrt` first, then `sqrt(25)`"
  ],
  "answer": 1,
  "explain": "`import math` binds only the name `math`; the module's contents live behind the dot. A bare `sqrt` would require `from math import sqrt` instead."
}
```

```quiz
{
  "question": "Your module `pricing.py` contains `print(\"pricing loaded\")` at top level. What happens when another file runs `import pricing`?",
  "options": [
    "Nothing prints — import reads definitions without executing anything",
    "The message prints once, at the moment of import",
    "The message prints every time a `pricing` function is called",
    "The import fails — modules may only contain `def` statements"
  ],
  "answer": 1,
  "explain": "Importing a module runs it top to bottom, once, and caches the result. That's why modules should mostly define things rather than do things."
}
```

With functions, scope, and modules in hand, you can build programs out of named, reusable, well-organized parts. The next module puts those parts to work on the material most programs actually handle — text — beginning with String Methods.
