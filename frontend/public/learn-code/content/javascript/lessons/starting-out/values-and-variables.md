---
title: Values and Variables
---

Every useful program juggles pieces of information: the price of a basket, the name of the signed-in user, the number of unread messages. Printing a value the moment you have it, the way the last lesson did, is a party trick — real programs need to hold on to values, refer back to them, and change them as the situation changes. The mechanism for that is the variable: a name attached to a value.

## Values come in kinds

Before naming values, it helps to know what's available. JavaScript sorts every value into a type, and you can ask which with the `typeof` operator:

```javascript run
console.log(typeof 42);
console.log(typeof "on sale");
console.log(typeof true);
```

```output
number
string
boolean
```

Three types to start with. Numbers cover both whole numbers and decimals. Strings are text, in quotes. And `true` — no quotes — is a boolean, a type with exactly two values, `true` and `false`, which JavaScript uses to answer yes-or-no questions. Booleans get a full lesson early in the next module; for now it's enough to know they exist. Each type has its own abilities: you can multiply numbers but not the word `"on"`, and keeping a value's type straight in your head prevents a whole family of bugs.

## Naming a value with let

The keyword `let` introduces a variable. Write `let`, the name you've chosen, `=`, and the value:

```javascript run
let unreadMessages = 3;
console.log(unreadMessages);
unreadMessages = 0;
console.log(unreadMessages);
```

```output
3
0
```

The first line is a declaration: it creates the variable `unreadMessages` and assigns `3` to it. From then on, using the name anywhere means "the value currently stored under this name" — so the first `console.log` prints 3. The third line assigns a new value to the existing variable; no `let` this time, because the variable already exists. The final line proves the change took.

One habit to build immediately: `=` in JavaScript never means "equals" in the mathematical sense. It means "store the value on the right under the name on the left". Reading `unreadMessages = 0` as "unreadMessages becomes 0" will serve you well.

## const, for values that won't change

Most values in real programs are set once and never reassigned. For those, JavaScript offers `const`:

```javascript run
const taxRate = 0.2;
console.log(taxRate * 50);
```

```output
10
```

A `const` works exactly like a `let` with one restriction: assigning to it a second time is an error. Try it and the engine refuses, loudly:

```javascript
const launchYear = 1995;
launchYear = 2026;
```

```output
TypeError: Assignment to constant variable.
```

That looks like a limitation and is actually a gift. Declaring a variable `const` is a message to everyone reading the code — including you, next week — that this name will mean the same thing for the whole program. The working rule among JavaScript programmers: use `const` by default, and switch to `let` only when you actually intend to reassign. You'll be surprised how rarely that is.

::: warn
Older tutorials and answers on the web declare variables with a third keyword, `var`. It's the original 1995 mechanism, with looser rules about where the variable exists that cause genuinely confusing bugs. `let` and `const` were added to replace it. Recognize `var` when you see it; don't write it.
:::

## The value that means "nothing yet"

Declare a variable without assigning anything and it isn't empty — it holds a specific value called `undefined`:

```javascript run
let nickname;
console.log(nickname);
```

```output
undefined
```

`undefined` is JavaScript's placeholder for "no value has been provided". You'll rarely type it on purpose, but you'll see it constantly while debugging: printing `undefined` when you expected data is one of the most common symptoms in JavaScript, and it nearly always means an assignment you thought happened, didn't.

## Choosing names

Variable names can contain letters, digits, underscores, and dollar signs, and can't start with a digit. Names are case-sensitive — `taxRate` and `taxrate` are two unrelated variables. The universal JavaScript convention is camelCase: first word lowercase, each following word capitalized, as in `unreadMessages` or `secondsPerDay`.

The rules end there, but the craft doesn't. A name is the only documentation most values ever get, so make it say what the value is: `retryLimit`, not `r`; `cityName`, not `temp`. Code with honest names barely needs explaining; code without them barely can be.

```quiz
{
  "question": "What happens when this runs?\n\n`const port = 8080;`\n`port = 3000;`",
  "options": [
    "`port` becomes 3000 — the second assignment wins",
    "A TypeError: you can't assign to a `const` after declaring it",
    "`port` keeps both values",
    "Nothing prints, but `port` is quietly reset to `undefined`"
  ],
  "answer": 1,
  "explain": "`const` means one assignment, ever. The engine raises `TypeError: Assignment to constant variable.` rather than letting the change through — which is exactly the protection you asked for by choosing `const`."
}
```

```quiz
{
  "question": "After `let attempts;` runs on its own, what does `console.log(attempts)` print?",
  "options": [
    "`0`, because numbers start at zero",
    "An error, because `attempts` was never given a value",
    "`undefined`, the placeholder for a value that hasn't been provided",
    "An empty string"
  ],
  "answer": 2,
  "explain": "Declaring without assigning is legal, and the variable holds `undefined` until you store something in it. JavaScript doesn't guess a default like `0` — and it only errors on names that were never declared at all."
}
```

With names attached, values become material you can actually work with — and the first type worth working seriously is the one arithmetic runs on. Next: Numbers.
