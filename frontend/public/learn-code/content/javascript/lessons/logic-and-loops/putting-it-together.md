---
title: Putting It Together
---

Here is a problem famous enough to have its own folklore. Print the numbers 1 to 15 — but for multiples of 3 print `Fizz` instead, for multiples of 5 print `Buzz`, and for multiples of both print `FizzBuzz`. It started life as a children's counting game and became a standard interview question because a surprising number of applicants who can talk about code can't write it. You can. It needs exactly what you now own — a `for` loop, an `if` chain, and the remainder operator — and the real lesson is *how* to build it: in stages, never all at once.

## Start smaller than the problem

Ignore Buzz entirely. Loop over the numbers and handle just the Fizz rule. "Multiple of 3" translates to arithmetic you know: `n % 3` gives the remainder after dividing by 3, and a remainder of 0 means it divides cleanly.

```js run
for (let n = 1; n <= 15; n++) {
  if (n % 3 === 0) {
    console.log("Fizz");
  } else {
    console.log(n);
  }
}
```

```output
1
2
Fizz
4
5
Fizz
7
8
Fizz
10
11
Fizz
13
14
Fizz
```

A working program for a third of the problem beats a broken program for all of it, because now every change you make sits on top of something you've already watched succeed.

## Add the next rule — and meet a bug

The obvious next move is to bolt the remaining rules onto the chain:

```js run
for (let n = 1; n <= 15; n++) {
  if (n % 3 === 0) {
    console.log("Fizz");
  } else if (n % 5 === 0) {
    console.log("Buzz");
  } else if (n % 3 === 0 && n % 5 === 0) {
    console.log("FizzBuzz");
  } else {
    console.log(n);
  }
}
```

```output
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
Fizz
```

Run it and read the last line. Fifteen is a multiple of both 3 and 5 — it should print `FizzBuzz`, and it prints `Fizz`. Every individual line of this program is correct. The bug lives in the *order*.

You know why from Conditionals: a chain runs the first branch whose condition is true and skips the rest. Any number divisible by both 3 and 5 is, in particular, divisible by 3 — so the first condition catches it and the `FizzBuzz` branch can never be reached by any number, ever. Code that can't run is called unreachable, and an `if` chain with a specific case *after* a general one is the classic way to write it by accident.

## Most specific first

The fix costs nothing but reordering. When one condition is a special case of another, the special case goes first:

```js run
for (let n = 1; n <= 15; n++) {
  if (n % 3 === 0 && n % 5 === 0) {
    console.log("FizzBuzz");
  } else if (n % 3 === 0) {
    console.log("Fizz");
  } else if (n % 5 === 0) {
    console.log("Buzz");
  } else {
    console.log(n);
  }
}
```

```output
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

This ordering rule isn't a FizzBuzz curiosity. Pricing tiers, error messages, and permission checks all hit the same wall: the general case, placed first, silently swallows the specific one, and nothing crashes to warn you.

::: tip
When a loop full of conditionals misbehaves, print the loop variable and the answers to your tests on every iteration — `console.log(n, n % 3, n % 5)` — and run it on a small range. The bug is usually visible within ten lines of output. Deleting the debug prints afterwards takes seconds; staring at code guessing takes hours.
:::

## A second build: counting vowels

New problem, same muscles: how many vowels are in a sentence? Before touching the keyboard, say the plan in plain words — look at each character; if it's a vowel, add one to a counter. Both halves of that sentence are things you can already write. "Look at each character" is a `for` loop over string positions. "If it's a vowel" needs one new convenience: `includes`, a string method that answers whether one string contains another, which turns five comparisons against `"a"`, `"e"`, `"i"`, `"o"`, `"u"` into a single question.

```js run
let sentence = "a loop and a condition can carry you far";
let vowels = 0;
for (let i = 0; i < sentence.length; i++) {
  if ("aeiou".includes(sentence[i])) {
    vowels = vowels + 1;
  }
}
console.log(vowels);
```

```output
14
```

The shape is the counter pattern again: a variable born at 0 before the loop, fed inside it, read after it. FizzBuzz decided *what to print* each iteration; this one *accumulates* an answer across all of them. Between those two shapes — decide-per-item and accumulate-across-items — you can cover a startling share of everyday programming.

```quiz
{
  "question": "In the working FizzBuzz, why must `n % 3 === 0 && n % 5 === 0` be the first condition in the chain?",
  "options": [
    "Because `&&` conditions are slower and must run before the others",
    "Because the chain takes the first true branch — any multiple of both is also a multiple of 3, so a later `FizzBuzz` branch could never be reached",
    "Because JavaScript requires compound conditions before simple ones",
    "Because 15 is larger than 3 and 5"
  ],
  "answer": 1,
  "explain": "An `if`/`else if` chain stops at the first true condition. A number like 15 satisfies `n % 3 === 0`, so if that branch comes first it wins, and the more specific check becomes unreachable code. Most specific first is the rule."
}
```

```quiz
{
  "question": "What does `28 % 7` evaluate to, and what does that tell you?",
  "options": [
    "`4` — the number of times 7 fits into 28",
    "`0` — the remainder is zero, so 28 is divisible by 7",
    "`7` — the divisor comes back when division is clean",
    "`2.5` — the decimal part of the division"
  ],
  "answer": 1,
  "explain": "`%` gives the remainder, not the quotient: 7 fits into 28 exactly four times with nothing left over, so `28 % 7` is `0`. A remainder of zero is the standard test for \"divides cleanly\", which is exactly how FizzBuzz detects multiples."
}
```

Both of these programs share one annoyance: the vowel counter only counts the sentence hard-wired into it. To count a different one, you'd copy the whole loop and edit it. What you want is to give that logic a name, hand it any sentence, and get the answer back — which is precisely what functions are for, and Declaring Functions is where the next module begins.
