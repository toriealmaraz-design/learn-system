---
title: The Event Loop
---

In the browser module you wrote lines like `button.addEventListener("click", handleClick)` and trusted the browser to call your function at the right moment. It did, every time. But something about that arrangement should bother you: JavaScript executes your program one statement at a time, top to bottom. If the engine is busy running your code, who is watching the button? And if a click lands while your code is mid-calculation, what happens to it?

The machinery that answers those questions is the *event loop*, and it is the idea this entire module rests on. It explains why pages freeze, why timers run late, and why the next four lessons exist at all.

## One thing at a time

JavaScript is *single-threaded*: there is exactly one line of execution, running one function at a time. The engine keeps track of where it is using the *call stack* — when a function is called, it goes on top of the stack; when it returns, it comes off. Only when the stack is empty is the engine free to do anything new.

You can prove the thread is singular by jamming it:

```js run
console.log("typing this sentence");
const start = Date.now();
while (Date.now() - start < 2000) {}
console.log("free again");
```

```output
typing this sentence
free again
```

Run that, and during the two seconds the loop spins, try to select text on this page or scroll. You can't. The busy loop is holding the only thread, and everything else the page wants to do — react to your mouse, repaint the screen — has to wait for it.

## Where clicks wait

The browser as a whole is not single-threaded. Timers tick, network data arrives, and clicks are detected by browser machinery running alongside your code. But when any of that machinery needs *your* code to run — the click happened, and `handleClick` is yours — it is not allowed to barge in. Instead it adds a *task* to a waiting line called the *task queue*: a note saying "call this function, with these details, when possible".

To watch the queue in action you need a way to hand the browser a function on purpose. `setTimeout` does exactly that: give it a function and a number of milliseconds, and the browser queues a task after at least that long. The next lesson covers it properly; here it's our probe.

```js run
console.log("first");
setTimeout(() => console.log("third"), 0);
console.log("second");
```

```output
first
second
third
```

A delay of `0` does not mean "run this now". It means "queue this immediately". The engine still finishes the current run — both remaining `console.log` lines — and only then, with an empty stack, does the queued function get its turn.

## The loop itself

Now the whole mechanism in one rule. The event loop repeats forever: **wait until the call stack is empty, take the oldest task from the queue, run it to completion, repeat.** Your program's top-to-bottom run is the first task; every event handler and timer callback afterward is another.

One consequence: a timer's delay is a minimum, not an appointment.

```js run
setTimeout(() => console.log("timer: 100 ms are up"), 100);
const begin = Date.now();
while (Date.now() - begin < 500) {}
console.log("loop: finally done");
```

```output
loop: finally done
timer: 100 ms are up
```

The timer expired at the 100-millisecond mark, and the browser dutifully queued the task then. But the stack wasn't empty until the loop released the thread at 500 milliseconds, so the callback ran late. The same fate meets a click during that loop: the handler task waits in the queue and runs after the jam clears. Late, but never lost.

## Run to completion

Notice what the rule buys you: nothing ever interrupts your code. While one of your functions runs, no event handler fires between two of its lines, and no other code changes your variables mid-thought. Whole categories of bugs that plague multi-threaded languages simply cannot happen.

The price is the deal you saw above: hold the thread and the entire page holds its breath. So JavaScript's culture has one commandment — never block — and an ecosystem of tools for doing slow things without holding the thread. Those tools are the rest of this module.

::: note
Rendering shares the thread too. The browser repaints the screen between tasks, never during one, which is why a long-running task freezes animation and scrolling — the painter is stuck in the same queue as everyone else.
:::

```quiz
{
  "question": "What does `console.log(\"a\"); setTimeout(() => console.log(\"b\"), 0); console.log(\"c\");` print, in order?",
  "options": [
    "`a`, `b`, `c` — a zero delay runs immediately",
    "`a`, `c`, `b` — the queued task waits for the stack to empty",
    "`b`, `a`, `c` — timers always run first",
    "`a`, `c` — a zero-delay callback is discarded"
  ],
  "answer": 1,
  "explain": "`setTimeout(fn, 0)` queues a task; it doesn't jump the line. The current run finishes — logging `a` and `c` — and only then does the event loop hand the thread to the queued callback, which logs `b`."
}
```

```quiz
{
  "question": "A user clicks a button while your code is grinding through a three-second loop. What happens to the click handler?",
  "options": [
    "It runs immediately, interrupting the loop between two statements",
    "It is queued as a task and runs after the loop finishes",
    "It is discarded, because the thread was busy when the click happened",
    "It runs in parallel on a second thread"
  ],
  "answer": 1,
  "explain": "Nothing interrupts running JavaScript, and there is no second thread for your code. The browser records the click as a task, and the event loop delivers it once the stack is empty — late, but not lost."
}
```

You've been handing the browser functions to call later ever since the events lesson. That pattern has a name and a small toolkit of its own. Next: Callbacks and Timers.
