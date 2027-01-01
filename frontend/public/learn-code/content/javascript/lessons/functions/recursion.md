---
title: Recursion
---

A function body can call any function that's in scope. Its own name is in scope. So a function can call itself — which sounds like a snake eating its tail, but is actually a respectable technique with a name: *recursion*.

It exists because some problems are naturally defined in terms of smaller versions of themselves. "The factorial of 5" is just 5 times the factorial of 4. "The total size of this folder" is the size of its files plus the total size of each subfolder — and each of those is the same problem again, one level down. For problems shaped like that, a function that calls itself isn't a trick; it's a transcription of the definition.

## A function that calls itself

Start with the simplest possible case, counting down:

```js run
function countdown(from) {
  if (from === 0) {
    console.log("Liftoff");
    return;
  }
  console.log(from);
  countdown(from - 1);
}

countdown(5);
```

```output
5
4
3
2
1
Liftoff
```

Every recursive function has the same two parts, and both are load-bearing. The *base case* is the condition under which the function does its work without calling itself — here, `from === 0`, where it prints and returns. The *recursive case* handles everything else by doing one step and delegating the rest to a smaller call — print `from`, then hand `from - 1` to itself. Each call shrinks the problem, so the chain of calls marches inevitably toward the base case and stops.

## Building a value on the way back

`countdown` only prints. The more interesting pattern is a recursive function that *returns* something, where each call combines its own piece with the result of the smaller call:

```js run
function factorial(n) {
  if (n <= 1) {
    return 1;
  }
  return n * factorial(n - 1);
}

console.log(factorial(5));
console.log(factorial(10));
```

```output
120
3628800
```

Trace `factorial(5)` slowly, once. It wants to return `5 * factorial(4)` — but it can't finish that multiplication until `factorial(4)` answers. So it waits. `factorial(4)` waits on `factorial(3)`, which waits on `factorial(2)`, which waits on `factorial(1)`. That one hits the base case and returns `1` outright. Now the waiting calls resolve in reverse: 2, then 6, then 24, then 120. The problem shrinks on the way down; the answer assembles on the way back up.

## Forgetting the base case

All those waiting calls have to be remembered somewhere. JavaScript keeps them on the *call stack* — a running list of every call that has started but not yet finished. The stack has a size limit, and a recursive function with no working base case will hit it:

```js
function countForever(n) {
  return countForever(n + 1);
}

countForever(1);
```

```output
RangeError: Maximum call stack size exceeded
```

`n` grows instead of shrinking, no base case ever fires, and after some tens of thousands of stacked calls JavaScript gives up. This error — the famous *stack overflow* — is nearly always a message about your base case: it's missing, it's unreachable, or your recursive case isn't actually shrinking the problem. When you write a recursive function, write the base case first and ask, out loud if necessary, "does every call get closer to this?"

## Peeling a number apart

Here's recursion doing something a little more useful — summing the digits of a number. Remember that `n % 10` gives the last digit, and `Math.floor(n / 10)` chops that digit off:

```js run
function digitSum(n) {
  if (n < 10) {
    return n;
  }
  return (n % 10) + digitSum(Math.floor(n / 10));
}

console.log(digitSum(9));
console.log(digitSum(1984));
console.log(digitSum(999999));
```

```output
9
22
54
```

The definition reads exactly like the idea: the digit sum of a one-digit number is itself; otherwise it's the last digit plus the digit sum of what's left. Base case, shrinking recursive case — the same skeleton every time.

## Recursion or a loop?

Anything a loop can do, recursion can do, and vice versa — `countdown` is transparently a `while` loop in disguise, and you could rewrite `factorial` with `for` in a minute. For plain linear repetition, do exactly that: the loop is easier to read and doesn't spend the call stack.

Recursion earns its place when the problem itself is nested — folders inside folders, replies to replies in a comment thread, boxes within boxes. Structures like that have an unknown depth that a single loop handles awkwardly, and a recursive function handles by shrugging and calling itself one level down. You don't have the tools to build nested structures yet. That changes in the next module.

::: note
Some languages lean on recursion for almost everything. JavaScript doesn't — its stack limit is modest and loops are idiomatic — but recursive shapes appear constantly in real code that walks trees: the browser's document structure, file systems, JSON. You'll meet all three later in this course.
:::

```quiz
{
  "question": "What is the base case in a recursive function?",
  "options": [
    "The first call, made from outside the function",
    "The condition under which the function returns without calling itself",
    "The lowest value the function is allowed to receive",
    "The `return` statement in the recursive case"
  ],
  "answer": 1,
  "explain": "The base case is the branch that stops the chain: it produces an answer directly, with no further self-call. Without a reachable one, the recursion never ends."
}
```

```quiz
{
  "question": "`function ping(n) { return ping(n - 1); }` is called as `ping(10)`. What happens?",
  "options": [
    "It returns `0` once `n` counts down that far",
    "It returns `undefined` after 10 calls",
    "It throws `RangeError: Maximum call stack size exceeded`, because no base case ever stops it",
    "JavaScript refuses to run a function that calls itself"
  ],
  "answer": 2,
  "explain": "The calls do shrink `n`, but nothing ever checks it — there's no base case, so the self-calls pile up on the call stack until it overflows. Shrinking alone isn't enough; something has to stop."
}
```

Recursion is the last of the function shapes — declared, arrowed, closed-over, passed around, and now self-calling. What your programs need next is somewhere to put more than one value at a time. Next: Arrays.
