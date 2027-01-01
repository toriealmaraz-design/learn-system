---
title: Inheritance
---

Your bank grows. Now it offers savings accounts, which behave exactly like the `BankAccount` you built — deposits, withdrawals, the no-overdraw rule — plus one extra ability: earning interest. The obvious move is to copy the whole class, paste it under a new name, and add a method. The obvious move is a trap. The day you fix a bug in `withdraw`, you now have to remember to fix it twice, and one day you won't.

Inheritance is Python's answer: define a new class as an extension of an existing one, stating only what's different.

## A class that extends another

Put the parent class in parentheses after the new class's name:

```python run
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

class SavingsAccount(BankAccount):
    def add_interest(self):
        self.balance += self.balance * 0.02

nest_egg = SavingsAccount("Priya", 1000)
nest_egg.deposit(500)
nest_egg.add_interest()
print(nest_egg.balance)
```

```output
1530.0
```

`SavingsAccount(BankAccount)` declares that `SavingsAccount` is a subclass — also called a child — of `BankAccount`, the superclass or parent. The child inherits everything the parent defines: `nest_egg` was built by the parent's `__init__` and deposited into by the parent's `deposit`, even though `SavingsAccount`'s own body mentions neither. The mechanism is the attribute lookup you already know, grown one step longer: instance first, then the class, then the parent class. `add_interest` is the only thing `SavingsAccount` adds, and it's the only thing you wrote.

## Overriding, and reaching back with super()

Sometimes the child doesn't just add behavior — it needs to replace some. A checking account with overdraft protection needs an extra attribute, and a looser withdrawal rule:

```python run
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount

class CheckingAccount(BankAccount):
    def __init__(self, owner, balance, overdraft_limit):
        super().__init__(owner, balance)
        self.overdraft_limit = overdraft_limit

    def withdraw(self, amount):
        if amount > self.balance + self.overdraft_limit:
            raise ValueError("insufficient funds")
        self.balance -= amount

bills = CheckingAccount("Priya", 200, 300)
bills.withdraw(350)
print(bills.balance)
```

```output
-150
```

Defining a method with the same name as the parent's is called overriding: the lookup finds the child's version first, so the parent's never runs. `CheckingAccount` overrides both `__init__` and `withdraw`, and the withdrawal of 350 from a balance of 200 succeeds because the child's rule allows it.

The interesting line is `super().__init__(owner, balance)`. Overriding `__init__` means the parent's version — the one that attaches `owner` and `balance` — no longer runs on its own, and you rarely want to retype its work. `super()` gives you a handle on the parent class, so the child can run the parent's `__init__` first and then add what's new. Override to change behavior; call `super()` to keep the parts worth keeping.

## Asking who's who

A `CheckingAccount` is still a `BankAccount`, and Python will confirm it. These lines continue the program above:

```python
print(isinstance(bills, CheckingAccount))
print(isinstance(bills, BankAccount))
```

```output
True
True
```

`isinstance` checks whether an object is an instance of a class or of any subclass of it — which is precisely why inheritance works in practice. Any function written to accept a `BankAccount` will accept a `CheckingAccount` without modification, because everything it relies on is still there.

One more piece of the family tree: every class you define, even one with no parentheses, silently inherits from a built-in class called `object`. That's where instances get their default behaviors — like the unhelpful text you get when you print one. Hold that thought for the next lesson.

::: warn
Inheritance is the most overused tool in object-oriented programming. It earns its keep only when the child genuinely *is* a kind of the parent — a savings account is a bank account. If a class merely *has* or *uses* another — an account has an owner — store an instance as an attribute instead. Deep towers of subclasses are where bugs go to hide.
:::

```quiz
{
  "question": "A subclass defines its own `withdraw` method with the same name as its parent's. What happens when you call `withdraw` on an instance of the subclass?",
  "options": [
    "Python raises an error because the name is already taken",
    "Both versions run, parent first",
    "Only the subclass's version runs, because attribute lookup finds it before the parent's",
    "Only the parent's version runs, because the parent was defined first"
  ],
  "answer": 2,
  "explain": "Lookup goes instance, then class, then parent. The child's method is found first and the parent's is skipped entirely — unless the child calls it deliberately through `super()`."
}
```

```quiz
{
  "question": "Why does `CheckingAccount.__init__` call `super().__init__(owner, balance)`?",
  "options": [
    "It's required — Python refuses to create a subclass instance without it",
    "To run the parent's `__init__`, which attaches `owner` and `balance`, before adding the new attribute",
    "To create a second, separate `BankAccount` object that the checking account wraps",
    "To notify the parent class that a new subclass exists"
  ],
  "answer": 1,
  "explain": "Overriding `__init__` replaces the parent's version, so its attribute-attaching work would be lost. `super()` lets the child reuse it instead of retyping it. No second object is created — it all happens to the one instance."
}
```

Printing `bills` still produces that cryptic `<__main__.CheckingAccount object at ...>` text inherited from `object`. Your classes hold real data and real rules; next, Dunder Methods teaches them to print, compare, and add like Python natives.
