---
title: async and await
---

Promise chains solved the pyramid, but read one honestly and you'll notice your eyes doing work: every step is wrapped in a `.then`, every value arrives as a callback parameter, and the actual logic — boil, steep, pour — is scattered among the plumbing. The code you *wanted* to write looks like the straight-line programs from the first half of this course; the chain is that program wearing scaffolding.

`async` and `await` are syntax for exactly that wish. Underneath, everything is still promises — same objects, same event loop. On the surface, asynchronous code reads top to bottom again.

## From chain to await

Mark a function `async`, and inside it you may write `await` before any promise. The function pauses at that line until the promise settles, then carries on. The tea chain, one more time:

```js run
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function brewTea() {
  console.log("water boiling");
  await wait(1000);
  console.log("tea steeping");
  await wait(1000);
  console.log("tea poured");
}

brewTea();
```

```output
water boiling
tea steeping
tea poured
```

No `.then`, no nesting, no callbacks. Line by line it reads like the synchronous programs you wrote in the loops module, yet each `await` is a genuine one-second pause on a genuine promise.

## await hands you the value

Where `.then` delivered the fulfillment value to a callback, `await` simply *is* the value, ready to assign to a variable:

```js run
function readThermometer() {
  return new Promise((resolve) => setTimeout(() => resolve(21.5), 500));
}

async function report() {
  const degrees = await readThermometer();
  console.log("the office is at", degrees, "degrees");
}

report();
```

```output
the office is at 21.5 degrees
```

`await readThermometer()` unwraps the promise: the function waits half a second, and the expression evaluates to `21.5`. Compare the promise-chain spelling — `readThermometer().then((degrees) => ...)` — same meaning, but here `degrees` is an ordinary `const` you can use on any following line.

## An async function always returns a promise

The `async` keyword changes what a function gives back. Whatever you `return` becomes the fulfillment value of a promise:

```js run
async function boardingGate() {
  return "gate 12";
}

const pending = boardingGate();
console.log(typeof pending.then);
pending.then((gate) => console.log(gate));
```

```output
function
gate 12
```

`boardingGate` looks like it returns a string, but the caller receives an object with a `.then` method — a promise — which fulfills with `"gate 12"`. That's the type check the first log performs. This is what makes async functions composable: one async function can `await` another, and chains and `Promise.all` accept them happily, because from the outside they are just promise-returning functions.

## Pausing is not blocking

The word "pauses" above should have set off an alarm from the event loop lesson — isn't pausing exactly the forbidden thing? No, and the distinction is the heart of this lesson. `await` suspends *the async function only*. The engine bookmarks its place, releases the thread, and the event loop gets on with other work; when the promise settles, the rest of the function is queued to resume:

```js run
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function slowAnnouncement() {
  await wait(1000);
  console.log("now boarding");
}

slowAnnouncement();
console.log("the terminal stays busy");
```

```output
the terminal stays busy
now boarding
```

The second log doesn't wait for the first. Contrast the busy `while` loop from the event loop lesson, which held the thread and froze the page for its full duration: an awaiting function costs the thread nothing. A page can have dozens of async functions parked mid-`await` while it scrolls and repaints without a stutter.

::: deep
When the awaited promise settles, the resumption doesn't join the ordinary task queue — promise callbacks go into a separate *microtask* queue that the event loop drains completely before taking the next regular task. You can go a long way without needing this detail; it matters when you one day wonder why a promise callback beat a `setTimeout(fn, 0)`.
:::

## When the awaited promise rejects

If the promise you're awaiting rejects, `await` turns the rejection into an error raised at that line: the rest of the function is abandoned, and the promise the async function returned rejects in turn. The caller can handle it with the `.catch` you already know:

```js run
function checkStock(item) {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error(item + " is out of stock")), 500);
  });
}

async function placeOrder() {
  const crates = await checkStock("oat milk");
  console.log("ordering", crates, "crates");
}

placeOrder().catch((problem) => console.log("order failed:", problem.message));
```

```output
order failed: oat milk is out of stock
```

The `console.log` inside `placeOrder` never runs — the failure at the `await` line stopped the function — and the rejection surfaces at the call site, where one `.catch` handles it.

```quiz
{
  "question": "`async function count() { return 7; }` — what does calling `count()` give you?",
  "options": [
    "The number `7`",
    "A promise that fulfills with `7`",
    "`undefined`, because async functions can't return values",
    "The string `\"7\"`"
  ],
  "answer": 1,
  "explain": "`async` wraps the return value in a promise, always. To get the `7` you must go through the promise — `await count()` or `count().then(...)` — even though the body looks perfectly synchronous."
}
```

```quiz
{
  "question": "While an async function sits at `await slowThing()` for five seconds, what is the rest of the page doing?",
  "options": [
    "Frozen — `await` holds the thread just like a long loop",
    "Running normally — `await` suspends only that function and releases the thread",
    "Other JavaScript runs, but rendering is paused until the promise settles",
    "It depends on how long the promise takes"
  ],
  "answer": 1,
  "explain": "`await` parks the function and gives the thread back; clicks, timers, and repaints continue. That's the whole difference from the busy loop in the event loop lesson, which held the thread and froze everything."
}
```

Every promise you've awaited so far had a `setTimeout` hiding inside — training weights. The function this machinery was really built for talks to other computers. Next: fetch.
