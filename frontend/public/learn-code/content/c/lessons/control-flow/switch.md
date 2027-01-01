---
title: switch
---

Picture a program that shows a menu — 1 for a new game, 2 to load, 3 to quit — and reads the player's choice. With what you have from Conditionals, you'd write `if (choice == 1)`, then `else if (choice == 2)`, then `else if (choice == 3)`: the same variable, the same `==`, over and over. C has a statement built for exactly this shape — one integer value, compared against a set of fixed alternatives.

## The shape

```c run
#include <stdio.h>

int main(void)
{
    int day = 3;

    switch (day) {
    case 1:
        printf("Monday\n");
        break;
    case 2:
        printf("Tuesday\n");
        break;
    case 3:
        printf("Wednesday\n");
        break;
    default:
        printf("some other day\n");
        break;
    }

    return 0;
}
```

```output
Wednesday
```

`switch` evaluates its expression once, jumps directly to the matching `case` label, and runs from there; `break` exits the whole statement. `default` catches every value with no label of its own — leave it out and an unmatched value skips the entire `switch` silently, which is occasionally what you want and more often a surprise.

The labels have strict rules: each must be a constant integer expression the compiler can evaluate before the program runs. Literals like `3` or a character like `'B'` qualify. Variables don't, ranges like `score >= 50` don't, and floating-point values don't — those jobs still belong to `else if`.

Two smaller habits are worth copying from the sample. `default` traditionally sits last, though C allows it anywhere among the cases. And it ends with a `break` it technically doesn't need — the statement is over anyway — because the day someone adds a new case below it, that `break` is already standing guard.

## The famous catch

Here's the part that bites: `case` labels are exactly that — labels. Entry points, not rooms with walls. Watch what happens when the `break` lines go missing:

```c run
#include <stdio.h>

int main(void)
{
    int choice = 1;

    switch (choice) {
    case 1:
        printf("new game\n");
    case 2:
        printf("load game\n");
    case 3:
        printf("quit\n");
    }

    return 0;
}
```

```output
new game
load game
quit
```

Execution enters at `case 1:` and then simply keeps going, falling through every case below until it hits a `break` or the closing brace. The player asked for a new game and got all three menu items. Forgetting `break` is *the* classic `switch` bug — so classic that `gcc -Wextra` ships a warning for it, `-Wimplicit-fallthrough`, and this program triggers it. That warning exists because the compiler can't tell a forgotten `break` from a deliberate one; treat it as a friend pointing at a line worth a second look.

## Fallthrough on purpose

The legitimate, warning-free use of fallthrough is stacked labels — several cases sharing one body:

```c run
#include <stdio.h>

int main(void)
{
    char grade = 'B';

    switch (grade) {
    case 'A':
    case 'B':
        printf("scholarship eligible\n");
        break;
    case 'C':
        printf("pass\n");
        break;
    default:
        printf("not passing\n");
        break;
    }

    return 0;
}
```

```output
scholarship eligible
```

`case 'A':` has no statements of its own, so an A falls straight into the B body — which is precisely the intent: both grades qualify. Switching on a `char` works because, as you saw in Variables and Types, a `char` is a small integer wearing a costume. An empty label falling into the next is idiomatic C, and gcc doesn't warn about it.

## switch or else if?

Use `switch` when one integer value is being matched against fixed constants: menu choices, day numbers, single characters. Stay with `else if` for ranges, compound conditions, doubles, or comparisons between two variables — the score-banding chain from Conditionals could never be a `switch`. They aren't rivals; they're for differently shaped decisions. A fair rule of thumb: the third time you write `== constant` about the same variable in one chain, it wanted to be a `switch`.

```quiz
{
  "question": "In the menu `switch` with no `break` statements, suppose `choice` is 2. What prints?",
  "options": [
    "`load game` only",
    "`load game` then `quit`",
    "All three lines",
    "Nothing — without `break`, no case can match"
  ],
  "answer": 1,
  "explain": "Execution jumps to `case 2:` and falls through everything below it until a `break` or the closing brace. `case 1:` sits above the entry point, so `new game` never prints."
}
```

```quiz
{
  "question": "Which of these is a legal `case` label?",
  "options": [
    "`case 3:`",
    "`case guess:` where `guess` is an `int` variable",
    "`case score >= 50:`",
    "`case 2.5:`"
  ],
  "answer": 0,
  "explain": "Case labels must be constant integer expressions, known at compile time. Variables, ranges, and floating-point values all disqualify — decisions shaped like those belong in an `else if` chain."
}
```

You now hold the whole control-flow toolkit: operators to compute and compare, `if` to branch, loops to repeat, `switch` to dispatch. Time to spend all of it at once on something real — Project: Number Guessing.
