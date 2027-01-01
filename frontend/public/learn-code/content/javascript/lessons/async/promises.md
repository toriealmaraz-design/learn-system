---
title: Promises
---

The pyramid at the end of the last lesson is a symptom of something deeper. With callbacks, you hand your function into someone else's code and hope: hope it gets called, hope it gets called only once, hope errors reach you. And because each step lives inside the previous one's callback, sequence and error handling smear across every level of the pyramid.

A *promise* turns the arrangement inside out. Instead of you passing a callback into the slow operation, the operation immediately hands you back an object — a promise — that stands for the result that hasn't arrived yet. You attach your functions to that object, on your side of the fence, and you can store it, return it, or combine it with others like any other value.

## A promise's life

A promise is always in one of three states. It starts *pending* — the result isn't in. It then settles, exactly once, into one of two final states: *fulfilled* with a value, or *rejected* with a reason. Once settled, it never changes again. That once-and-forever rule is half the point: the "hope it's called exactly once" anxiety of raw callbacks is simply gone, enforced by the object itself. And because a promise is an ordinary object, you can do things with it that a callback arrangement never allowed — store it in a variable, pass it to a function, return it, keep several in an array. The future became a value.

You build one with `new Promise(...)`, passing a function that receives a `resolve` function to call when the work is done. Here that wraps a timer:

```js run
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

console.log("ordering");
wait(1000).then(() => console.log("order ready"));
console.log("finding a table");
```

```output
ordering
finding a table
order ready
```

`wait(1000)` returns a pending promise immediately. The `.then` method registers a callback to run when the promise fulfills — it does not wait. So the program runs to completion, "finding a table" and all, and a second later the event loop delivers the fulfillment.

::: note
`new` is a keyword that constructs a fresh object from a blueprint — here, a fresh `Promise`. It gets a proper treatment in the Classes lesson; for now, `new Promise(...)` is a pattern to recognize rather than dissect.
:::

## The value arrives with the call

Whatever you pass to `resolve` becomes the promise's fulfillment value, and `.then` hands it to your callback:

```js run
function readThermometer() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(21.5), 500);
  });
}

readThermometer().then((degrees) => console.log("reading:", degrees));
```

```output
reading: 21.5
```

This is the shape of nearly every promise you'll consume: a function that returns a promise, and a `.then` that receives the eventual value. You will write `new Promise` rarely — mostly, built-in functions manufacture the promises and you handle them.

## Chains, not pyramids

Here is the payoff. `.then` itself returns a new promise, so you can call `.then` on the result — and if your callback returns a promise, the chain waits for it to settle before moving on. The tea pyramid from last lesson, flattened:

```js run
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

wait(1000)
  .then(() => {
    console.log("water boiled");
    return wait(1000);
  })
  .then(() => {
    console.log("tea steeped");
    return wait(1000);
  })
  .then(() => console.log("tea poured"));
```

```output
water boiled
tea steeped
tea poured
```

Same behavior, but the steps now read top to bottom at a single indent level. Adding a fourth step means appending a link, not digging a deeper hole.

Callbacks in a chain can also return plain values, which flow to the next link the same way:

```js run
function readThermometer() {
  return new Promise((resolve) => setTimeout(() => resolve(21.5), 300));
}

readThermometer()
  .then((celsius) => celsius * 9 / 5 + 32)
  .then((fahrenheit) => console.log("in fahrenheit:", fahrenheit));
```

```output
in fahrenheit: 70.7
```

::: warn
Inside a `.then` callback, forgetting to `return` the inner promise is a classic bug. The chain sees your callback return `undefined`, considers that link settled instantly, and the next `.then` runs without waiting. The symptom: steps that should be sequential all fire at once.
:::

## When things go wrong

The second path out of pending is rejection. The executor function receives a second argument, `reject`, and by convention you pass it an `Error` — an object of the same species as the `ReferenceError`s you've been reading since the first module, carrying a `.message`. On the consuming side, `.catch` registers the failure handler:

```js run
function checkStock(item) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (item === "oat milk") {
        reject(new Error("oat milk is out of stock"));
      } else {
        resolve(12);
      }
    }, 500);
  });
}

checkStock("oat milk")
  .then((crates) => console.log("crates left:", crates))
  .catch((problem) => console.log("cannot order:", problem.message));
```

```output
cannot order: oat milk is out of stock
```

A rejection skips every remaining `.then` in the chain and lands on the nearest `.catch`. That's the answer to the smeared error handling of the pyramid: one `.catch` at the end of a chain covers a failure in any link above it.

## Everything at once

Not all work is sequential. When several independent slow things can run together, `Promise.all` takes an array of promises and returns one promise that fulfills — with an array of all the values — once every one of them has fulfilled:

```js run
function deliver(dish, ms) {
  return new Promise((resolve) => setTimeout(() => resolve(dish), ms));
}

Promise.all([
  deliver("soup", 1000),
  deliver("salad", 400),
  deliver("bread", 700)
]).then((dishes) => console.log(dishes.join(", ")));
```

```output
soup, salad, bread
```

The whole meal arrives after one second — the slowest dish — not the 2.1 seconds the three would take in sequence. And the results come back in the order you listed the promises, not the order they finished: the salad was ready first but still sits second.

`Promise.all` is also strict about failure. If any promise in the array rejects, the combined promise rejects immediately with that reason — one dropped dish and the whole order is off. A single `.catch` chained after `Promise.all` therefore guards every operation inside it, which is usually exactly what you want: when the results only make sense together, a partial success is just a slower failure.

```quiz
{
  "question": "What does calling `.then` on a promise return?",
  "options": [
    "`undefined` — `.then` just registers a callback",
    "The same promise you called it on",
    "A new promise, which is what makes chaining possible",
    "The fulfillment value, once it's available"
  ],
  "answer": 2,
  "explain": "Each `.then` returns a fresh promise representing the outcome of its callback. That's why you can hang another `.then` off it — and why returning a promise from the callback makes the chain wait."
}
```

```quiz
{
  "question": "In `fetchOrder().then(pack).then(ship).catch(report)`, the promise from `fetchOrder()` rejects. What runs?",
  "options": [
    "`pack`, then `ship`, then `report`",
    "Only `report`",
    "`pack`, then `report`",
    "Nothing — a rejection with no immediate handler is lost"
  ],
  "answer": 1,
  "explain": "A rejection skips over every `.then` below it and lands on the nearest `.catch`. `pack` and `ship` never run; `report` receives the error. One `.catch` at the end guards the entire chain."
}
```

Chains beat pyramids, but the plumbing is still visible — your logic lives wrapped inside `.then` after `.then`. JavaScript eventually grew syntax that keeps the promises and hides the plumbing. Next: async and await.
