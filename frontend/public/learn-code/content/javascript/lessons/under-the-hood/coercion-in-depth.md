---
title: Coercion in Depth
---

Somewhere in every JavaScript programmer's past there's an afternoon lost to a number that was secretly a string. The value came from an input field or a JSON file, it printed like a number, it compared like a number — and then arithmetic produced `"101"` where `11` was expected. The engine wasn't being random. It was following exact rules for *coercion* — converting a value from one type to another automatically — and this lesson makes those rules yours.

You've been living with coercion since Comparisons and Truthiness, where you learned that `if` converts its condition to a boolean. Booleans are the tame case. The interesting conversions are to numbers and strings, and the operator that causes the most grief is the one you learned first.

## Plus is the odd one out

```js run
const quantity = "10";
console.log(quantity + 1);
console.log(quantity - 1);
console.log(quantity * 2);
```

```output
101
9
20
```

Three arithmetic operators, one string operand each — and only `+` misbehaves. The rule: **if either operand of `+` is a string, `+` concatenates**, converting the other side to a string to do it. Every other arithmetic operator — `-`, `*`, `/`, `%` — has no string meaning at all, so each converts both operands to numbers. `"10" - 1` becomes `10 - 1`; `"10" + 1` becomes `"10" + "1"`.

Here's the same trap wearing work clothes — prices that arrived as strings:

```js run
const prices = ["4.50", "2.25"];
const wrong = prices[0] + prices[1];
const right = Number(prices[0]) + Number(prices[1]);
console.log(wrong);
console.log(right);
```

```output
4.502.25
6.75
```

The fix is the habit worth building: convert *explicitly, at the boundary*. The moment string data enters your program — from an input, a file, a URL — run it through `Number()` once, and do arithmetic on real numbers ever after.

## What Number() actually does

Since `Number()` is both the fix and the machinery behind `-` and `*`, its edge cases are worth knowing cold:

```js run
console.log(Number("42"));
console.log(Number("  42  "));
console.log(Number(""));
console.log(Number("42nd"));
console.log(Number(null));
console.log(Number(undefined));
console.log(Number(true));
```

```output
42
42
0
NaN
0
NaN
1
```

Surrounding whitespace is ignored. A string that isn't *entirely* a number gives `NaN` — `Number` is all-or-nothing, unlike `parseFloat("42nd")`, which reads digits from the front and returns `42`. The two that bite: the empty string converts to `0`, not `NaN` — an unfilled form field can masquerade as zero — and `null` converts to `0` while `undefined` converts to `NaN`. There's no deeper logic to that last pair; memorize it and move on.

Conversion the other way is tamer. `String(value)` — or dropping the value into a template literal — produces the printed form you'd expect for any primitive. It's the explicit spelling of what `+` does implicitly the moment a string shows up on either side.

## What == actually does

Comparisons and Truthiness told you to write `===` and gave `==` a wide berth. You're now equipped for the real story. Loose equality is *not* "compares truthiness" — it never converts anything to a boolean. It follows a short algorithm:

1. Same type on both sides? Behave exactly like `===`.
2. `null` and `undefined`? Equal to each other, equal to nothing else.
3. String versus number? Convert the string with `Number()`, compare again.
4. A boolean anywhere? Convert it to a number first, then reapply the rules.

Watch the algorithm produce results no notion of "truthiness" could explain:

```js run
console.log("" == 0);
console.log("0" == 0);
console.log("" == "0");
console.log(null == undefined);
console.log(null == 0);
```

```output
true
true
false
true
false
```

`"" == 0` is rule 3: `Number("")` is `0`. `"0" == 0` likewise. But `"" == "0"` is rule 1 — two strings, compared as strings, plainly different. So `==` isn't even transitive: `""` and `"0"` each equal `0`, yet not each other. And `null == 0` is false despite `Number(null)` being `0`, because `null` stops at rule 2: it equals `undefined` and nothing else.

That rule 2 behavior is the one place `==` earns its keep. The test `value == null` is true exactly when `value` is `null` or `undefined` — a deliberate, idiomatic way to catch "no value here" in one comparison. Many teams allow that single idiom and require `===` everywhere else, which remains the right default.

::: deep
What about objects? When an object meets an arithmetic operator or `==`, the engine first converts it to a primitive, usually by calling its `toString` method. An array's `toString` joins its elements with commas — `[1, 2]` becomes `"1,2"` — which is how `[1, 2] + [3]` evaluates to the string `"1,23"`. Party-trick territory, but it's the same two rules you now know: convert to primitive, then let `+` see the string.
:::

```quiz
{
  "question": "What does `\"5\" + 2` evaluate to, and why?",
  "options": [
    "`\"52\"` — when either operand of `+` is a string, `+` concatenates",
    "`7` — strings containing digits are converted to numbers automatically",
    "`NaN` — adding a string to a number is not a valid operation",
    "`7`, but only in strict mode"
  ],
  "answer": 0,
  "explain": "`+` checks for a string operand before anything else, and concatenation wins: `2` is converted to `\"2\"` and glued on. Only the other arithmetic operators (`-`, `*`, `/`) convert strings to numbers — `\"5\" - 2` really is `3`."
}
```

```quiz
{
  "question": "Why is `\"\" == 0` true?",
  "options": [
    "Because both values are falsy, and `==` compares truthiness",
    "Because a string compared to a number is converted with `Number()`, and `Number(\"\")` is `0`",
    "It isn't — comparing different types with `==` is always false",
    "Because the empty string and zero are the same value stored differently"
  ],
  "answer": 1,
  "explain": "`==` never converts to booleans — truthiness belongs to `if`, not to equality. A string compared to a number is converted with `Number()`, and `Number(\"\")` is `0`. The truthiness theory can't survive `\"0\" == 0`: a truthy value loosely equal to a falsy one."
}
```

Coercion, `this`, prototypes — that's the language's hidden machinery accounted for. What remains is the machinery *around* the language: the programs professionals use to run, package, and check JavaScript before it ever reaches a browser. Next: The Toolchain.
