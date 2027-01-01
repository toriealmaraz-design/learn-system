---
title: Loops
---

Suppose you want to print the 7 times table. You could write twelve `printf` lines, and when you want the 8 times table instead, edit all twelve. Any task built on "do this again" collapses under copy-paste — and "do this again" is most of what computers are for. Loops let you write an instruction once and declare how long it should keep happening.

C gives you three loop statements. They differ in when they check whether to continue.

## while

`while` is the fundamental one: test a condition, and as long as it's true, run the body and test again.

```c run
#include <stdio.h>

int main(void)
{
    int countdown = 3;

    while (countdown > 0) {
        printf("T minus %d\n", countdown);
        countdown--;
    }

    printf("Liftoff\n");
    return 0;
}
```

```output
T minus 3
T minus 2
T minus 1
Liftoff
```

The condition is checked *before* each pass, so when `countdown` reaches 0, the body doesn't run a final time — execution drops through to the `printf` after the loop. The body must change something the condition looks at; here `countdown--` does that job.

::: warn
Delete the `countdown--` line and the condition stays true forever: an infinite loop, printing `T minus 3` until you kill the program (Ctrl+C in a terminal). Every C programmer writes one eventually. When a program hangs, check the loop bodies first — something isn't moving toward the exit.
:::

## for

Counting loops — start at some value, test a bound, step, repeat — are so common that C packs all three parts into one line:

```c run
#include <stdio.h>

int main(void)
{
    for (int row = 1; row <= 5; row++) {
        printf("7 x %d = %d\n", row, 7 * row);
    }

    return 0;
}
```

```output
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
```

The header holds three clauses separated by semicolons: initialization (`int row = 1`, runs once), condition (`row <= 5`, checked before each pass), and step (`row++`, runs after each pass). A variable declared in the header exists only inside the loop, which keeps your counting variables from littering the rest of `main`. Any `for` can be rewritten as a `while`; use `for` when you're counting, `while` when you're waiting for something to become false.

The most common loop bug isn't dramatic — it's being off by one. `row <= 5` runs five times; `row < 5` runs four. Before trusting a loop, read its condition aloud with the boundary value plugged in and ask: does this pass happen or not?

## do while

The third form checks its condition *after* the body, which guarantees the body runs at least once. That fits any "ask, then check the answer" job:

```c
#include <stdio.h>

int main(void)
{
    int stars = 0;

    do {
        printf("Rate this course from 1 to 5: ");
        scanf("%d", &stars);
    } while (stars < 1 || stars > 5);

    printf("Recorded: %d stars\n", stars);
    return 0;
}
```

There's no sensible way to test a rating before you've asked for one — so the body leads and the test follows. Type 9, and the condition is true, so the loop asks again; type 4, and it exits. Two details worth noticing: the `while (...)` line ends in a semicolon, which plain `while` loops never do, and `stars` starts at 0 so the condition always tests a defined value even if `scanf` fails to read a number.

## Leaving early

Sometimes the natural exit isn't in the condition. `break` abandons the loop immediately:

```c run
#include <stdio.h>

int main(void)
{
    for (int candidate = 2; candidate <= 100; candidate++) {
        if (91 % candidate == 0) {
            printf("91 is divisible by %d\n", candidate);
            break;
        }
    }

    return 0;
}
```

```output
91 is divisible by 7
```

The loop hunts for the smallest divisor of 91, using `%` from Operators: a remainder of 0 means "divides evenly". Once 7 is found there's nothing left to learn, so `break` exits on the spot — the loop never tests 8 through 100. Its milder sibling `continue` skips the rest of the current pass and jumps straight to the next test; it's handy for filtering ("skip weekends, process everything else") and much rarer than `break`.

```quiz
{
  "question": "How many lines does `for (int lap = 1; lap <= 4; lap++) { printf(\"lap %d\\n\", lap); }` print?",
  "options": [
    "3",
    "4",
    "5",
    "It never stops"
  ],
  "answer": 1,
  "explain": "`lap` takes the values 1, 2, 3, 4 — four passes. When the step makes `lap` 5, the condition `5 <= 4` fails and the loop ends. Swap `<=` for `<` and you'd get three."
}
```

```quiz
{
  "question": "What guarantee does `do while` give you that `while` doesn't?",
  "options": [
    "The body runs at least once, because the condition is tested after the body",
    "The loop can never become infinite",
    "The loop runs faster",
    "The condition may use `||` as well as `&&`"
  ],
  "answer": 0,
  "explain": "`do while` executes the body before its first test, so the body always runs at least once. Everything else — speed, the operators allowed, the risk of looping forever — is identical to `while`."
}
```

One more branching tool remains. When a single variable is compared against many fixed values, `else if` chains turn repetitive — C has a statement built for exactly that shape, and it's the subject of the next lesson: switch.
