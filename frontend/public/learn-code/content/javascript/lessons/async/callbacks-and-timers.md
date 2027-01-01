---
title: Callbacks and Timers
---

You have been handing functions to other code for a while now — into `map` and `filter`, into `addEventListener`. Each time, you weren't calling the function yourself; you were passing it along with an unspoken instruction: *run this when the moment comes*. A function used that way is called a *callback*, and now that you know about the task queue, you know exactly what "when the moment comes" means — a task gets queued, and the event loop delivers it.

Events are callbacks triggered by the user. This lesson is about the other classic trigger: time.

## setTimeout

`setTimeout` takes a callback and a delay in milliseconds, and asks the browser to queue the callback once the delay has passed:

```js run
function announceReady() {
  console.log("kettle is ready");
}

setTimeout(announceReady, 2000);
console.log("waiting for the kettle");
```

```output
waiting for the kettle
kettle is ready
```

The log lines come out in the opposite order from the source code, and after the last lesson that shouldn't surprise you: `setTimeout` returns immediately, the program runs to completion, and two seconds later the event loop runs `announceReady`.

Look closely at what got passed: `announceReady`, the function itself — no parentheses. You hand over the recipe, not the meal.

::: warn
Writing `setTimeout(announceReady(), 2000)` is the single most common timer bug. The parentheses call the function *right now*, and what gets scheduled is its return value — `undefined`. The symptom: your callback fires instantly and nothing happens two seconds later.
:::

## Callbacks carry their surroundings

A callback doesn't run until later, but it remembers the variables from where it was created — this is the closure machinery from the Functions module earning its keep:

```js run
function scheduleReminder(task, delaySeconds) {
  setTimeout(() => {
    console.log("reminder:", task);
  }, delaySeconds * 1000);
}

scheduleReminder("stand up and stretch", 1);
scheduleReminder("drink some water", 2);
```

```output
reminder: stand up and stretch
reminder: drink some water
```

Each call to `scheduleReminder` builds a fresh arrow function closed over its own `task`. By the time either arrow runs, `scheduleReminder` has long since returned, yet the right string is still there. Nearly every callback you write will lean on a closure like this, usually without you thinking about it.

## setInterval, and how to stop it

`setInterval` is `setTimeout`'s repeating sibling: it queues the callback every `n` milliseconds, forever — unless you stop it. Both functions return an id number, and passing that id to `clearInterval` (or `clearTimeout` for one-shot timers) cancels the timer:

```js run
let secondsLeft = 3;
const countdown = setInterval(() => {
  console.log(secondsLeft);
  secondsLeft -= 1;
  if (secondsLeft === 0) {
    clearInterval(countdown);
    console.log("go");
  }
}, 1000);
```

```output
3
2
1
go
```

The callback closes over both `secondsLeft` and `countdown`, counts down once per second, and shuts itself off at zero. Forget the `clearInterval` and the interval keeps firing for as long as the page lives — a common source of pages that get slower the longer they sit open.

## The pyramid problem

Timers get awkward the moment steps depend on each other. Suppose each stage of making tea takes a second and can't start until the previous one ends. Each next step has to be scheduled *inside* the previous callback:

```js run
setTimeout(() => {
  console.log("water boiled");
  setTimeout(() => {
    console.log("tea steeped");
    setTimeout(() => {
      console.log("tea poured");
    }, 1000);
  }, 1000);
}, 1000);
```

```output
water boiled
tea steeped
tea poured
```

Three steps, three levels of indentation. The code grows sideways instead of downward, and reading it means holding every open callback in your head at once. Now imagine five steps, each of which can also fail, with error handling wedged into every level. Programmers call this shape *callback hell*, and it's not a fringe problem — sequential dependent steps are the normal case in real programs, especially once the slow thing is a network request rather than a kettle.

```quiz
{
  "question": "What is wrong with `setTimeout(playAlarm(), 60000)`?",
  "options": [
    "Nothing — the alarm plays in sixty seconds",
    "The parentheses call `playAlarm` immediately, and its return value is what gets scheduled",
    "The delay is in seconds, so this waits over sixteen hours",
    "`setTimeout` only accepts arrow functions"
  ],
  "answer": 1,
  "explain": "`setTimeout` needs a function to call later. `playAlarm()` runs the function now and hands `setTimeout` whatever it returned — usually `undefined`. Pass the name alone: `setTimeout(playAlarm, 60000)`."
}
```

```quiz
{
  "question": "How do you stop a running `setInterval`?",
  "options": [
    "Pass the original callback function to `clearInterval`",
    "Pass the id that `setInterval` returned to `clearInterval`",
    "Return `false` from the callback",
    "You can't — intervals run until the page is closed"
  ],
  "answer": 1,
  "explain": "`setInterval` returns an id number, and `clearInterval(id)` is the off switch. That means you must keep the id in a variable — the callback itself is no use to `clearInterval`, and return values from callbacks are ignored."
}
```

JavaScript's escape from the pyramid was to turn the future itself into a value: an object that stands for a result that hasn't arrived yet, which you can pass around, chain, and attach handlers to. Next: Promises.
