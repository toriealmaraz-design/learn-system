---
title: Prototypes
---

You've built hundreds of arrays in this course, and every one of them arrived already knowing how to `map`, `filter`, `join`, and `sort`. You never wrote those methods — and, stranger, neither did the array. Ask one what it actually owns:

```js run
const scores = [83, 91, 78];
console.log(Object.hasOwn(scores, "map"));
console.log(typeof scores.map);
```

```output
false
function
```

`Object.hasOwn` asks whether an object holds a property *directly*, and the answer is no. `scores` owns `0`, `1`, `2`, and `length` — nothing else. Yet `scores.map` is plainly a function. Something is answering on the array's behalf, and this lesson is about what.

## Every object has a plan B

Every JavaScript object carries a hidden reference to another object, called its *prototype*. Reading a property is a two-step search: check the object itself; if the property isn't there, follow the hidden reference and check the prototype. If that object doesn't have it either, follow *its* prototype, and so on until the trail ends at `null`. The sequence of objects visited is the *prototype chain*, and it works the way the scope chain worked for variables — start close, search outward, first match wins.

You've been leaning on the chain since your first object literal. Plain `{ }` objects point at a built-in called `Object.prototype`, which is why calling `toString()` on an object you made produces *something*, even though you never wrote a `toString`.

You can build a delegating object yourself. `Object.create(source)` returns a new, empty object whose prototype is `source`:

```js run
const defaults = { volume: 5, theme: "dark" };
const userSettings = Object.create(defaults);
userSettings.volume = 9;
console.log(userSettings.volume);
console.log(userSettings.theme);
console.log(Object.hasOwn(userSettings, "theme"));
```

```output
9
dark
false
```

`userSettings` owns exactly one property, `volume`, because we assigned it. It has never owned a `theme` — the last line proves it — yet reading `userSettings.theme` works, because the lookup misses on `userSettings` and falls through to `defaults`. The object isn't copying from its prototype; it's *borrowing*, live, on every read. And because the link is live, changing `defaults.theme` next week changes what every settings object built on it reads from then on — the same live-link behavior closures showed you with variables, now between objects.

## Reads climb the chain — writes don't

Assignment is different. Writing a property always lands on the object itself, even when the prototype already has a property by that name:

```js run
const defaults = { volume: 5, theme: "dark" };
const userSettings = Object.create(defaults);
userSettings.theme = "light";
console.log(userSettings.theme);
console.log(defaults.theme);
```

```output
light
dark
```

The assignment created a brand-new own property on `userSettings`, which now *shadows* the one on `defaults` — the same word, and the same mechanism, as an inner variable hiding an outer one. `defaults` is untouched, which is exactly what you want: one object customizing itself must not rewrite the defaults every other object relies on.

## The chain under your arrays

Now the opening mystery has a boring, satisfying answer. There is a single object called `Array.prototype`, and it holds `map`, `filter`, `join`, and the rest — each method existing exactly once. Every array's hidden reference points at it. You can inspect the whole chain with `Object.getPrototypeOf`:

```js run
const scores = [83, 91, 78];
console.log(Object.getPrototypeOf(scores) === Array.prototype);
console.log(Object.getPrototypeOf(Array.prototype) === Object.prototype);
console.log(Object.getPrototypeOf(Object.prototype));
```

```output
true
true
null
```

Above `Array.prototype` sits `Object.prototype`, home of the handful of methods every object responds to, such as `toString`. Above that, `null` — end of the line. Strings and numbers play the same game: `"hi".toUpperCase` is found on `String.prototype`. This is why the language can afford to hand every value dozens of methods. A million arrays don't carry a million copies of `map`; they share one.

## What `class` was doing all along

The `class` syntax you learned in Modern JavaScript is a polite front for this machinery. A class's methods aren't copied into each instance — they're placed, once, on an object named `ClassName.prototype`, and `new` wires each instance's hidden reference to it:

```js run
class StopWatch {
  constructor(label) {
    this.label = label;
  }
  describe() {
    return `${this.label} stopwatch`;
  }
}

const kitchen = new StopWatch("kitchen");
const gym = new StopWatch("gym");

console.log(kitchen.describe());
console.log(Object.hasOwn(kitchen, "label"));
console.log(Object.hasOwn(kitchen, "describe"));
console.log(kitchen.describe === gym.describe);
```

```output
kitchen stopwatch
true
false
true
```

Each stopwatch owns its own `label` — the constructor assigned it with `this.` — but neither owns `describe`. Both borrow it from `StopWatch.prototype`, and the last line shows it's literally the same function. Data lives per-object; behavior lives once, on the prototype. That split is the design at the heart of nearly every object you'll ever use in JavaScript.

Two familiar features fall straight out of this picture. `kitchen instanceof StopWatch` is really a chain question: it walks `kitchen`'s prototype chain asking whether `StopWatch.prototype` appears anywhere along it. And when one class `extends` another, the engine simply links their prototype objects — the subclass's prototype has the superclass's as *its* prototype — so a lookup that misses on the instance and misses again one level up keeps climbing and finds the inherited method higher still. Inheritance in JavaScript isn't copying; it's a longer chain.

::: deep
Older code reaches the hidden reference through a property spelled `__proto__`. It works in every browser, but it's a legacy accessor kept for compatibility — prefer `Object.getPrototypeOf`. And if you ever want an object with no prototype at all — a pure dictionary that doesn't even respond to `toString` — `Object.create(null)` builds one.
:::

```quiz
{
  "question": "Arrays don't own a `map` property, yet `scores.map(...)` works. Why?",
  "options": [
    "`map` is copied into every array the moment the array is created",
    "The lookup misses on the array and finds `map` on `Array.prototype`, via the prototype chain",
    "`map` is a language keyword, not a property, so no lookup happens",
    "The engine recreates `map` from scratch each time it's called"
  ],
  "answer": 1,
  "explain": "Property reads that miss on the object itself continue up the prototype chain. Every array's prototype is the single shared `Array.prototype` object, which is where `map` actually lives — one copy, borrowed by all."
}
```

```quiz
{
  "question": "`user` was made with `Object.create(defaults)`, and `defaults.theme` is `\"dark\"`. What does `user.theme = \"light\"` do?",
  "options": [
    "Changes `defaults.theme` to `\"light\"`, since that's where the property lives",
    "Throws an error, because you can't assign to an inherited property",
    "Creates an own `theme` property on `user` that shadows the one on `defaults`",
    "Changes both objects, keeping them in sync"
  ],
  "answer": 2,
  "explain": "Reads climb the prototype chain; writes never do. Assignment puts a new own property on `user`, which from then on shadows `defaults.theme` — and `defaults` itself is left alone."
}
```

One thread is left hanging. `describe` exists once, shared by every stopwatch — yet when `kitchen` calls it, `this.label` is `"kitchen"`, and when `gym` calls it, `"gym"`. How does one function know which object it's working for that moment? That question has a precise, learnable answer, and it's the subject of the next lesson: this.
