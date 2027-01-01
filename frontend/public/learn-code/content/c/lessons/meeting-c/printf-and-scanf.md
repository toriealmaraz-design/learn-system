---
title: printf and scanf
---

For two lessons you have fed `printf` placeholders on credit — `%d` here, `%f` there, trusting they meant what they seemed to. Time to read the contract you have been signing. It matters more in C than in most languages, because when you get it wrong, C does not throw a polite error — it does whatever the garbage in memory dictates. And printing is only half a conversation: this lesson also introduces `scanf`, which lets a running program take values in.

## The format string is a contract

`printf`'s first argument is a template. Ordinary characters pass through untouched; a `%` starts a conversion specifier — a typed slot filled by the next argument in line:

```c run
#include <stdio.h>

int main(void) {
    int floors = 12;
    double height_m = 38.6;
    char wing = 'B';
    printf("Wing %c has %d floors and is %f metres tall\n", wing, floors, height_m);
    return 0;
}
```

```output
Wing B has 12 floors and is 38.600000 metres tall
```

The rule is strict: specifiers and arguments must match in count, order, and type. `%c` takes a `char`, `%d` an `int`, `%f` a `double`, `%zu` a `size_t` from `sizeof`. To print a literal percent sign, write `%%` — the one specifier that consumes no argument.

## When the contract is broken

Here is a single broken line, shown as a fragment because it deserves no program around it:

```c
printf("%d\n", 3.5);
```

The specifier promises an `int`; the argument is a `double`, which is stored in a completely different format and, on most machines, even travels to the function in a different register. This is not a mistake C detects while running. It is undefined behavior — the standard's term for "the language guarantees nothing at all about what happens next": a nonsense number, the wrong value printed, or worse, silently varying by machine. This lesson is naming the hazard on purpose; do not run the line expecting a lesson from the output, because the output is not obliged to teach anything true.

::: warn
Never guess a specifier. When the format string is a literal, GCC's `-Wall` checks it against the arguments and warns on mismatches — one more reason those flags stay on for every build. But the compiler can only check what it can see; the responsibility is permanently yours.
:::

## Width and precision

Between the `%` and the letter, modifiers control layout. A `.` sets precision; a leading number sets minimum field width; `-` left-aligns; `0` pads with zeros:

```c run
#include <stdio.h>

int main(void) {
    double ticket_price = 4.5;
    printf("%.2f\n", ticket_price);
    printf("%8.2f\n", ticket_price);
    printf("%-8.2f|\n", ticket_price);
    printf("%05d\n", 42);
    return 0;
}
```

```output
4.50
    4.50
4.50    |
00042
```

`%.2f` is the everyday one — two decimal places, the natural shape for money. `%8.2f` right-aligns the result in a field at least eight characters wide, which is how columns of numbers line up in tables; `%-8.2f` pushes it left instead, and the `|` shows where the padding went. `%05d` pads a number with zeros, useful for invoice and ticket numbering.

## scanf: the other direction

`scanf` mirrors `printf`: a format string with specifiers, but instead of formatting values out, it reads text from standard input and converts it in. Two differences trip everyone at least once. First, the arguments after the format string are the variables to fill, and each needs a `&` in front. `&` is the address-of operator: it hands `scanf` the location of the variable in memory, so the function can write the converted value there. The full story of addresses is the Pointers module; until then the rule is mechanical — `scanf` arguments wear `&`. Second, for a `double`, `scanf` requires `%lf` where `printf` accepts `%f` — reading needs the exact size of the destination, and the `l` says "the big one".

```c run
#include <stdio.h>

int main(void) {
    double distance_km = 0.0;
    int minutes = 0;
    printf("Distance in km: ");
    scanf("%lf", &distance_km);
    printf("Time in minutes: ");
    scanf("%d", &minutes);
    printf("Pace: %.2f minutes per km\n", minutes / distance_km);
    return 0;
}
```

Run in a terminal, typing 5 at the first prompt and 27 at the second, the session looks like this — the 5 and the 27 are your own keystrokes, echoed by the terminal:

```output
Distance in km: 5
Time in minutes: 27
Pace: 5.40 minutes per km
```

On Compiler Explorer, type both values into the stdin pane before running; the prompts then appear glued together in the output, since no typing happens between them. Notice the prompts themselves end without `\n`, so the cursor waits on the same line — a small courtesy that makes the program feel like a conversation.

::: note
Before a numeric conversion, `scanf` skips any spaces and newlines, which is why typing each value on its own line just works. It also returns a count of how many values it successfully converted — 2 here if all goes well, fewer if you type something unconvertible. Real programs check that count before trusting the variables; the `if` you need to act on it arrives in the next module.
:::

```quiz
{
  "question": "You declare `double weight;`. Which pair of calls is correct?",
  "options": [
    "`printf(\"%f\", weight)` and `scanf(\"%lf\", &weight)`",
    "`printf(\"%lf\", weight)` is required, because the variable is a double",
    "`scanf(\"%f\", &weight)` is fine, since printf uses `%f` for doubles",
    "`%d` works for both, because all numbers share one specifier"
  ],
  "answer": 0,
  "explain": "The asymmetry is real: printf takes `%f` for a double, while scanf needs `%lf` to know it is writing eight bytes rather than four. Using `%f` in scanf for a double is undefined behavior, not a formatting quirk — and `%d` is for ints only."
}
```

```quiz
{
  "question": "Why does `scanf(\"%d\", &age)` need the `&` before `age`?",
  "options": [
    "It gives scanf the address of `age`, so the function can store the converted value there",
    "It marks `age` as a number rather than text",
    "It is decoration — scanf works identically without it",
    "It converts `age` to a string so the input can be compared"
  ],
  "answer": 0,
  "explain": "scanf must write into your variable, and to write somewhere it needs to know where that somewhere is — the variable's address, which `&` supplies. Dropping the `&` passes the variable's current value as if it were an address, which is undefined behavior, not a no-op."
}
```

You can now store values, print them to the character, and read them in from a keyboard. What you can barely do yet is compute with them beyond a stray `*` or `/` — the next module, Control Flow, opens with Operators, C's full kit for arithmetic, comparison, and the odd corners like integer division.
