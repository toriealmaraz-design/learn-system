---
title: Scope and Closures
---

Your programs now contain a growing crowd of names — variables, parameters, loop counters. If every name were visible everywhere, you'd need a globally unique name for each of them, and using `i` in two different loops would be a collision. Programs would be unwritable past a hundred lines.

They aren't, because of *scope*: every variable has a region of the program where it exists, and outside that region it simply isn't there. Scope is the rulebook for who can see what. Learn the rules and you get one of JavaScript's best features almost for free — the closure, a function that carries private, persistent memory.

## Block scope

A variable declared with `let` or `const` lives inside the nearest pair of curly braces — a *block* — and vanishes at the closing brace. You've been inside blocks since your first `if`. Code in a block can see outward, to variables declared in the surrounding code:

```js run
const order = "flat white";

if (order === "flat white") {
  const size = "regular";
  console.log(`${order}, ${size}`);
}
```

```output
flat white, regular
```

Inside the block, both `order` (from outside) and `size` (from inside) are visible. But visibility is one-directional — the outside cannot see in:

```js
if (true) {
  const discount = 0.1;
}

console.log(discount);
```

```output
ReferenceError: discount is not defined
```

By the time the `console.log` runs, `discount` doesn't exist anymore. This is a feature, not a limitation: a variable that can't leak out of its block can't be trampled by unrelated code, and a reader knows the whole life of `discount` fits between two braces.

## The scope chain

Function bodies are scopes too, and scopes nest. When code mentions a name, JavaScript looks for it in the innermost scope first, then the one wrapping it, then the one wrapping that, out to the top level of the program. That lookup path is called the *scope chain*:

```js run
const cafeName = "The Grind";

function receiptHeader() {
  const rule = "==============";
  return `${rule}\n${cafeName}\n${rule}`;
}

console.log(receiptHeader());
```

```output
==============
The Grind
==============
```

Inside `receiptHeader`, the name `rule` is found immediately — it's local. The name `cafeName` isn't local, so the search moves outward and finds it at the top level. Crucially, which scopes a function can search is fixed by *where the function is written in the source*, not by where it's called from. Functions see the world they were born into.

The search stops at the first match, which has a side effect worth knowing about. If an inner scope declares its own variable with the same name as an outer one, the inner variable wins for the duration of that scope — the outer one isn't changed or destroyed, just temporarily hidden. This is called *shadowing*. It's why two loops can both use a counter named `i` without interfering: each `let i` is a separate variable in a separate scope, and neither can see the other. Deliberate shadowing is usually a bad idea in your own code — same name, different meaning, confused reader — but accidental, harmless shadowing happens constantly, and the scope chain is what keeps it harmless.

## Closures

Here's where it gets interesting. Local variables normally vanish when their function returns. But what if a function *creates another function* that uses those locals — and hands it back?

```js run
function makeCounter() {
  let count = 0;
  return function () {
    count += 1;
    return count;
  };
}

const nextTicket = makeCounter();

console.log(nextTicket());
console.log(nextTicket());
console.log(nextTicket());
```

```output
1
2
3
```

`makeCounter` declares `count`, builds an inner function that increments it, and returns that inner function. By all rights `count` should be gone the moment `makeCounter` finishes. It isn't — the returned function still refers to it, so JavaScript keeps it alive. A function bundled together with the outer variables it uses is called a *closure*. The inner function has "closed over" `count`.

Look at what that buys you. `count` is genuinely private: no other code can read it, reset it, or even prove it exists. The only way to touch it is through `nextTicket`. That's persistent, protected state, built from nothing but the scope rules.

If this feels like a lot of machinery for a ticket counter, hold the thought. Closures are how JavaScript code remembers things between moments — a button that knows how many times it's been clicked, a search box that remembers what you last typed, a game that keeps score. Whole chapters of this course, from event handlers to asynchronous code, quietly run on the pattern you just watched: an outer function sets up some state, an inner function carries it forward.

## Every call builds a fresh scope

Each call to `makeCounter` runs the body again, creating a brand-new `count` and a brand-new inner function closed over it. Counters made by separate calls share nothing:

```js run
function makeCounter() {
  let count = 0;
  return function () {
    count += 1;
    return count;
  };
}

const bakeryQueue = makeCounter();
const pharmacyQueue = makeCounter();

console.log(bakeryQueue());
console.log(bakeryQueue());
console.log(bakeryQueue());
console.log(pharmacyQueue());
```

```output
1
2
3
1
```

Three bakery tickets don't move the pharmacy's number. Two closures, two separate `count` variables — same code, different memories.

## Closures capture variables, not values

One subtlety is worth pinning down now, because it will explain otherwise-baffling bugs later. A closure holds on to the *variable itself*, not a snapshot of its value at creation time:

```js run
function makeAnnouncer() {
  let status = "boarding soon";
  const announce = () => `Flight LX14 is ${status}`;
  status = "boarding now";
  return announce;
}

const announce = makeAnnouncer();
console.log(announce());
```

```output
Flight LX14 is boarding now
```

The arrow was created while `status` said `"boarding soon"`, but it prints the later value. The closure kept a live link to `status`, and reads whatever the variable holds at the moment the function actually runs.

::: deep
Why doesn't `count` get cleaned up? JavaScript's garbage collector reclaims memory only when nothing can reach it anymore. As long as `nextTicket` exists and refers to `count`, the variable is reachable, so it survives. Drop the last reference to the closure and the whole scope quietly disappears with it.
:::

```quiz
{
  "question": "After `const a = makeCounter(); const b = makeCounter(); a(); a();` — what does `b()` return?",
  "options": [
    "`3`, because all counters share one `count`",
    "`1`, because each call to `makeCounter` created its own `count`",
    "`0`, because `b` was never incremented before this call",
    "`undefined`, because `count` vanished when `makeCounter` returned"
  ],
  "answer": 1,
  "explain": "Every call to `makeCounter` runs the body afresh, so `a` and `b` close over two different `count` variables. `b`'s starts at 0 and this first call moves it to 1."
}
```

```quiz
{
  "question": "A closure created while an outer variable held `10` runs after that variable was changed to `99`. Which value does it see?",
  "options": [
    "`10` — closures snapshot values at creation time",
    "`99` — closures keep a live link to the variable itself",
    "Neither — reading a changed outer variable is a ReferenceError",
    "Both, depending on whether the closure is an arrow function"
  ],
  "answer": 1,
  "explain": "A closure captures the variable, not a copy of its contents. Reads happen when the closure runs, so it sees the current value — `99`. Arrow or not makes no difference."
}
```

You've now seen functions returned from functions. The mirror image — functions handed *into* functions — is just as powerful, and together they form a style of programming JavaScript is famous for. Next: Higher-Order Functions.
