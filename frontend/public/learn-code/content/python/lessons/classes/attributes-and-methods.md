---
title: Attributes and Methods
---

The `BankAccount` class from the last lesson stores an owner and a balance, but any code anywhere can reach in and do `checking.balance -= 1000` — no checks, no rules. If withdrawals must never exceed the balance, that rule currently lives nowhere. The promise of classes was to bundle data with the code that owns it; time to deliver the second half.

## Behavior moves inside

A method is a function defined inside a class. Give the account its own `deposit` and `withdraw`:

```python run
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount

checking = BankAccount("Priya", 500)
checking.deposit(120)
checking.withdraw(45)
print(checking.balance)
```

```output
575
```

Each method takes `self` first, just as `__init__` did, and Python fills it in for you: the call `checking.deposit(120)` means "run `deposit` with `checking` as `self` and `120` as `amount`". That's why the method can read and change `self.balance` — it's operating on whichever instance appeared left of the dot.

Notice what `withdraw` does when the rule is broken: it raises a `ValueError`, the same mechanism you met in the exceptions lesson. This is the payoff of bundling. The rule "never overdraw" is written once, inside the class, and every withdrawal in the whole program goes through it. Code that calls `withdraw` doesn't need to remember the rule; code that bypasses it by editing `balance` directly is now visibly doing something rude.

Methods can also call each other through `self`. Suppose accounts need transfers — a fragment to add inside the class:

```python
def transfer(self, other, amount):
    self.withdraw(amount)
    other.deposit(amount)
```

`transfer` doesn't restate the overdraw rule; it calls `self.withdraw`, which already enforces it. If the withdrawal raises `ValueError`, the transfer stops before any deposit happens. Building bigger methods out of smaller ones keeps each rule living in exactly one place.

## Attributes the whole class shares

Every attribute so far has belonged to one instance. Sometimes a value belongs to the class itself — the same for every account. Assign it directly in the class body, outside any method:

```python run
class BankAccount:
    interest_rate = 0.02

    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def add_interest(self):
        self.balance += self.balance * BankAccount.interest_rate

checking = BankAccount("Priya", 500)
savings = BankAccount("Priya", 2000)
checking.add_interest()
savings.add_interest()
print(checking.balance)
print(savings.balance)
```

```output
510.0
2040.0
```

`interest_rate` is a class attribute: stored once, on `BankAccount` itself, and visible from every instance. When Python evaluates `checking.interest_rate`, it looks on the instance first; finding nothing there, it looks on the class. That two-step lookup is the rule to remember — instance first, then class. Class attributes suit values that are genuinely shared: a rate, a limit, a default setting you'd otherwise repeat in every `__init__`.

## The shadowing trap

The lookup rule has a sharp edge. Reading through an instance falls back to the class, but assigning through an instance never touches the class — it creates a new instance attribute that shadows the shared one:

```python run
class BankAccount:
    interest_rate = 0.02

    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

checking = BankAccount("Priya", 500)
checking.interest_rate = 0.05
print(checking.interest_rate)
print(BankAccount.interest_rate)
```

```output
0.05
0.02
```

After the assignment, `checking` carries its own `interest_rate`, found first by the lookup rule, while every other account still sees `0.02` from the class. Sometimes that's exactly what you want — one special account with a negotiated rate. But if you meant to change the rate for everyone, assign on the class: `BankAccount.interest_rate = 0.05`.

::: warn
Never use a mutable value — a list, dict, or set — as a class attribute you intend instances to modify. Because it's stored once on the class, every instance that appends to it is appending to the same shared object. Per-instance collections belong in `__init__`: `self.transactions = []`.
:::

```quiz
{
  "question": "What does the call `checking.withdraw(45)` actually do?",
  "options": [
    "Runs `withdraw` with `checking` passed as `self` and `45` as `amount`",
    "Runs `withdraw` with only `45`, since `self` is optional when calling",
    "Looks up a variable named `withdraw` inside `__init__`",
    "Copies `checking`, runs the method on the copy, and returns the copy"
  ],
  "answer": 0,
  "explain": "The object left of the dot becomes `self`. Methods change the instance they were called on — no copies involved — which is why `checking.balance` is different afterwards."
}
```

```quiz
{
  "question": "Given the class attribute `interest_rate = 0.02`, what does `savings.interest_rate = 0.09` change?",
  "options": [
    "The rate for every existing and future `BankAccount`",
    "Only `savings`, by creating an instance attribute that shadows the class one",
    "Nothing — class attributes are read-only from instances, so this raises an error",
    "The class attribute, but only until `savings` is deleted"
  ],
  "answer": 1,
  "explain": "Assignment through an instance always writes to the instance. The class attribute is untouched and other accounts still see `0.02`. To change the shared value, assign on the class itself."
}
```

One class, holding its data and enforcing its own rules. The next problem arrives when you need a second class that's almost the same — a savings account that is a bank account, plus a little more. Copying the whole class would be a maintenance debt. Inheritance is the alternative.
