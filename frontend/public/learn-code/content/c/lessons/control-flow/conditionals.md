---
title: Conditionals
---

Every program you've written so far executes every line, top to bottom, no exceptions. That's fine for a program that does one fixed thing, and useless the moment behavior has to depend on data. A checkout grants free shipping or it doesn't. A thermostat switches the heat on or leaves it alone. The `if` statement is how a C program forks.

## if

```c run
#include <stdio.h>

int main(void)
{
    double order_total = 62.50;

    if (order_total >= 50.0) {
        printf("Free shipping\n");
    }

    printf("Order placed\n");
    return 0;
}
```

```output
Free shipping
Order placed
```

The anatomy: the keyword `if`, a condition in parentheses, and a block of statements in braces. If the condition is true, the block runs; if not, it's skipped entirely. Either way, execution carries on after the closing brace — "Order placed" prints no matter what. Change `order_total` to 30 and rerun: only the second line appears.

## else and else if

`else` gives the condition a second exit, and chaining `else if` handles more than two outcomes:

```c run
#include <stdio.h>

int main(void)
{
    int score = 71;

    if (score >= 90) {
        printf("distinction\n");
    } else if (score >= 70) {
        printf("merit\n");
    } else if (score >= 50) {
        printf("pass\n");
    } else {
        printf("fail\n");
    }

    return 0;
}
```

```output
merit
```

The chain is tested top to bottom, and the first true condition wins — everything below it is skipped, including conditions that would also have been true. A score of 71 satisfies `score >= 50` too, but that branch never gets a chance. This is why order matters: the bands work because the narrowest test comes first. The bare `else` at the bottom is the catch-all, running only when nothing above matched.

## What C considers true

In Operators you saw that comparisons produce 1 or 0. `if` doesn't actually demand a comparison — it accepts any expression and applies one rule: 0 is false, anything else is true. So `if (items_in_cart)` is legal C, and reads naturally as "if there are any items". Note that "anything else" includes negatives: `-1` is true.

Bare-expression conditions are common style, but an explicit comparison is often kinder to the next reader — `if (items_in_cart > 0)` means the same thing and says what kind of quantity it's inspecting. Choose whichever reads better aloud.

## The costliest typo in C

Both `=` and `==` are operators, both produce values, and both are legal inside a condition. This fragment compiles without complaint:

```c
if (temperature = 100) {
    printf("boiling\n");
}
```

It does not compare `temperature` to 100. It assigns 100 to `temperature`; the assignment expression has the value 100; 100 is nonzero; the branch runs. Every time. Two bugs for the price of one keystroke: the condition is always true, and whatever `temperature` used to hold is gone.

::: warn
This mistake is so common that `gcc -Wall` has a warning dedicated to it — "suggest parentheses around assignment used as truth value". Compile with `-Wall -Wextra` every single time. This bug alone repays the habit.
:::

## Braces, and choosing a value

Strictly, `if` without braces governs exactly one statement. Then someone adds a second line underneath with matching indentation, and it runs unconditionally — indentation is for humans, and C doesn't read it. Save yourself the archaeology: always use braces, even for one line.

When a branch exists only to pick between two values, the conditional operator `?:` says it in one expression. Another fragment, assuming `age` is declared:

```c
int fare = age < 16 ? 120 : 250;
```

Read it as: condition, question mark, value-if-true, colon, value-if-false. It's tidy for choosing values and miserable when nested — keep it to one level.

```quiz
{
  "question": "What does `if (score = 0)` do?",
  "options": [
    "Compares `score` to 0 and runs the branch when they're equal",
    "Assigns 0 to `score`; the branch never runs, because 0 is false",
    "Assigns 0 to `score`; the branch always runs",
    "Fails to compile — assignment isn't allowed inside a condition"
  ],
  "answer": 1,
  "explain": "A single `=` assigns, and the expression's value is what was assigned — 0, which is false. So the branch is skipped every time, and `score` has been silently wiped. `gcc -Wall` warns about exactly this."
}
```

```quiz
{
  "question": "In an `else if` chain, `score` is 95, and both `score >= 90` and `score >= 50` are true. Which branches run?",
  "options": [
    "Both, top to bottom",
    "Only the `score >= 90` branch — the first true condition wins",
    "Only the `score >= 50` branch — the last true condition wins",
    "The `else` branch, because the conditions overlap"
  ],
  "answer": 1,
  "explain": "The chain is evaluated top to bottom and stops at the first true condition; later tests aren't even evaluated. That's why you order bands from most specific to least."
}
```

Branching decides whether a line runs. The other half of control flow is making lines run again — and again, until some condition says stop. That's Loops.
