---
title: The Preprocessor
---

`#include <stdio.h>` has opened every program you've written, and you've typed it on faith. Time for the confession: that line isn't C. It's an instruction to the preprocessor, a separate tool that rewrites your source as plain text before the compiler proper reads a word of it. You met the compilation pipeline in Compilers and Toolchains — the preprocessor is its first stage, and understanding it turns several rituals you've been performing into decisions you can reason about.

## Paste, literally

Every line that begins with `#` is a directive addressed to the preprocessor, and `#include` is the bluntest one: find the named file, delete the directive, paste the file's entire contents in its place. `stdio.h` is a few hundred lines, mostly prototypes — which, after the Prototypes and Headers lesson, explains precisely why including it lets the compiler check your `printf` calls. The angle brackets in `<stdio.h>` mean "search the system's standard locations". Quotes — `#include "settings.h"` — mean "search my project's directory first", and you'll use them the moment you write headers of your own.

You can watch the rewrite happen: run `gcc -E receipt.c` and gcc stops after preprocessing and prints the transformed text — your handful of lines at the bottom, hundreds pasted from `stdio.h` above them.

## Constants by substitution

The next directive worth owning is `#define`, which gives a name to a piece of text:

```c run
#include <stdio.h>

#define TICKET_PRICE 12.50
#define BOOKING_FEE 1.75

int main(void)
{
    int seats = 4;
    printf("total: %.2f\n", seats * TICKET_PRICE + BOOKING_FEE);
    return 0;
}
```

```output
total: 51.75
```

Before compilation, every occurrence of `TICKET_PRICE` becomes `12.50` and every `BOOKING_FEE` becomes `1.75`; the compiler only ever sees the numbers. The payoff is maintenance — the day the price changes, you edit one line instead of hunting through the file. Note what `#define` is not: there's no `=` and no semicolon, because this is not an assignment but a substitution rule. Add a semicolon at the end and it becomes part of the replacement text, quietly pasting a stray `;` into every expression that uses the macro. The ALL_CAPS convention is a warning label for readers: this name is a macro, expect substitution, not a variable.

## Macros with arguments, and their teeth

`#define` can take parameters, which makes it look like a function. It is not a function, and here is the failure that proves it:

```c run
#include <stdio.h>

#define SQUARE(x) x * x

int main(void)
{
    printf("%d\n", SQUARE(5));
    printf("%d\n", SQUARE(3 + 1));
    return 0;
}
```

```output
25
7
```

`SQUARE(5)` expands to `5 * 5` — fine. But `SQUARE(3 + 1)` expands to `3 + 1 * 3 + 1`, and by the precedence rules from the Operators lesson, that's `3 + 3 + 1`. The preprocessor never evaluated `3 + 1`, because it doesn't know arithmetic exists. It moves characters. The standard defense is parentheses around every parameter and around the whole body:

```c
#define SQUARE(x) ((x) * (x))
```

Now `SQUARE(3 + 1)` expands to `((3 + 1) * (3 + 1))` and prints 16, as intended. The better defense, most of the time: you have real functions now. `int square(int n)` evaluates its argument exactly once, obeys the type system, and belongs to no hazard class at all. Macros still earn their keep for named constants — and for what comes next.

## Compiling code in and out

The preprocessor can make lines vanish before the compiler ever sees them:

```c run
#include <stdio.h>

int main(void)
{
    int fuel_percent = 20;
    int burn_rate = 6;
    int hours = 0;
    while (fuel_percent >= burn_rate) {
        fuel_percent = fuel_percent - burn_rate;
        hours = hours + 1;
#ifdef DEBUG
        printf("after hour %d: %d percent left\n", hours, fuel_percent);
#endif
    }
    printf("fuel lasts %d full hours\n", hours);
    return 0;
}
```

Between `#ifdef DEBUG` and `#endif`, lines survive only if a macro named `DEBUG` is defined. Built the usual way, no such macro exists, and the program prints:

```output
fuel lasts 3 full hours
```

The debug line wasn't skipped at runtime — it was never compiled. To bring it back you don't touch the source; you define the macro from the command line with `-D`:

```bash
gcc -Wall -Wextra -std=c17 -DDEBUG fuel.c -o fuel
./fuel
```

```output
after hour 1: 14 percent left
after hour 2: 8 percent left
after hour 3: 2 percent left
fuel lasts 3 full hours
```

Teams leave diagnostics like this in place permanently — compiled in for debugging builds, compiled out for release, at zero cost to the shipped program.

::: tip
When a macro misbehaves, stop staring at your source and run `gcc -E` on the file. The expanded text is what the compiler actually saw, and the bug is usually sitting right there in it.
:::

```quiz
{
  "question": "Given `#define TRIPLE(x) x * 3`, what does `printf(\"%d\", TRIPLE(2 + 4));` print?",
  "options": [
    "18 — `2 + 4` is evaluated first, then tripled",
    "14 — the expansion is `2 + 4 * 3`, and multiplication binds tighter",
    "6 — the multiplication is discarded",
    "Nothing — macros cannot take expressions as arguments"
  ],
  "answer": 1,
  "explain": "The preprocessor substitutes text without evaluating it: `TRIPLE(2 + 4)` becomes `2 + 4 * 3`, which the compiler reads as `2 + 12`. Writing the macro as `((x) * 3)` — parentheses around the parameter and the body — gets you the expected 18."
}
```

```quiz
{
  "question": "Mechanically, what does `#include \"settings.h\"` do?",
  "options": [
    "Tells the linker to link a settings library into the program",
    "Loads settings.h when the program starts running",
    "Compiles settings.h into a separate object file",
    "Replaces that line with the full text of settings.h before compilation begins"
  ],
  "answer": 3,
  "explain": "`#include` is textual paste, performed by the preprocessor before the compiler runs. No linking, no runtime loading — by the time the compiler starts, your file and the header are already one continuous piece of text. The quotes just mean the search starts in your project's directory."
}
```

You now hold all the parts — prototypes, headers, quoted includes, and a preprocessor that can hide lines from the compiler. Multi-File Programs assembles them into the shape real C projects actually take.
