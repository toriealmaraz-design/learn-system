---
title: Parameters and Arguments
---

A function with one parameter is hard to call incorrectly. Add a second and you've invented a new way to be wrong: the caller has to remember which value comes first. Add an option that's nearly always the same — a currency, a rounding rule — and every caller pays for it at every call. Python's answers to both problems live in the parentheses, and they start with two words worth keeping straight. A parameter is a name in a function's definition. An argument is the value you actually pass when you call it. The parameter is the slot; the argument is what lands in the slot.

## Position is the default contract

```python run
def describe_pet(name, species):
    print(name, "is a", species)

describe_pet("Biscuit", "dog")
describe_pet("dog", "Biscuit")
```

```output
Biscuit is a dog
dog is a Biscuit
```

Ordinarily, arguments land in parameters purely by position: first argument into the first parameter, second into the second. The second call is legal Python and nonsense English, and nothing warns you — Python has no way to know that nobody names a dog "dog". With two parameters this is survivable. With five, it's a bug factory.

## Keyword arguments name the slot

You can opt out of position by naming the parameter at the call site:

```python run
def describe_pet(name, species):
    print(name, "is a", species)

describe_pet(species="cat", name="Mochi")
```

```output
Mochi is a cat
```

Each argument now says exactly which slot it fills, so order stops mattering and the call documents itself. You can also mix the two styles in one call — positional arguments first, keyword arguments after.

::: note
Once one argument is passed by keyword, everything after it must be too. `describe_pet(name="Mochi", "cat")` is a `SyntaxError`: after the keywords start, Python has no way to decide which slot a bare value should fill.
:::

## Default values

When a parameter has a sensible usual value, declare it in the definition and let most callers ignore it:

```python run
def label_price(amount, currency="EUR"):
    print(amount, currency)

label_price(4.5)
label_price(4.5, "USD")
label_price(9.99, currency="GBP")
```

```output
4.5 EUR
4.5 USD
9.99 GBP
```

`currency="EUR"` means: if the caller supplies nothing for this slot, use `"EUR"`. Callers who care override it, positionally or by keyword; everyone else writes shorter calls. One rule follows from position-based filling: parameters with defaults must come after parameters without them. `def label_price(currency="EUR", amount)` is a `SyntaxError`, because a call like `label_price(4.5)` would be ambiguous about which slot the value fills.

## Any number of arguments

Some functions can't fix their argument count in advance. A parameter marked with `*` collects every remaining positional argument into a tuple:

```python run
def total_bill(*amounts):
    return sum(amounts)

print(total_bill(12.5, 3.75))
print(total_bill(5, 10, 15, 20))
```

```output
16.25
50
```

Inside the body, `amounts` is an ordinary tuple — loop over it, index it, or hand it whole to `sum`. You've been calling a function built this way since your first program: `print` accepts one argument or ten without complaint.

::: deep
The same trick exists for keyword arguments: a parameter written `**details` collects any keyword arguments the definition didn't name into a dictionary. In real code you'll usually see the pair under their conventional names, `*args` and `**kwargs`.
:::

## The mutable default trap

Defaults have one genuinely sharp edge, and it cuts everyone eventually. Use a list as a default and watch what the second call returns:

```python run
def add_task(task, tasks=[]):
    tasks.append(task)
    return tasks

print(add_task("buy milk"))
print(add_task("walk dog"))
```

```output
['buy milk']
['buy milk', 'walk dog']
```

The second call was supposed to start fresh; instead it inherited the first call's task. The cause: a default value is created once, when the `def` line runs — not once per call. Every call that relies on the default shares that single list, and `append` changes it in place. The convention that fixes it: default to `None` and build the list inside the body, so each call constructs its own.

```python run
def add_task(task, tasks=None):
    if tasks is None:
        tasks = []
    tasks.append(task)
    return tasks

print(add_task("buy milk"))
print(add_task("walk dog"))
```

```output
['buy milk']
['walk dog']
```

`is None` asks whether `tasks` holds the actual `None` value, and is the standard way to test for it. `None` itself can't be modified, so it's perfectly safe as a default; the danger is specific to mutable defaults — lists, dictionaries, sets — which quietly carry state from one call into the next.

```quiz
{
  "question": "Given `def label_price(amount, currency=\"EUR\")` and the call `label_price(7.5, currency=\"USD\")`, which of these is an argument?",
  "options": [
    "`amount`",
    "`currency`",
    "`7.5`",
    "The `def` line as a whole"
  ],
  "answer": 2,
  "explain": "Parameters are the names in the definition — `amount` and `currency`. Arguments are the values supplied at the call: `7.5` and `\"USD\"`."
}
```

```quiz
{
  "question": "`def log_visit(city, seen=[])` appends `city` to `seen` and returns it. You call `log_visit(\"Oslo\")`, then `log_visit(\"Cairo\")`. What does the second call return?",
  "options": [
    "`['Cairo']`",
    "`['Oslo', 'Cairo']`",
    "`[]`",
    "It raises an error, because the default was already used"
  ],
  "answer": 1,
  "explain": "The default list is created once, when the `def` runs, and shared by every call that relies on it. The first call's `\"Oslo\"` is still in the list when the second call appends `\"Cairo\"`."
}
```

Both versions of `add_task` used a name, `tasks`, that exists only while a call is running — and the broken version showed that "only while" has fine print. Where names live, which code can see them, and when they disappear is a set of rules with its own name: Scope. That's next.
