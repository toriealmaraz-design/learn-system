---
title: Conditionals
---

You can now write the question `orderTotal >= 100` and get back `true` or `false`. But a checkout page doesn't want to print `true` — it wants to actually charge nothing, or 2.99, or 5.99, depending. Asking the question is half the job. The other half is making the program *do something different* based on the answer, and that's what the `if` statement is for.

## if runs code on a yes

```js run
let temperature = 3;
if (temperature < 8) {
  console.log("Wear a coat");
}
console.log("Out the door");
```

```output
Wear a coat
Out the door
```

The anatomy: the keyword `if`, a condition in parentheses, then a block of code in curly braces. When the condition is `true`, the block runs. When it's `false`, JavaScript skips the whole block as if it weren't there. Try changing `temperature` to `20` and running it again — the coat line vanishes, but "Out the door" still prints, because it sits outside the braces. The braces mark exactly which lines are conditional; everything after them is back to running unconditionally, top to bottom.

## else and else if

One question often has more than two outcomes. Shipping is the classic: free over 100, cheap over 50, full price otherwise. Chain the branches with `else if` and `else`:

```js run
let orderTotal = 32;
if (orderTotal >= 100) {
  console.log("Free shipping");
} else if (orderTotal >= 50) {
  console.log("Shipping: 2.99");
} else {
  console.log("Shipping: 5.99");
}
```

```output
Shipping: 5.99
```

JavaScript walks the chain from the top. Is `32 >= 100`? No — move on. Is `32 >= 50`? No — move on. The `else` block is the catch-all that runs when nothing above it did. Exactly one branch runs, always.

The rule that matters: **the first true condition wins, and everything after it is skipped — even conditions that would also have been true.** Set `orderTotal` to 150 and both of the first two conditions hold, but only "Free shipping" prints, because the chain never gets past a winner. That makes the *order* of your conditions part of the logic, not just formatting.

## Conditions use truthiness

The parentheses after `if` don't demand a boolean. They accept any value and apply the truthiness rules from the last lesson:

```js run
let nickname = "";
if (nickname) {
  console.log("Hello, " + nickname);
} else {
  console.log("Hello, stranger");
}
```

```output
Hello, stranger
```

The empty string is falsy, so the `else` branch runs. This is idiomatic JavaScript: `if (nickname)` reads as "if we actually have a nickname", and it handles both the empty string and `undefined` in one stroke. You'll see this shape in nearly every codebase, guarding against values that are missing or empty.

::: warn
Writing `if (nickname = "Sam")` — one equals sign — doesn't compare anything. It *assigns* `"Sam"` to `nickname`, the whole expression evaluates to `"Sam"`, which is truthy, and the branch runs every single time. One `=` assigns, three `===` compares. This typo is as old as the language and still bites people weekly.
:::

## Choosing values, not paths

`if` chooses which statements run. Sometimes you don't need a different path — you just need one of two *values*. For that, JavaScript has the conditional operator, usually called the ternary:

```js run
let stock = 0;
let label = stock > 0 ? "in stock" : "sold out";
console.log(label);
```

```output
sold out
```

Read `condition ? a : b` as a question with two answers: if the condition is truthy, the whole expression evaluates to `a`; otherwise `b`. Because it's an expression, it can sit anywhere a value can — on the right of an `=`, inside a string concatenation, inside a `console.log`. Writing the same thing with `if`/`else` takes six lines and a variable you have to declare before the branch.

Keep ternaries for small, flat choices. The moment you feel tempted to nest one inside another, use `if` — future readers of your code, including you, will be grateful.

```quiz
{
  "question": "In the shipping chain above, `orderTotal` is 150. Both `orderTotal >= 100` and `orderTotal >= 50` are true. What prints?",
  "options": [
    "Both \"Free shipping\" and \"Shipping: 2.99\"",
    "Only \"Free shipping\" — the first true condition wins and the rest of the chain is skipped",
    "Only \"Shipping: 2.99\" — JavaScript picks the most specific condition",
    "An error, because two conditions can't both be true"
  ],
  "answer": 1,
  "explain": "An `if`/`else if` chain runs exactly one branch: the first whose condition is true. JavaScript never looks for a \"best\" match — it takes the first one and skips the rest, which is why the order you write conditions in is part of your program's logic."
}
```

```quiz
{
  "question": "What happens when this runs? `let doorLocked = true; if (doorLocked = false) { console.log(\"unlocked\"); }`",
  "options": [
    "Prints \"unlocked\", because `doorLocked` was true",
    "Nothing prints — `=` assigns `false` to `doorLocked`, and `false` is falsy, so the block is skipped",
    "An error, because you can't assign inside parentheses",
    "Prints \"unlocked\" forever in a loop"
  ],
  "answer": 1,
  "explain": "A single `=` always assigns. The expression `doorLocked = false` overwrites the variable and evaluates to `false`, so the branch never runs — and worse, your variable has been silently changed. The comparison you wanted was `doorLocked === false`, or better, `!doorLocked`."
}
```

`if` decides *whether* a piece of code runs. The next lesson, while and do…while, decides *how many times*.
