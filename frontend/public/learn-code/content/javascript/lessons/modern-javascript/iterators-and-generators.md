---
title: Iterators and Generators
---

One loop has now worked on arrays, strings, Maps, and Sets: `for...of`. Spread pulls the same trick — `[...anything]` — and so does destructuring. Four different data shapes, one syntax. That's not four special cases wired into the language; it's one contract, called the *iteration protocol*, that all four honor. This lesson shows you the contract, and then a kind of function that makes implementing it almost embarrassingly easy — including for sequences that never end.

## The protocol under for...of

Anything loopable carries a method under the special key `Symbol.iterator`. A *symbol* is a kind of value used as a property key precisely because it can never collide with an ordinary name — you'll rarely type this one outside a lesson about it. Calling that method returns an *iterator*: an object with a `next()` method that deals out one result at a time. You can drive the whole machine by hand:

```js run
const flavors = ["vanilla", "pistachio", "stracciatella"];
const scoop = flavors[Symbol.iterator]();

console.log(scoop.next().value);
console.log(scoop.next().value);
console.log(scoop.next().value);
console.log(scoop.next().done);
```

```output
vanilla
pistachio
stracciatella
true
```

Each call to `next()` returns an object with two properties: `value`, the next item, and `done`, a boolean that flips to `true` when the sequence is exhausted. That's the entire contract. `for...of` is nothing but sugar over it — call `Symbol.iterator`, then call `next()` until `done`, handing you each `value` on the way. Spread is the same loop collecting into an array. Any object honoring the contract plugs into all of that machinery for free.

## Generators write iterators for you

Implementing `next()` by hand means bookkeeping — you'd track position in properties and juggle state between calls. A *generator function* lets you skip all of it. Mark a function with `function*` and use `yield` to hand out values:

```js run
function* countdown() {
  yield 3;
  yield 2;
  yield 1;
  yield "liftoff";
}

for (const step of countdown()) {
  console.log(step);
}
```

```output
3
2
1
liftoff
```

Calling `countdown()` does not run the body. It returns a *generator object* — a ready-made iterator whose `next()` runs the body up to the next `yield`, delivers that value, and pauses. The generator object honors the protocol, so `for...of` consumes it directly, and `[...countdown()]` would collect the same four values into an array.

## A function that pauses

Read that last paragraph again, because it smuggled in something remarkable: a generator's body doesn't run when called, and stops mid-flight at every `yield`. You can watch this happen by putting logging inside one:

```js run
function* boardingCalls() {
  console.log("now boarding group A");
  yield "A";
  console.log("now boarding group B");
  yield "B";
}

const calls = boardingCalls();
console.log("gate is quiet");
console.log(calls.next().value);
console.log(calls.next().value);
```

```output
gate is quiet
now boarding group A
A
now boarding group B
B
```

"gate is quiet" prints *first*, even though `boardingCalls()` was called before it — proof the body hadn't started. Each `next()` then wakes the function, runs it to the following `yield`, and suspends it again, with every local variable held in place. No other function you've written can stop halfway and resume later. This is called *lazy* evaluation: work happens only when someone actually asks for the next value.

## Sequences without end

Laziness makes a loop that never exits not just legal but useful:

```js run
function* ticketNumbers() {
  let n = 1;
  while (true) {
    yield `T-${n}`;
    n += 1;
  }
}

const tickets = ticketNumbers();
console.log(tickets.next().value);
console.log(tickets.next().value);
console.log(tickets.next().value);
```

```output
T-1
T-2
T-3
```

`while (true)` would hang any ordinary function. Here it describes an infinite supply — every ticket number there will ever be — of which the program materializes exactly three. The generator sits paused inside its loop, holding `n`, ready to mint number four on request or never. Compare this with your closure-based `makeCounter`: same job, but the generator version reads as a straight-line description of the sequence.

::: warn
Laziness cuts one way. Hand an infinite generator to something that drains its whole source — spread, or a `for...of` with no `break` — and the program loops forever. Infinite sequences must be consumed one `next()` at a time, or in a loop that knows when to stop.
:::

```quiz
{
  "question": "What does *calling* a generator function, as in `const g = countdown();`, actually do?",
  "options": [
    "Runs the whole body and returns an array of the yielded values",
    "Runs the body up to the first `yield` and returns that value",
    "Returns a generator object without running any of the body",
    "Throws an error unless you use `new`"
  ],
  "answer": 2,
  "explain": "The call itself executes nothing — it builds the paused generator object. The body only starts on the first `next()` call (or when a `for...of` loop begins), running to the first `yield` and stopping there."
}
```

```quiz
{
  "question": "An iterator's `next()` method returns which of these?",
  "options": [
    "The next value directly, or `null` when finished",
    "An object with a `value` and a `done` boolean",
    "An array of all remaining values",
    "`true` while values remain, `false` afterwards"
  ],
  "answer": 1,
  "explain": "The protocol fixes the shape: `{ value, done }`. That envelope is what lets `undefined` be a legitimate value in a sequence — the end is signaled by `done: true`, not by any particular value."
}
```

You can now build sequences that produce values on demand. What's still missing is a plan for the moments when code *can't* produce a value — bad input, missing data, a promise that rejects. Next: Error Handling.
