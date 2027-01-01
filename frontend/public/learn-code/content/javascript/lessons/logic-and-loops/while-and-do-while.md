---
title: while and do…while
---

Printing a countdown from 5 takes five `console.log` lines. Fine. From 500? You could paste the line five hundred times, but you'd be doing the machine's job for it — computers exist precisely because repeating a step a million times is what they're good at and we're terrible at. A loop is how you hand the repetition over.

## while: repeat while true

```js run
let secondsLeft = 5;
while (secondsLeft > 0) {
  console.log(secondsLeft);
  secondsLeft = secondsLeft - 1;
}
console.log("Liftoff");
```

```output
5
4
3
2
1
Liftoff
```

The shape looks like `if` — a condition in parentheses, a block in braces — with one change in behavior: after the block finishes, JavaScript jumps back up and checks the condition again. As long as the check comes back truthy, the block runs again. Each run of the block is called an **iteration**.

Walk through it: `secondsLeft` is 5, that's greater than 0, so print it and subtract one. Now 4 — still greater than 0, print, subtract. Eventually `secondsLeft` is 0, the check `0 > 0` fails, and the program falls through to the line after the loop.

Every working `while` loop has three ingredients: a variable set up *before* the loop, a condition that *tests* it, and something *inside* the loop that changes it. Remove the third and you get the most famous bug in programming.

## The loop that never ends

```js
let secondsLeft = 5;
while (secondsLeft > 0) {
  console.log(secondsLeft);
}
```

No output block here, because there's no end to show. `secondsLeft` is never changed, so `5 > 0` is true on every check, forever. This is an **infinite loop**.

::: warn
In a browser, an infinite loop freezes the page — the tab stops responding until the browser offers to kill it. This course's runner cuts runaway code off after a moment, but your own pages get no such mercy. Before running any `while` loop, ask one question: what, specifically, will eventually make this condition false? If you can't answer, don't run it.
:::

## When you don't know the count

For a countdown you already know how many iterations you need. The `while` loop's real home is problems where you *don't* — where the loop has to discover the answer. Say you put 1,000 into an account earning 7% a year: how many years until it doubles?

```js run
let balance = 1000;
let years = 0;
while (balance < 2000) {
  balance = balance * 1.07;
  years = years + 1;
}
console.log(years);
```

```output
11
```

You didn't tell the loop to run eleven times — nobody knew it was eleven until the loop found out. Each iteration applies a year of growth and counts it; the condition watches for the doubling. When the loop exits, `balance` has actually drifted a little past 2,000 (growth doesn't land on round numbers), but `years` holds the answer we wanted. That counter pattern — start a variable at 0, add to it inside the loop, read it afterwards — will follow you through the rest of this course.

## do…while: check afterwards

A `while` loop checks its condition *before* the first iteration, which means it can run zero times. Occasionally you need the opposite guarantee: the body must run at least once, and the condition only decides whether it runs *again*. That's `do…while` — body first, condition at the end:

```js run
let queueLength = 0;
do {
  console.log("Serving customer");
} while (queueLength > 0);
```

```output
Serving customer
```

The condition is false from the very start — the queue is empty — yet the line prints once, because in a `do…while` the check happens after the body. Written as a plain `while`, this loop would print nothing. It's a niche tool: reach for it when "at least once" is genuinely part of the problem, like showing a prompt that must appear before there's any input to test.

```quiz
{
  "question": "A `do…while` loop's condition is false the very first time it's evaluated. How many times does the body run?",
  "options": [
    "Zero — the condition gates the body",
    "Once — the body runs before the condition is ever checked",
    "It loops forever",
    "It throws an error"
  ],
  "answer": 1,
  "explain": "That's the entire difference between the two loops. `while` checks first, so it can run zero times; `do…while` runs the body first and checks afterwards, so one iteration is guaranteed."
}
```

```quiz
{
  "question": "A `while` loop runs forever. Which ingredient is most likely missing?",
  "options": [
    "A `console.log` inside the body",
    "Code inside the body that changes the variable the condition tests",
    "An `else` branch after the loop",
    "A semicolon after the condition"
  ],
  "answer": 1,
  "explain": "The condition can only become false if something it depends on changes. A loop body that never touches the tested variable checks the same true answer forever. The other options affect output or syntax, not whether the loop terminates."
}
```

Counting loops — start at some number, run until a limit, step by one — turn out to be so common that JavaScript gives them their own dedicated syntax. That's for Loops, up next.
