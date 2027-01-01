---
title: Scope and Lifetime
---

Once a program is a collection of functions, a practical worry appears: two functions both want a scratch variable called `area`, or `total`, or `i`. If every name in a program had to be unique, you'd spend your days inventing names like `total2` and `area_for_the_other_one`, and one glance at any real codebase tells you nobody does. C's rule is simple and strict: a name belongs to the block it's declared in, and outside that block it does not exist.

## Scope: where a name means something

```c run
#include <stdio.h>

double rectangle_area(double width, double height)
{
    double area = width * height;
    return area;
}

double triangle_area(double base, double height)
{
    double area = base * height / 2.0;
    return area;
}

int main(void)
{
    printf("%.1f\n", rectangle_area(3.0, 4.0));
    printf("%.1f\n", triangle_area(3.0, 4.0));
    return 0;
}
```

```output
12.0
6.0
```

Both functions declare `area`, and there's no collision, because each name's scope — the region of text where it can be used — runs from its declaration to the closing brace of its block. Outside that region the name is as unknown as one you never declared. Parameters follow the same rule: `height` in `rectangle_area` and `height` in `triangle_area` are two unrelated variables that happen to spell the same.

Any braced block scopes its names, not just function bodies. Declare a variable inside a loop body and it's gone after the loop's closing brace. Declare one inside an `if` block with the same name as a variable outside, and the inner one hides the outer until the block ends — that's called shadowing, it's legal, and it's usually an accident worth renaming away.

## Lifetime: when the value exists

Scope is about text — where the compiler accepts a name. Lifetime is about time — when the variable exists as the program runs. For ordinary locals the two travel together, with a consequence that surprises people:

```c run
#include <stdio.h>

void log_visit(void)
{
    int visits = 0;
    visits = visits + 1;
    printf("visit number %d\n", visits);
}

int main(void)
{
    log_visit();
    log_visit();
    log_visit();
    return 0;
}
```

```output
visit number 1
visit number 1
visit number 1
```

Three calls, and `visits` reads 1 every time. An ordinary local is created fresh when execution enters its block and destroyed when execution leaves. Each call built a new `visits`, set it to 0, bumped it, printed it, and threw it away. C calls this automatic storage, and it's mostly a feature: every call starts clean, and no call can contaminate the next.

## static: private but permanent

Sometimes a function should remember. Put `static` in front of the declaration:

```c run
#include <stdio.h>

void log_visit(void)
{
    static int visits = 0;
    visits = visits + 1;
    printf("visit number %d\n", visits);
}

int main(void)
{
    log_visit();
    log_visit();
    log_visit();
    return 0;
}
```

```output
visit number 1
visit number 2
visit number 3
```

One word changed, and the count survives. `static` changes lifetime, not scope: `visits` is still invisible outside `log_visit`, but it now exists for the program's entire run, and its initialization to 0 happens once, before the first call — not on every entry.

## File scope

Declare a variable outside every function and it has file scope: usable from its declaration down to the end of the file, alive for the whole program. This is a fragment, not a complete program:

```c
#include <stdio.h>

int alarm_count = 0;

void record_alarm(void)
{
    alarm_count = alarm_count + 1;
    printf("alarms so far: %d\n", alarm_count);
}
```

Every function defined below `alarm_count` can read it or change it. Like `static` locals, file-scope variables start at zero if you don't initialize them. The price is exactly that openness: when `alarm_count` ends up wrong, the suspect list is every function in the file. Prefer parameters in and return values out; save file scope for the few facts that are genuinely program-wide.

::: warn
Ordinary locals get no automatic zero. `int total;` inside a function holds whatever bytes happened to be lying at that spot — garbage — until you assign it, and reading it first is a real bug that produces different nonsense on different days. gcc's `-Wall` catches many of these cases. It cannot catch them all.
:::

```quiz
{
  "question": "A function contains `static int calls = 0;` followed by `calls = calls + 1;` and prints `calls`. What prints over three calls?",
  "options": [
    "1, 1, 1",
    "1, 2, 3",
    "0, 1, 2",
    "3, 3, 3"
  ],
  "answer": 1,
  "explain": "`static` gives the local whole-program lifetime: initialized to 0 once, before the first call, then preserved between calls. Without `static`, a fresh variable would be created and destroyed on every call, and it would print 1, 1, 1."
}
```

```quiz
{
  "question": "You declare `int total;` inside a function and print it without assigning anything. What does it hold?",
  "options": [
    "Whatever bytes happened to be at that spot in memory — garbage",
    "0 — C initializes every variable",
    "Nothing — the program won't compile until you assign a value",
    "A special empty value that prints as a blank"
  ],
  "answer": 0,
  "explain": "Only variables with static storage — file-scope variables and `static` locals — start at zero. An ordinary local starts indeterminate, and the compiler is not required to stop you from reading it. `-Wall` warns about many such reads, which is one more reason to never compile without it."
}
```

Scope and lifetime are rules the compiler enforces. But before the compiler reads a single line of your program, another tool has already rewritten the text — and it's been doing so since your first `#include`. Next: The Preprocessor.
