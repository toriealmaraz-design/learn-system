---
title: Dataclasses
---

Look back at the classes you've written this module. Every one began with an `__init__` that does nothing but copy parameters onto `self`, line by line. Then, if you wanted printable, comparable objects, you added a `__repr__` that recites the attributes and an `__eq__` that compares them. Three methods, entirely mechanical, spelled out by hand — and repeated for every class that's mostly a bundle of data. A song, a point, an invoice line: same ceremony every time.

Python ships a machine for exactly this. It lives in the standard library's `dataclasses` module, and it writes the boilerplate for you.

## The generated class

```python run
from dataclasses import dataclass

@dataclass
class Song:
    title: str
    artist: str
    seconds: int

track = Song("Holiday", "Green Day", 232)
print(track)
print(track == Song("Holiday", "Green Day", 232))
```

```output
Song(title='Holiday', artist='Green Day', seconds=232)
True
```

No `__init__`, yet construction works. No `__repr__`, yet printing is legible. No `__eq__`, yet equality compares contents. The `@dataclass` line generated all three from the field list below it.

Two pieces of new syntax deserve honest labels. The `@dataclass` line is a decorator — read it as "rewrite the class that follows, adding the standard methods". How decorators work under the hood is a lesson of its own in the next module; for now the effect is what matters. And `title: str` is a type annotation: a declaration that this field holds a string. Annotations also get a full lesson later — here, their job is simply to mark the class body's names as fields. The dataclass machinery reads them top to bottom to learn what fields exist and in what order, and that order becomes the parameter order of the generated `__init__`.

## Defaults, and the mutable trap

Fields can have default values, written like default parameter values:

```python run
from dataclasses import dataclass, field

@dataclass
class Song:
    title: str
    artist: str
    seconds: int = 0
    tags: list = field(default_factory=list)

anthem = Song("Holiday", "Green Day")
anthem.tags.append("punk")
print(anthem)
```

```output
Song(title='Holiday', artist='Green Day', seconds=0, tags=['punk'])
```

`seconds: int = 0` behaves exactly as you'd hope. But `tags` uses the odd-looking `field(default_factory=list)` instead of `tags: list = []`, and the reason echoes the warning from the attributes lesson: a single list created once would be shared by every instance that didn't supply its own, so one song's tags would bleed into all the others. `default_factory=list` says "call `list()` freshly for each new instance". Try the naive version and Python refuses outright:

```output
ValueError: mutable default <class 'list'> for field tags is not allowed: use default_factory
```

A guardrail that names its own fix is a small kindness; take it.

## Frozen instances

Some values should never change after construction — configuration, currencies, coordinates you've already handed to other code. Pass `frozen=True` and the generated class rejects all assignment:

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Currency:
    code: str
    symbol: str

usd = Currency("USD", "$")
usd.code = "EUR"
```

```output
dataclasses.FrozenInstanceError: cannot assign to field 'code'
```

You've met this character before: tuples are frozen lists, and here is the same immutability for objects of your own design. A frozen dataclass makes a promise the whole program can rely on — whoever holds a `Currency` knows nobody else is quietly editing it.

One boundary to keep clear: a dataclass is not a different species of class. It's an ordinary class whose mechanical methods were generated. You can add your own methods to it, inherit from it, and hand-write any dunder the generator's version doesn't suit. Use a dataclass when a class is mostly data with a method or two; write the class by hand when construction involves real logic. Knowing the manual version — and this module made sure you do — is what lets you read the generated one.

```quiz
{
  "question": "What does the `@dataclass` decorator generate from the field list `title: str` and `artist: str`?",
  "options": [
    "Methods including `__init__`, `__repr__`, and `__eq__`, built from the fields in order",
    "Runtime checks that reject any value that isn't the annotated type",
    "A dictionary that stores the fields instead of real attributes",
    "Nothing until the first instance is created"
  ],
  "answer": 0,
  "explain": "The decorator reads the annotated fields and writes the mechanical methods for you. The annotations are labels for the generator, not enforced checks — passing an `int` where `str` is annotated will not raise an error."
}
```

```quiz
{
  "question": "Why does a dataclass require `field(default_factory=list)` instead of allowing `tags: list = []`?",
  "options": [
    "Empty lists are not valid default values in Python",
    "A single default list would be shared across instances, so one object's changes would appear in the others",
    "`default_factory` is faster because the list is created only once",
    "Lists can only be created inside `__init__` methods"
  ],
  "answer": 1,
  "explain": "It's the shared-mutable problem again: one list object, created when the class is defined, would become every instance's default. `default_factory=list` calls `list()` per instance, and it creates more lists, not fewer — that's the point."
}
```

That closes the module: your classes construct, guard, inherit, print, compare, and now mostly write themselves. The next module, Deeper Python, starts by prying open something you've trusted blindly since week one — what a `for` loop actually does — in Iterators.
