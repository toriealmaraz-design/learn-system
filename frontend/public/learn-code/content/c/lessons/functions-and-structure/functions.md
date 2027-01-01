---
title: Functions
---

The number-guessing game you built at the end of the last module lived entirely inside `main`: reading input, comparing, counting attempts, printing verdicts, all in one block. At sixty lines that works. At six hundred it doesn't — you can't test one piece of the logic, reuse one piece, or even read one piece without wading through the rest. Every language solves this the same way: name a chunk of work, seal it off, and invoke it by name. You've been calling functions since your first `printf`. Now you write your own.

## Anatomy of a definition

A function definition has four parts: the type of value it gives back, a name, a parenthesized parameter list, and a body in braces.

```c run
#include <stdio.h>

double to_fahrenheit(double celsius)
{
    return celsius * 9.0 / 5.0 + 32.0;
}

int main(void)
{
    printf("%.1f\n", to_fahrenheit(100.0));
    printf("%.1f\n", to_fahrenheit(37.0));
    return 0;
}
```

```output
212.0
98.6
```

Read the first line aloud: `to_fahrenheit` is a function that takes one `double`, which the body will know as `celsius`, and hands back a `double`. When `main` calls `to_fahrenheit(100.0)`, execution jumps into the body with `celsius` holding `100.0`; the expression after `return` is evaluated; and the result travels back to the call site, where it behaves like any other value — here, it lands straight in `printf`'s argument list.

Notice that `main` has the same four parts. You've been defining a function all along. The operating system calls it when your program starts, and the `0` you return is your program's report back.

## Functions that return nothing

Some work has no answer to report — it just does something, like printing.

```c run
#include <stdio.h>

void print_divider(void)
{
    printf("====================\n");
}

int main(void)
{
    print_divider();
    printf("Daily Report\n");
    print_divider();
    return 0;
}
```

```output
====================
Daily Report
====================
```

`void` in the return-type position means "nothing comes back", so a call to `print_divider` stands as a statement on its own line rather than inside an expression. The `void` between the parentheses means "takes no parameters" — the same `void` you've been writing in `int main(void)` since the start of the course.

## Arguments arrive as copies

Here is the rule that shapes everything C does with functions: a parameter is a brand-new variable, initialized with a copy of the argument.

```c run
#include <stdio.h>

void add_bonus(int score)
{
    score = score + 50;
    printf("inside add_bonus: %d\n", score);
}

int main(void)
{
    int score = 100;
    add_bonus(score);
    printf("in main: %d\n", score);
    return 0;
}
```

```output
inside add_bonus: 150
in main: 100
```

`add_bonus` really did add 50 — to its own private `score`, a copy created when the call began and destroyed when the function returned. The `score` in `main` never moved, and sharing a name changed nothing. C calls this pass by value, and it applies to every argument of every call, no exceptions. For now it means a function's only way to send a result out is `return`. Machinery for reaching back into the caller's variables exists, and it gets a whole module later in the course.

## return stops the function

`return` doesn't just deliver a value — it ends the function immediately, wherever it stands.

```c run
#include <stdio.h>

int is_leap_year(int year)
{
    if (year % 400 == 0) {
        return 1;
    }
    if (year % 100 == 0) {
        return 0;
    }
    return year % 4 == 0;
}

int main(void)
{
    printf("%d\n", is_leap_year(2000));
    printf("%d\n", is_leap_year(1900));
    printf("%d\n", is_leap_year(2024));
    return 0;
}
```

```output
1
0
1
```

Trace 1900: the first test fails (1900 % 400 is 300), the second succeeds, and the function returns 0 without ever reaching the final line. Stacking early returns like this reads as a checklist — handle the special cases, fall through to the general one — and spares you a pyramid of nested `else`s. The last line returns `year % 4 == 0` directly: comparisons produce the `int` values 1 and 0, so a yes-or-no function is, by C convention, an `int` function.

::: tip
If you can't name a function without an "and" in the middle — `read_and_validate` — it's two functions. Split it. A function that does one nameable thing is the kind you get to reuse.
:::

```quiz
{
  "question": "A function begins `void reset_score(int score)` and its body runs `score = 0;`. What happens to the variable the caller passed in?",
  "options": [
    "It becomes 0 as well, because the function received it",
    "Nothing — the function zeroed its own copy, which is destroyed when the function returns",
    "It becomes 0 only if the caller's variable is also named `score`",
    "The program fails to compile, because parameters cannot be assigned to"
  ],
  "answer": 1,
  "explain": "C passes every argument by value: the parameter is a fresh variable holding a copy. Matching names change nothing — even an identically named caller variable is a different variable. And parameters may be assigned freely; the change simply never reaches the caller."
}
```

```quiz
{
  "question": "What does `return year % 4 == 0;` do when it runs?",
  "options": [
    "Stores the result in `year` and continues to the next line",
    "Ends the function only when the result is 1",
    "Fails to compile — `return` requires a variable, not an expression",
    "Evaluates to 1 or 0, hands that value to the caller, and ends the function on the spot"
  ],
  "answer": 3,
  "explain": "`return` accepts any expression: it evaluates it, delivers the value to the call site, and stops the function immediately, whatever the value was. Comparisons in C produce the `int` values 1 and 0, so a comparison can be returned directly."
}
```

Every function in this lesson was defined above the place that calls it, and that ordering was no accident — the compiler refuses a call to a function it hasn't yet heard of. What exactly it needs to hear, and how to stop worrying about ordering altogether, is the subject of Prototypes and Headers.
