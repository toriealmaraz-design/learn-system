---
title: Classes
---

You know two ways to make an object: write a literal, or write a factory function like `makeCounter` from the closures lesson. Both are fine at small scale. But suppose your program manages accounts — dozens of them, each carrying the same properties and the same behaviors. Literals drift: one account gets a `deposit` function, another spells it `addFunds`, a third forgets it. What you want is a single recipe, written once, that stamps out objects guaranteed to match.

That's what a class is. Factories can do this job too — you've effectively built one — but `class` is the syntax the language, the ecosystem, and every other JavaScript programmer have settled on, so you need to read and write it fluently.

## A recipe for objects

```js run
class BankAccount {
  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }

  deposit(amount) {
    this.balance += amount;
  }

  describe() {
    return `${this.owner}: $${this.balance}`;
  }
}

const account = new BankAccount("Ines", 100);
account.deposit(50);
console.log(account.describe());
```

```output
Ines: $150
```

Reading from the top: `class BankAccount` declares the recipe. The `constructor` is a special function that runs once per new object, and `new BankAccount("Ines", 100)` is what triggers it — `new` creates a fresh empty object, runs the constructor on it, and hands the finished object back. The `new` is not optional: call a class like a plain function and JavaScript throws an error rather than guess what you meant.

Inside the constructor, `this` means "the object currently being built", so `this.owner = owner` copies the parameter onto the new object as a property. Inside a method like `deposit`, `this` means "the object this method was called on" — in `account.deposit(50)`, that's `account`. The functions written in the class body are its *methods*: no `function` keyword, no commas between them. That comma-free body is the quickest way to tell a class from an object literal at a glance.

::: note
There is more to `this` than these two rules — enough that a later lesson is devoted to it. But for the way you'll use classes now, method calls written `object.method()`, the rule "`this` is the object before the dot" is the whole story.
:::

## Each instance is its own object

An object made by a class is called an *instance*, and every `new` makes an independent one:

```js run
class Thermostat {
  constructor(target) {
    this.target = target;
  }

  nudge(degrees) {
    this.target += degrees;
  }
}

const livingRoom = new Thermostat(20);
const bedroom = new Thermostat(17);
livingRoom.nudge(2);

console.log(livingRoom.target);
console.log(bedroom.target);
```

```output
22
17
```

Nudging the living room leaves the bedroom alone — the same separate-memories behavior your closure counters had, with the state now sitting in plain sight as properties. Instances are ordinary objects in every way you already know: dot access works, destructuring works, `JSON.stringify` will serialize their data. Only the state is per-instance, though; the methods are written once and shared by every instance the class ever makes, which is part of why classes scale better than hand-built literals.

## Inheritance

One class can build on another. `extends` says "start from that recipe", and `super` reaches back to it:

```js run
class Employee {
  constructor(name, salary) {
    this.name = name;
    this.salary = salary;
  }

  describe() {
    return `${this.name} earns $${this.salary}`;
  }
}

class Manager extends Employee {
  constructor(name, salary, teamSize) {
    super(name, salary);
    this.teamSize = teamSize;
  }

  describe() {
    return `${super.describe()} and leads ${this.teamSize} people`;
  }
}

const dana = new Manager("Dana", 90000, 6);
console.log(dana.describe());
console.log(dana instanceof Employee);
```

```output
Dana earns $90000 and leads 6 people
true
```

`Manager extends Employee` means a manager is an employee plus extras. In the subclass constructor, `super(name, salary)` runs the parent constructor, and it must run before the first use of `this` — the parent gets to lay its foundation before you build on it. When a subclass defines a method the parent also has, the subclass version wins for its instances — `describe` here is *overridden* — and `super.describe()` lets the override still call the parent's version instead of duplicating it. The `instanceof` operator confirms the relationship: `dana` is a `Manager`, and therefore also an `Employee`.

Use `extends` sparingly in your own designs — long inheritance chains are famously hard to change, and passing objects to functions usually serves you better. But you'll read `extends` constantly in other people's code, and you'll write it yourself two lessons from now, because JavaScript's built-in error types are classes designed to be extended.

```quiz
{
  "question": "What happens if you call `BankAccount(\"Ines\", 100)` without `new`?",
  "options": [
    "It works like a factory function and returns the object",
    "JavaScript throws an error — classes can only be called with `new`",
    "It creates the object but skips the constructor",
    "It returns `undefined` and fails silently"
  ],
  "answer": 1,
  "explain": "Old-style constructor functions could be called either way, often with messy results. Class syntax closes that trap: without `new` there is no fresh object for `this` to refer to, so the call throws immediately."
}
```

```quiz
{
  "question": "In `Manager`'s constructor, why does `super(name, salary)` come before `this.teamSize = teamSize`?",
  "options": [
    "Purely style — the two lines could go in either order",
    "`super` must be last, so this code is actually a bug",
    "Because `super` runs the parent constructor, and `this` can't be used until it has",
    "Because `teamSize` is defined in `Employee`"
  ],
  "answer": 2,
  "explain": "In a subclass constructor, the object isn't ready until the parent constructor has run. JavaScript enforces the order: touching `this` before calling `super` throws an error."
}
```

Classes give shape to objects you design yourself. JavaScript also ships some ready-made shapes for the two jobs plain objects and arrays handle awkwardly — lookup tables and collections of unique values. Next: Maps and Sets.
