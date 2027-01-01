---
title: Numbers
---

Split a dinner bill five ways, take twenty percent off a price, work out how many full boxes a shipment fills and what's left over — most programs, sooner or later, are doing arithmetic on somebody's behalf. This lesson covers how JavaScript does it, including the one famous spot where the answer isn't what you'd expect.

## One kind of number

Many languages keep whole numbers and decimals as separate types with different behavior. JavaScript doesn't bother: there is a single `number` type, and division just produces the mathematically sensible answer.

```javascript run
console.log(7 / 2);
console.log(typeof 3.5);
console.log(typeof 3);
```

```output
3.5
number
number
```

Under the hood every number is stored in the same 64-bit format, whether it looks like `3`, `3.5`, or `-0.0001`. One type, one set of rules — a genuine simplification, with one cost you'll meet shortly.

## The operators

`+`, `-`, `*`, and `/` do what their symbols suggest. The fifth everyday operator is `%`, the remainder: `a % b` is what's left after taking as many whole `b`s out of `a` as fit.

```javascript run
const bill = 84;
const people = 5;
console.log(bill / people);
console.log(bill % people);
```

```output
16.8
4
```

Divide the bill evenly and each person owes 16.80. But if you're settling in whole units — everyone puts in 16 — then `84 % 5` tells you 4 remains unaccounted for. Remainder turns up everywhere: converting 130 minutes into 2 hours and `130 % 60` minutes, checking whether a number is even with `% 2`, cycling through a repeating sequence.

There's also `**` for exponents, and the usual school precedence — multiplication and division before addition and subtraction, parentheses to override:

```javascript run
console.log(2 + 3 * 4);
console.log((2 + 3) * 4);
console.log(2 ** 10);
```

```output
14
20
1024
```

When an expression has more than one operator, add parentheses even where they're not strictly needed. They cost nothing and remove all doubt about what you meant.

## The one everyone finds

Sooner or later, every JavaScript programmer types some version of this and stares at the result:

```javascript run
console.log(0.1 + 0.2);
console.log((0.1 + 0.2).toFixed(2));
```

```output
0.30000000000000004
0.30
```

This isn't a bug, and it isn't unique to JavaScript — it's the cost of that single 64-bit format, which stores numbers in binary. Some decimals can't be written exactly in binary, just as 1/3 can't be written exactly in decimal: you write 0.333…, cut it off somewhere, and accept a sliver of error. `0.1` and `0.2` are both such numbers, their stored slivers of error survive the addition, and the result lands a hair off 0.3.

For display, the fix is `toFixed`, shown on the second line: it rounds to a fixed number of decimal places and hands back a string ready for printing. For money, the professional habit is blunter — count in cents, so every quantity is a whole number and the slivers never appear.

## Math, the built-in toolbox

JavaScript ships a collection of number utilities under the name `Math`:

```javascript run
console.log(Math.round(4.6));
console.log(Math.floor(4.6));
console.log(Math.max(12, 31, 7));
```

```output
5
4
31
```

`Math.round` goes to the nearest whole number, `Math.floor` always drops down, and `Math.max` picks the largest of whatever you hand it. There are dozens more — `Math.sqrt`, `Math.abs`, `Math.random` for a random number between 0 and 1 — and nobody memorizes the full list; you search for what you need when you need it.

## When arithmetic goes wrong

Sometimes what you have isn't a number yet. Text arriving from a form or a file is a string even when it looks numeric, and the `Number` function converts it — when it can:

```javascript run
console.log(Number("34"));
console.log(Number("thirty-four"));
```

```output
34
NaN
```

`NaN` stands for "not a number", and it's what numeric operations produce when they can't produce anything meaningful. It's contagious — `NaN + 1` is `NaN`, `NaN * 0` is `NaN` — so one failed conversion early in a calculation quietly poisons everything downstream. When a result prints `NaN`, work backward to find where a non-number first snuck into the arithmetic.

::: note
In one of the language's drier jokes, `typeof NaN` is `"number"`. Not-a-number is, officially, a number. It makes sense from the engine's point of view — `NaN` lives in the same 64-bit format as everything else — but it earns a double take from every newcomer.
:::

```quiz
{
  "question": "What does `console.log(0.1 + 0.2)` print?",
  "options": [
    "`0.3`",
    "`0.30000000000000004`",
    "`NaN`, because decimals can't be added exactly",
    "An error, unless you call `toFixed` first"
  ],
  "answer": 1,
  "explain": "Binary can't represent 0.1 or 0.2 exactly, so each carries a tiny rounding error and their sum lands just off 0.3. The addition succeeds — the answer is simply imprecise, which is why display code rounds with `toFixed`."
}
```

```quiz
{
  "question": "What is `13 % 5`?",
  "options": [
    "`2.6`",
    "`2`",
    "`3`",
    "`65`"
  ],
  "answer": 2,
  "explain": "Two whole 5s fit into 13, using up 10 and leaving 3 — so the remainder is 3. `2.6` is what plain division gives, and `2` is the whole-number count of 5s, not what's left over."
}
```

Numbers handled, the other type you've been using since the first lesson deserves the same treatment — quotes, joining, and the modern way to build text. Next: Strings.
