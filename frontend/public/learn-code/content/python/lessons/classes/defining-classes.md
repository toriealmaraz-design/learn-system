---
title: Defining Classes
---

By now you have a well-worn pattern for representing a thing: a dictionary. A bank account is `{"owner": "Priya", "balance": 500}`, a song is a dict with a title and an artist, and the JSON you parsed in the last module handed you dictionaries by the dozen. It works — but the functions that operate on those dictionaries live somewhere else entirely, and nothing in the code says which functions belong to which shape of data. A `deposit(account, amount)` function only makes sense for one particular kind of dict, and the only thing enforcing that is your memory.

A class fixes this. A class is a blueprint for a new kind of value — one you define yourself, with the same standing as `list`, `dict`, or `str`. It names the data a thing carries and, as you'll see over this module, keeps the behavior that belongs to that data in the same place.

## Your first class

Here is a bank account as a class instead of a dict:

```python run
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

checking = BankAccount("Priya", 500)
print(checking.owner)
print(checking.balance)
```

```output
Priya
500
```

The `class BankAccount:` line opens the definition, the same way `def` opens a function. By convention class names use CapWords — `BankAccount`, not `bank_account` — which is how you'll spot them in other people's code.

Inside sits `__init__`, which is just a function defined within the class. Functions that live inside a class are called methods, and this particular method is special: Python calls it automatically every time you construct a new object from the blueprint. Constructing looks like a function call on the class itself — `BankAccount("Priya", 500)` — and the object it produces is called an instance of the class.

The parameter `self` is the instance being built. When Python runs `__init__`, it passes the brand-new, empty object in as `self`, and your two arguments fill `owner` and `balance`. The line `self.owner = owner` then attaches the value to the object under the name `owner`. Values attached to an object this way are its attributes, and you read them with a dot: `checking.owner`. That dot is the same one you've used all course — `"hi".upper()` was an attribute lookup on a string, finding a method that strings carry. Now you're building objects with attributes of your own choosing.

## Each instance stands alone

The blueprint is one thing; the objects built from it are many, and independent:

```python run
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

checking = BankAccount("Priya", 500)
savings = BankAccount("Priya", 2750)
savings.balance += 250
print(checking.balance)
print(savings.balance)
```

```output
500
3000
```

Two calls to `BankAccount` produce two separate objects, each with its own `owner` and its own `balance`. Changing `savings.balance` leaves `checking.balance` untouched, exactly as changing one dict never affects another. The difference from dicts is discipline: every `BankAccount` is guaranteed to have gone through `__init__`, so every one has the same two attributes, spelled the same way. There's no such promise for a dictionary you assembled by hand.

## Where self comes from

`self` looks magical until you see the mistake everyone makes once. Leave it out of the parameter list:

```python
class BankAccount:
    def __init__(owner, balance):
        self.owner = owner
        self.balance = balance

checking = BankAccount("Priya", 500)
```

```output
TypeError: BankAccount.__init__() takes 2 positional arguments but 3 were given
```

You passed two arguments, and Python says it received three. The invisible third is the new instance itself, which Python always passes as the first argument to a method. That's the whole trick: `self` is not a keyword, just the conventional name for that first parameter. You could call it something else, and Python wouldn't object — but every Python programmer alive expects `self`, so use it.

::: note
Nothing about `__init__`'s double underscores is decoration. Names shaped `__like_this__` mark methods that Python itself calls at agreed moments — construction, printing, comparison. `__init__` is the first of many; a later lesson in this module tours the rest.
:::

```quiz
{
  "question": "What happens when you run `checking = BankAccount(\"Priya\", 500)`?",
  "options": [
    "Python calls `__init__` directly, and `checking` becomes whatever `__init__` returns",
    "Python creates a new empty instance, passes it to `__init__` as `self` along with the two arguments, and `checking` becomes that instance",
    "Python copies the class, so `checking` and `BankAccount` are the same kind of thing",
    "Nothing yet — the object is only created the first time you read one of its attributes"
  ],
  "answer": 1,
  "explain": "Calling a class builds a fresh instance, hands it to `__init__` as `self` so the attributes can be attached, and gives you back the instance. `__init__` doesn't return the object — Python manages that part."
}
```

```quiz
{
  "question": "Inside `__init__`, what does `self.balance = balance` do?",
  "options": [
    "Creates a local variable that disappears when `__init__` returns",
    "Attaches the value as an attribute of the instance, so it survives after `__init__` finishes",
    "Sets the balance for every instance of the class at once",
    "Renames the parameter so it can be used outside the function"
  ],
  "answer": 1,
  "explain": "A plain `balance` would be a local variable, gone when the function ends — that was the scope lesson. Writing through `self` stores the value on the object itself, which is why `checking.balance` still works later."
}
```

Your accounts can hold data now, but they still can't do anything — depositing means reaching in and editing `balance` from outside. Next, in Attributes and Methods, the behavior moves inside the class where it belongs.
