---
title: Higher-Order Functions
---

Sooner or later you write two loops that are identical except for one line. One sums the numbers from 1 to 100; the other sums their squares. Everything — the counter, the condition, the accumulating total — is the same, except the single expression in the middle. Parameters already let you swap in different *values*. What you want here is to swap in different *behavior*.

JavaScript allows exactly that, because in JavaScript a function is a value like any other. It can sit in a variable, travel into another function as an argument, and come back out as a return value. A function that takes or returns other functions is called a *higher-order function*, and the name is the fanciest thing about it.

## Functions are values

Start with the plainest evidence. A function's name, written without parentheses, refers to the function itself — the way `price` refers to a number without doing anything to it:

```js run
function cheer(name) {
  return `Go, ${name}`;
}

const encourage = cheer;

console.log(encourage("Rosa"));
console.log(cheer === encourage);
```

```output
Go, Rosa
true
```

`const encourage = cheer` doesn't call `cheer` — no parentheses, no call. It stores the function in a second variable, and both names now point at the same one, which the `===` check confirms. Parentheses are the trigger; the bare name is just the thing.

## Passing a function in

If a function is a value, it can be an argument. Here's `twice`, which applies whatever function you hand it, twice over:

```js run
function twice(transform, value) {
  return transform(transform(value));
}

const addTen = (n) => n + 10;
const halve = (n) => n / 2;

console.log(twice(addTen, 5));
console.log(twice(halve, 80));
```

```output
25
20
```

Inside `twice`, the parameter `transform` holds whichever function the caller supplied, and `transform(value)` calls it like any other function. `twice` doesn't know or care what the behavior is — adding ten, halving, anything. The caller decides. That inversion, where the *caller* supplies a piece of the logic, is the whole trick.

## Parameterizing a loop

Now the duplicate-loop problem dissolves. Write the loop once, and take the varying line as a parameter:

```js run
function sumOfTransformed(from, to, transform) {
  let total = 0;
  for (let n = from; n <= to; n++) {
    total += transform(n);
  }
  return total;
}

console.log(sumOfTransformed(1, 5, (n) => n));
console.log(sumOfTransformed(1, 5, (n) => n * n));
console.log(sumOfTransformed(1, 100, (n) => n));
```

```output
15
55
5050
```

Notice the arrows written directly inside the calls. This is where arrow functions earn their keep: when a function exists only to be passed somewhere once, you don't bother naming it — you write it inline, right at the point of use. `(n) => n` means "keep each number as it is"; `(n) => n * n` means "square it first". One loop, any behavior.

There's a quieter benefit too. The looping machinery — the counter, the bounds check, the accumulator — now lives in exactly one place. If it had a bug, you'd fix it once. And each call site reads closer to what you actually mean: "sum the squares from 1 to 5" instead of four lines of loop plumbing. Higher-order functions let you name a *pattern* of work, then reuse the pattern with the details swapped in. File this shape away, because the next module hands you built-in functions that work exactly like `sumOfTransformed` — you supply a small function, they supply the loop.

## Getting a function back

The other direction: a function can build and return a new function. You met this machinery in the previous lesson — the returned function closes over the maker's variables:

```js run
function makeTaxer(rate) {
  return (price) => price * (1 + rate);
}

const withVat = makeTaxer(0.2);
const withSalesTax = makeTaxer(0.07);

console.log(withVat(100));
console.log(withSalesTax(100));
console.log(withVat(250));
```

```output
120
107
300
```

`makeTaxer` is a function factory. Each call bakes a specific `rate` into a fresh closure and hands back a ready-to-use function. Configure once, call forever — `withVat` never needs to be told the rate again.

Compare that with the alternative: a single `applyTax(price, rate)` function where every call site has to know and repeat the right rate. The factory version moves that decision to one line. If the VAT rate changes, you edit one number; nothing else in the program ever mentioned it.

## The parenthesis trap

One mistake accounts for most beginner grief with higher-order functions, so let's stage it deliberately. Here's a `repeat` that runs an action several times:

```js run
function repeat(times, action) {
  for (let i = 0; i < times; i++) {
    action();
  }
}

const ringBell = () => console.log("ding");

repeat(3, ringBell);
```

```output
ding
ding
ding
```

The call passes `ringBell` — the bare name, the function itself. Write `repeat(3, ringBell())` instead and everything changes: the parentheses call `ringBell` immediately, once, and pass along its return value, which is `undefined`. You'd see a single premature `ding`, then `TypeError: action is not a function` when `repeat` tries to call `undefined`.

::: warn
When handing a function to another function, no parentheses. `ringBell` passes the function; `ringBell()` calls it on the spot and passes the result. If you ever see a `TypeError` saying something is not a function, check whether you called it a step too early.
:::

```quiz
{
  "question": "What's the difference between `repeat(3, ringBell)` and `repeat(3, ringBell())`?",
  "options": [
    "None — JavaScript treats both the same",
    "The first passes the function itself; the second calls `ringBell` immediately and passes its return value",
    "The second is a syntax error, since arguments can't have parentheses",
    "The first only works if `ringBell` was declared with the `function` keyword"
  ],
  "answer": 1,
  "explain": "Parentheses trigger a call. Without them you pass the function as a value; with them you pass whatever the function returns — here `undefined`, which `repeat` then fails to call."
}
```

```quiz
{
  "question": "What kind of value is `makeTaxer(0.2)`?",
  "options": [
    "A number — `0.2` with tax applied",
    "A function that remembers `rate` is `0.2` and applies it to any price you give it",
    "`undefined`, because `makeTaxer` has no `return` for a price",
    "A string describing the tax rate"
  ],
  "answer": 1,
  "explain": "`makeTaxer` returns an arrow function that closes over `rate`. Calling `makeTaxer(0.2)` doesn't compute a price — it manufactures the function that will."
}
```

You've now seen functions call other functions handed in from outside. There's one more configuration to try: a function that calls itself. It sounds like a paradox and turns out to be a tool. Next: Recursion.
