---
title: Modules
---

Everything you've written in this course has fit in one place — one runner snippet, one script tag. The widget you built in the browser module was a single file, and it was already getting crowded: helper functions, event handlers, and state all shoulder to shoulder. Real applications run to tens of thousands of lines, and nobody keeps that in one file.

For years the web's answer was multiple `<script>` tags, and it had a flaw you can predict from the scope lessons: every script shares one global scope. If two files each declare a top-level `formatPrice`, the second silently overwrites the first, and the bug surfaces somewhere far from either file. Modules are the fix that finally shipped in the language itself. A module is just a JavaScript file — but one with its own private scope, a way to say what it offers (`export`), and a way to say what it needs (`import`).

## Exporting

Put `export` in front of any top-level declaration and it becomes part of the file's public face. Here is a file called `currency.js`:

```js
export function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export const STORE_CURRENCY = "USD";
```

Both names are exported; anything without the keyword stays invisible outside this file. Think of a module as a closure scaled up: the file is the outer function, its top-level variables are the private locals, and `export` decides what the rest of the world may touch.

## Importing

A second file, `checkout.js`, pulls those names in:

```js
import { formatPrice, STORE_CURRENCY } from "./currency.js";

console.log(formatPrice(1999), STORE_CURRENCY);
```

```output
$19.99 USD
```

The braces hold a list of *named imports*, and they must match the exported names exactly — this is not destructuring, though it borrows the look. If a name clashes with something you already have, rename it on the way in: `import { formatPrice as asDollars }`. The string after `from` is the path to the other file; in the browser it starts with `./` and includes the `.js` extension. Imported names are read-only — you can call `formatPrice`, but assigning to it is an error.

Import lines sit at the top of the file, which turns out to be half their value: opening any module shows you its complete supply chain in the first dozen lines.

## Default exports

A module can also nominate one value as its *default* export — the thing you get if you import the file without braces:

```js
export default function applyDiscount(cents, percent) {
  return Math.round(cents * (1 - percent / 100));
}
```

That file is `discount.js`. Importing a default needs no braces, and you choose the local name yourself:

```js
import applyDiscount from "./discount.js";

console.log(applyDiscount(1999, 10));
```

```output
1799
```

One default per file, at most. The convention is to use it when a module is essentially one thing — a single class, a single function — and named exports for everything else. Plenty of teams skip defaults entirely, because the freedom to pick any local name means the same function ends up with three names across a codebase. Either policy is fine; mixing them at random is not.

## Loading modules in a page

The browser needs to be told a script is a module, or `import` is a syntax error:

```html
<script type="module" src="checkout.js"></script>
```

Given that one tag, the browser reads `checkout.js`, sees its imports, fetches `currency.js` and `discount.js` itself, and runs everything in dependency order. However many files import a module, it runs exactly once, and they all share the same copy — so a module is also a natural home for shared state. Module scripts wait until the page is parsed before running, which sidesteps the "element doesn't exist yet" timing problems you met in the browser module.

::: note
Module examples need real files, so the on-page runner sits this lesson out — and browsers refuse module imports on pages opened straight from disk, so double-clicking the HTML file isn't enough either. You need a local web server, and most code editors will start one for you with one click. Node runs the same syntax too, if you name files `.mjs`.
:::

```quiz
{
  "question": "You write `import { total } from \"./cart.js\";`. What must be true of `cart.js`?",
  "options": [
    "It must contain `export` on something named exactly `total`",
    "It must have a default export, which will be renamed to `total`",
    "Nothing — the braces mean `total` is created if it doesn't exist",
    "It must list `total` in a separate configuration file"
  ],
  "answer": 0,
  "explain": "Braces mean named imports, and named imports match exported names exactly. A default export is imported without braces, and no import ever invents a value that wasn't exported."
}
```

```quiz
{
  "question": "Two modules each declare `const taxRate = 0.2;` at the top level, without exporting it. What happens when both load?",
  "options": [
    "The second declaration overwrites the first, as with two script tags",
    "A collision error, because `const` forbids redeclaring a name",
    "Nothing — each module has its own scope, so the two variables never meet",
    "The browser refuses to load the second module"
  ],
  "answer": 2,
  "explain": "This is the point of modules. Each file is its own scope, so top-level names are private unless exported. The old shared-global-scope collision only happens with classic script tags."
}
```

With code split into files, the next question is how to organize what's inside them — and for code that builds many objects sharing the same behavior, JavaScript has a dedicated syntax. Next: Classes.
