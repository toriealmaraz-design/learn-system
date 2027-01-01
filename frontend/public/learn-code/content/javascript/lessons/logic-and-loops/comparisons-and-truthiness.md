---
title: Comparisons and Truthiness
---

Every program you've written so far does exactly the same thing every time you run it. Real programs don't. A checkout page charges for shipping or doesn't, depending on the order total. A login form lets you in or doesn't, depending on the password. Underneath every one of those decisions sits a question with exactly two possible answers — and JavaScript has a kind of value built to hold them.

## Comparisons produce values

You already know that an expression like `price * 2` evaluates to a number. A comparison is also an expression, and it also evaluates to something:

```js run
let price = 68;
console.log(price > 50);
console.log(price < 50);
console.log(price >= 68);
console.log(price === 68);
console.log(price !== 68);
```

```output
true
false
true
true
false
```

The operators `>`, `<`, `>=`, and `<=` compare sizes. `===` asks whether two values are the same, and `!==` asks whether they're different. Each comparison evaluates to `true` or `false` — written without quotes, because these aren't strings. They're **booleans**, a kind of value that exists purely to hold a yes-or-no answer, named after George Boole, the logician who worked out the algebra of yes and no. There are only two of them, and you can store them in variables like any other value: `let isOnSale = price < 80;`.

## Two kinds of equals

That triple `===` is not a typo. JavaScript also has a double version, `==`, and the difference matters:

```js run
console.log("5" == 5);
console.log("5" === 5);
console.log(0 == "");
console.log(0 === "");
```

```output
true
false
true
false
```

`==` is called loose equality: before comparing, it converts the two values until their types match, following rules that are long, historical, and occasionally bizarre. The string `"5"` becomes the number `5`, so they match. The empty string converts to `0`, so that matches too — which almost nobody wants.

`===` is strict equality: if the types differ, the answer is `false`, no conversion, no negotiation. Use `===` and `!==` everywhere. Working programmers treat `==` as a bug that hasn't happened yet, and you will rarely see it in serious code.

## Truthiness

Comparisons aren't the only way to get a yes-or-no answer. This is the genuinely JavaScript-shaped part: wherever the language needs a yes or no, it will accept *any* value and convert it to a boolean on the spot. You can see the conversion directly with the `Boolean` function:

```js run
console.log(Boolean("hello"));
console.log(Boolean(""));
console.log(Boolean(42));
console.log(Boolean(0));
console.log(Boolean(undefined));
console.log(Boolean(null));
```

```output
true
false
true
false
false
false
```

Exactly six values convert to `false`. They're called the **falsy** values: `false` itself, `0`, the empty string `""`, `null`, `undefined`, and `NaN` — the not-a-number value you met when arithmetic goes sideways. Every other value in the language is **truthy**, including some that surprise people: the string `"0"` is truthy (it's a non-empty string), and so is the string `" "` (a space is still a character). The falsy list is short. Memorize it, and truthiness stops being spooky.

::: note
`NaN` fails every comparison, including `NaN === NaN`, which is `false`. It's the one value in the language that isn't equal to itself. To test for it, use `Number.isNaN(value)` instead of `===`.
:::

## Combining questions

Real decisions usually rest on more than one question. A cinema might discount tickets for anyone under 12 *or* 65 and over; a venue admits you if you're an adult *and* you hold a ticket. JavaScript writes *and* as `&&`, *or* as `||`, and *not* as `!`:

```js run
let age = 24;
let hasTicket = true;
console.log(age >= 18 && hasTicket);
console.log(age >= 65 || age < 12);
console.log(!hasTicket);
```

```output
true
false
false
```

`&&` answers `true` only when both sides are true. `||` answers `true` when at least one side is. `!` flips whatever answer it's given — `!hasTicket` reads as "does not have a ticket", and since `hasTicket` is `true`, the flip lands on `false`.

## What || actually hands back

Here truthiness earns its keep. `&&` and `||` don't convert their result to a boolean — they hand back one of their operands, unchanged. For `||`: if the left side is truthy, you get the left side; otherwise you get the right side, whatever it is.

```js run
console.log("" || "anonymous");
console.log("Ada" || "anonymous");
```

```output
anonymous
Ada
```

The empty string is falsy, so the first line falls through to `"anonymous"`. `"Ada"` is truthy, so the second line keeps it. That makes `||` a compact way to say "use this value, or fall back to a default" — an idiom you'll meet constantly in JavaScript codebases. It only works because the language was willing to treat a string as a yes-or-no answer, keep the string, and hand it back.

```quiz
{
  "question": "Which of these values is truthy?",
  "options": [
    "\"\"",
    "0",
    "\"0\"",
    "undefined"
  ],
  "answer": 2,
  "explain": "`\"0\"` is a non-empty string, and every non-empty string is truthy — even ones that look like falsy values. The falsy list is exactly six items: `false`, `0`, `\"\"`, `null`, `undefined`, and `NaN`."
}
```

```quiz
{
  "question": "What does `\"7\" === 7` evaluate to?",
  "options": [
    "`true`, because the string is converted to a number before comparing",
    "`false`, because `===` never converts — a string and a number can't be strictly equal",
    "`true`, because they contain the same digit",
    "An error, because you can't compare different types"
  ],
  "answer": 1,
  "explain": "Conversion is `==`'s game. Strict equality checks the type first, sees string on one side and number on the other, and answers `false` without looking further. No comparison between different types is an error in JavaScript — it just has an answer you might not expect."
}
```

A boolean sitting in the console is an answer with nothing to do. Next, in Conditionals, you'll put these answers in charge of which lines of your program run at all.
