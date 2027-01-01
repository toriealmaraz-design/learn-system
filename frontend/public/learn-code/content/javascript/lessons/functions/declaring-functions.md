---
title: Declaring Functions
---

Somewhere in your last project, there was probably a block of code you wanted in two places. The honest options so far were bad: copy the lines and paste them, or rearrange the whole program so the block only needs to exist once. Copy-paste works until the day you fix a bug in one copy and forget the other — and that day always comes.

A function is the real fix. You give a block of code a name once, and then run it by name, as many times as you like, from wherever you like. You've been calling functions since your first line of JavaScript — `console.log` is one. Now you get to make your own.

## Declaring and calling

Here is a function declaration, followed by two calls:

```js run
function priceWithTax(price) {
  return price * 1.2;
}

console.log(priceWithTax(10));
console.log(priceWithTax(250));
```

```output
12
300
```

The declaration has four parts. The keyword `function` starts it. `priceWithTax` is the name. `(price)` declares a *parameter* — a variable that exists only inside the function, waiting to be filled in. The braces hold the *body*: the code that runs each time the function is called.

Declaring a function runs nothing. The body sits there, inert, until a call happens. `priceWithTax(10)` is a call: the parentheses trigger the function, and the value `10` — the *argument* — lands in the parameter `price`. The body runs, hits `return`, and the whole call expression is replaced by the returned value, which is why you can hand it straight to `console.log`.

## Parameters and arguments

A function can take several parameters. Arguments are matched to them by position — first to first, second to second:

```js run
function describeOrder(item, quantity) {
  return `${quantity} x ${item}`;
}

console.log(describeOrder("espresso", 2));
console.log(describeOrder("croissant", 1));
```

```output
2 x espresso
1 x croissant
```

The two terms are worth keeping straight, because error messages use both. A *parameter* is the name in the declaration (`item`, `quantity`). An *argument* is the actual value you pass in a call (`"espresso"`, `2`). Parameters are the slots; arguments fill them.

::: tip
Name functions as verbs or verb phrases — `describeOrder`, `priceWithTax`, `findShortest`. A function does something; its name should say what. If you can't come up with a verb, that's often a sign the function is trying to do two jobs.
:::

## return ends the function

`return` does two things at once: it decides the value of the call, and it stops the function on the spot. Nothing after an executed `return` runs. Combined with the conditionals you already know, that gives you a clean pattern — handle the special case, return early, and let the rest of the body deal with the normal case:

```js run
function shippingMethod(weightKg) {
  if (weightKg > 20) {
    return "freight";
  }
  return "standard parcel";
}

console.log(shippingMethod(32));
console.log(shippingMethod(3));
```

```output
freight
standard parcel
```

For the call `shippingMethod(32)`, the condition is true, the first `return` fires, and the second one is never reached. No `else` needed — the early return already left the building.

## Returning is not printing

This one trips up nearly everyone once. `console.log` shows a value on the screen; `return` hands a value back to whatever code made the call. They look similar when you're testing, but they are completely different acts. Watch what happens when a function prints instead of returning:

```js run
function logTemperature(celsius) {
  console.log(`Current temperature: ${celsius}°C`);
}

const result = logTemperature(21);
console.log(result);
```

```output
Current temperature: 21°C
undefined
```

The function printed its message — but it never returned anything, and a function that finishes without `return` returns `undefined`, the value you met back in Values and Variables meaning "nothing here". So `result` is `undefined`. If you want a value you can store, compare, or do arithmetic on, the function must `return` it. Printing is for humans; returning is for the rest of your program.

## Default parameters

If a call supplies fewer arguments than there are parameters, the leftover parameters are `undefined` — usually not what you want. You can give a parameter a fallback with `=` in the declaration:

```js run
function greet(name, greeting = "Hello") {
  return `${greeting}, ${name}`;
}

console.log(greet("Ada"));
console.log(greet("Ada", "Good morning"));
```

```output
Hello, Ada
Good morning, Ada
```

When the second argument is missing, `greeting` takes its default. When it's supplied, the default is ignored. Defaults belong at the end of the parameter list — a defaulted parameter in front of a required one would swallow arguments meant for its neighbor.

```quiz
{
  "question": "In `function shippingMethod(weightKg)` called as `shippingMethod(32)`, which is the parameter and which is the argument?",
  "options": [
    "`weightKg` is the argument; `32` is the parameter",
    "`weightKg` is the parameter; `32` is the argument",
    "Both are parameters — argument means the same thing",
    "`shippingMethod` is the parameter; everything in parentheses is an argument"
  ],
  "answer": 1,
  "explain": "Parameters are the named slots in the declaration; arguments are the values a call pours into them. `weightKg` is declared, `32` is supplied."
}
```

```quiz
{
  "question": "A function's body runs `console.log(\"done\")` and nothing else. What does calling it return?",
  "options": [
    "The string `\"done\"`",
    "`true`, because the call succeeded",
    "`undefined`, because the function never executes a `return`",
    "Nothing — the call has no value at all"
  ],
  "answer": 2,
  "explain": "Printing and returning are different acts. A function that finishes without `return` hands back `undefined` — the call still has a value, just an empty one."
}
```

The `function` keyword isn't the only way to make a function — there's a shorter notation that you'll end up typing more often than this one. Next: Arrow Functions.
