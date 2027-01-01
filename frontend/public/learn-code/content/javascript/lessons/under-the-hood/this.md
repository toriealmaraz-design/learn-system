---
title: this
---

The prototypes lesson ended on a puzzle: a class's methods exist once, on the prototype, shared by every instance — yet `kitchen.describe()` reported the kitchen's label and `gym.describe()` the gym's. One function, different answers. The mechanism is `this`, and the rule that governs it is short enough to fit on an index card: **`this` is an invisible extra parameter, and its value is decided by how the function is *called*, not by where it was written.**

That rule surprises people, because every other name in JavaScript works the opposite way. Variables are resolved by where a function was defined — that was the whole point of closures. `this` alone is filled in fresh at the call site, and most `this` bugs are just that rule, unremembered.

## The call site decides

Call a function with a dot — `object.method()` — and `this` inside that call is the object before the dot:

```js run
function introduce() {
  return `I'm ${this.name}, ${this.role}`;
}

const director = { name: "Ines", role: "director", introduce };
const editor = { name: "Tomas", role: "editor", introduce };

console.log(director.introduce());
console.log(editor.introduce());
```

```output
I'm Ines, director
I'm Tomas, editor
```

One function, stored on two objects, produces two different sentences — because each call site put a different object in front of the dot. This is exactly how a prototype method serves a thousand instances: `kitchen.describe()` finds `describe` up the chain, but the dot belongs to `kitchen`, so `this` is `kitchen`. The lookup and the `this`-binding are separate steps, and only the dot at the call matters.

## A method, detached

Since the dot at the call site is what sets `this`, removing the dot removes `this`. Copy a method into a plain variable and call it bare, and the object is gone:

```js
const counter = {
  count: 0,
  increment() {
    this.count += 1;
  }
};

const increment = counter.increment;
increment();
```

```output
TypeError: Cannot read properties of undefined (reading 'count')
```

In modern JavaScript — modules and class bodies, which run in strict mode — a plain `fn()` call sets `this` to `undefined`, so `this.count` explodes. In old-style loose scripts it's quietly worse: `this` becomes the global object, and the increment lands on a global `count` nobody wanted. Either way, `counter.increment` didn't "belong" to `counter` in any deep sense. The property lookup and the call happened as two separate steps, and by the time the call ran, no dot was in sight.

This isn't an exotic accident. You do it every time you hand a method somewhere as a callback — `setTimeout(counter.increment, 1000)` and `button.addEventListener("click", counter.increment)` both pass the bare function and lose the object. The DOM adds a wrinkle of its own: an event handler written with the `function` keyword is called with `this` set to the element that fired the event. Useful occasionally, surprising always — one more reason `this` bugs cluster around callbacks.

## Pinning it down with bind

Every function has a `bind` method: `fn.bind(obj)` returns a *new* function whose `this` is permanently locked to `obj`, however it's later called:

```js run
const counter = {
  count: 0,
  increment() {
    this.count += 1;
  }
};

const increment = counter.increment.bind(counter);
increment();
increment();
console.log(counter.count);
```

```output
2
```

The bound function can travel anywhere — into a timer, an event listener, an array of callbacks — and still reach the right object. A close relative, `call`, sets `this` for a single invocation instead: `introduce.call(director)` runs `introduce` once with `this` as `director`.

There's a fourth way to set `this`, and you've been using it since the Classes lesson: `new`. A constructor call builds a fresh object, wires its prototype link, and runs the constructor with `this` bound to that new object — which is exactly why `this.label = label` inside the previous lesson's `StopWatch` landed the data on each instance rather than anywhere else.

## Arrow functions opt out

Arrow functions have no `this` of their own — none to bind, none to lose. Mention `this` inside an arrow and it's treated like any ordinary outer variable: resolved through the scope chain, from wherever the arrow was *written*. That makes arrows the natural choice for callbacks inside methods:

```js run
const team = {
  name: "Night Shift",
  members: ["Ana", "Rui", "Bea"],
  roster() {
    return this.members.map(member => `${member} (${this.name})`);
  }
};

console.log(team.roster().join(", "));
```

```output
Ana (Night Shift), Rui (Night Shift), Bea (Night Shift)
```

The arrow passed to `map` is called by `map` as a bare function — the very situation that just produced a `TypeError`. But the arrow never asks the call site. It closes over the `this` of `roster`, which was called with a dot, so `this.name` works. Had you written that callback with the `function` keyword, it would have carried its own call-site-decided `this` — `undefined` — and failed.

::: warn
The same opt-out makes arrows a poor choice *as* methods. Write `greet: () => this.name` in an object literal and the arrow's `this` comes from the code surrounding the literal — not from the object, no matter how many dots you call it with. Use shorthand methods for behavior on objects; use arrows for the callbacks inside them.
:::

The whole system, on one card. When a function runs, `this` is:

1. the new object, if called with `new`;
2. the object before the dot, if called as `object.method()`;
3. whatever was locked in, if the function came from `bind` (or passed to `call`);
4. `undefined`, if called bare in modern, strict-mode code.

Arrows skip the list entirely and read `this` from their enclosing scope.

```quiz
{
  "question": "In a module, `const speak = parrot.speak; speak();` throws a `TypeError` inside `speak`. Why?",
  "options": [
    "Copying a method out of an object deletes it from the object",
    "`this` was fixed to `parrot` when `speak` was defined, and copying broke that link",
    "The bare call `speak()` has no object before a dot, so `this` is `undefined` in strict mode",
    "Functions stored in variables always lose access to their own parameters"
  ],
  "answer": 2,
  "explain": "`this` is decided per call, not at definition — there was never a permanent link to break. A bare call supplies no object, so strict-mode `this` is `undefined`, and reading a property of it throws. `parrot.speak()` or `speak.bind(parrot)` would both fix it."
}
```

```quiz
{
  "question": "Why does an arrow function used as a callback inside a method see the method's `this`?",
  "options": [
    "Arrows bind `this` to whichever object they're stored in",
    "Arrows have no `this` of their own, so the name resolves through the scope chain to the enclosing method's `this`",
    "`map` and friends pass the correct `this` to arrows as a hidden argument",
    "Arrows snapshot `this` from whoever eventually calls them"
  ],
  "answer": 1,
  "explain": "An arrow treats `this` like any captured outer variable — closure rules, not call-site rules. It reads the `this` of the scope where it was written, which inside a method is whatever the method call established."
}
```

`this` is one of two systems silently rewriting meaning under your code. The other decides what happens when you subtract a string from a number — and it deserves the same precise treatment. Next: Coercion in Depth.
