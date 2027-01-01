---
title: Arrow Functions
---

A full `function` declaration is a lot of ceremony for a one-line calculation. Doubling a number takes three lines of scaffolding around one line of substance, and once you start writing lots of small functions — which the rest of this module will make you do — the scaffolding starts to outweigh the building.

JavaScript has a second, terser notation: the arrow function. It does the same job with less ink, and it's the form you'll see most in modern code.

## From declaration to arrow

Here's a doubling function written as an arrow:

```js run
const double = (n) => n * 2;

console.log(double(7));
console.log(double(300));
```

```output
14
600
```

Read the first line right to left. `(n) => n * 2` is the function itself: parameters on the left of the arrow, result on the right. Unlike a declaration, an arrow function has no name of its own — it's a value, like `42` or `"espresso"`, so you store it in a variable to keep it. `const double = …` does exactly what it did for every other value you've stored, and from then on `double(7)` calls it like any function.

Notice there's no `return`. When the body is a single expression, the arrow returns it automatically — that's called an *implicit return*.

## The shapes an arrow takes

The syntax flexes a little depending on the parameter count:

```js run
const square = n => n * n;
const average = (a, b) => (a + b) / 2;
const separator = () => "----------";

console.log(square(9));
console.log(average(10, 16));
console.log(separator());
```

```output
81
13
----------
```

With exactly one parameter, the parentheses around it are optional — `n =>` and `(n) =>` mean the same thing. With two or more parameters, or with none, parentheses are required. Many teams just always write them so nobody has to remember the rule; this course will too, apart from the `square` above.

## When you need braces

If the body needs more than one expression — a conditional, several statements — wrap it in braces. But braces change the deal: the implicit return switches off, and you must write `return` yourself, exactly as in a declaration:

```js run
const ticketPrice = (age) => {
  if (age < 5) {
    return 0;
  }
  if (age < 18) {
    return 9;
  }
  return 15;
};

console.log(ticketPrice(4));
console.log(ticketPrice(12));
console.log(ticketPrice(40));
```

```output
0
9
15
```

Forgetting this is the classic arrow mistake: `(a, b) => { a + b }` computes the sum, throws it away, and returns `undefined`. If you see an arrow with braces and no `return`, be suspicious.

## Arrows are not hoisted

Function declarations have a curious superpower: JavaScript registers them before running your code, so you can call one on a line *above* its declaration. This pre-registration is called *hoisting*:

```js run
console.log(shout("ready"));

function shout(message) {
  return message.toUpperCase();
}
```

```output
READY
```

An arrow function gets no such treatment. It lives in a `const`, and a `const` doesn't exist until the line that creates it has run:

```js
console.log(slugify("Arrow Functions"));

const slugify = (title) => title.toLowerCase().replaceAll(" ", "-");
```

```output
ReferenceError: Cannot access 'slugify' before initialization
```

The error message says it plainly: `slugify` will exist, but not yet. In practice this rarely bites — most people define functions before using them anyway — but it's the first genuine difference between the two forms, and worth knowing when you're reading someone else's code and wondering why they chose one over the other.

::: note
Arrows and declarations differ in one more way, involving a keyword called `this` that matters inside objects. That story needs machinery you don't have yet; the lesson called *this*, near the end of the course, tells it properly. Until then the working rule is simple: for small function values, use arrows; either form is fine for standalone named functions.
:::

```quiz
{
  "question": "What does `add(2, 3)` return, given `const add = (a, b) => { a + b };`?",
  "options": [
    "`5` — the arrow returns its body automatically",
    "`undefined` — braces switch off the implicit return, and there's no `return` statement",
    "A syntax error: arrows can't contain braces",
    "The string `\"a + b\"`"
  ],
  "answer": 1,
  "explain": "Implicit return only applies when the body is a bare expression. Once you add braces you have a block body, and without an explicit `return` the function returns `undefined`."
}
```

```quiz
{
  "question": "Which of these is a valid arrow function taking zero parameters?",
  "options": [
    "`=> \"hi\"`",
    "`() => \"hi\"`",
    "`(0) => \"hi\"`",
    "`function() => \"hi\"`"
  ],
  "answer": 1,
  "explain": "With no parameters you still need an empty pair of parentheses before the arrow. `(0)` would try to declare a parameter named `0`, which isn't a legal name, and `function` and `=>` never appear together."
}
```

Arrows make functions cheap to create — which raises a sharper question: when a function is created inside another function, what can it see? The answer is the most consequential idea in this module. Next: Scope and Closures.
