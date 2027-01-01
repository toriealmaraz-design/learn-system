---
title: Multi-File Programs
---

Every program in this course has been a single `.c` file, and at their size that was right. But the guessing game already ran toward eighty lines, and useful programs run to thousands. One file means one enormous scroll where everything can touch everything — and, the day you work with other people, one document everyone edits at once. C's answer is to split a program into several `.c` files, compile each one separately, and let the linker join the results. You already own every part this requires: prototypes, headers, quoted includes, and the preprocessor.

## Carving out a module

Take the temperature functions from earlier lessons and give them a home of their own. The program becomes three files.

`temperature.h`:

```c
#ifndef TEMPERATURE_H
#define TEMPERATURE_H

double to_fahrenheit(double celsius);
double to_celsius(double fahrenheit);

#endif
```

`temperature.c`:

```c
#include "temperature.h"

double to_fahrenheit(double celsius)
{
    return celsius * 9.0 / 5.0 + 32.0;
}

double to_celsius(double fahrenheit)
{
    return (fahrenheit - 32.0) * 5.0 / 9.0;
}
```

`main.c`:

```c
#include <stdio.h>
#include "temperature.h"

int main(void)
{
    printf("21.0 C is %.1f F\n", to_fahrenheit(21.0));
    printf("72.0 F is %.1f C\n", to_celsius(72.0));
    return 0;
}
```

The layout has logic. `temperature.c` holds the definitions — the bodies, which the program may contain exactly once. `temperature.h` is the public face: prototypes only, cheap to paste anywhere. `main.c` includes the header so the compiler can check its calls, and the quotes — rather than angle brackets — send the preprocessor to your project directory first, as the last lesson described.

One subtlety: `temperature.c` includes its own header. It doesn't need the prototypes to compile — but the include makes the compiler compare each definition against its declared shape in the same pass. If the header promises `double to_celsius(double)` and the file defines something different, you find out immediately, with a clear error, instead of much later with a strange one.

## Building it

Hand gcc every `.c` file. Headers are never listed — they ride along by being included.

```bash
gcc -Wall -Wextra -std=c17 main.c temperature.c -o forecast
./forecast
```

```output
21.0 C is 69.8 F
72.0 F is 22.2 C
```

gcc compiles `main.c` and `temperature.c` separately — each `.c` file, with its includes pasted in, is called a translation unit — then links the two results together with the C library into one executable.

Forget to list `temperature.c` and you meet a new species of error: `undefined reference to 'to_fahrenheit'`. Notice who is speaking. The compiler was satisfied — the prototype promised the function exists. It's the linker that went looking for the body and found nothing. That distinction is a diagnosis chart you'll use for years: "implicit declaration" means the compiler is missing a declaration, fixed with a prototype or an include; "undefined reference" means the linker is missing a definition, fixed by compiling and listing the file that contains the body.

## Compiling one piece at a time

Listing every `.c` file recompiles all of them on every build. With two files, fine; with two thousand, ruinous. The `-c` flag tells gcc to compile but stop before linking:

```bash
gcc -Wall -Wextra -std=c17 -c temperature.c
gcc -Wall -Wextra -std=c17 -c main.c
gcc temperature.o main.o -o forecast
```

The first two commands each produce an object file — `temperature.o`, `main.o` — compiled machine code waiting to be linked, and the third command links them. Now a change to `main.c` means recompiling only `main.c`; `temperature.o` is still perfectly good. Real projects automate exactly this bookkeeping with a build tool, which you'll meet near the end of the course.

## The guard, explained

Three lines of `temperature.h` have gone unexplained. `#ifndef` is `#ifdef`'s negative twin: keep the following lines only if the macro is *not* defined. The first time the header is pasted into a translation unit, `TEMPERATURE_H` is undefined, so the contents survive — and `#define TEMPERATURE_H` records the visit. If the same header gets pasted into the same unit again — which happens easily once headers start including other headers — the macro already exists, and everything down to `#endif` vanishes.

For today's header the guard is technically optional, since repeating a prototype is legal C. But headers soon accumulate contents that must not appear twice in one unit, and every header in every serious codebase guards itself. Write the guard the day you create the header, and the problem stays theoretical.

```quiz
{
  "question": "You build with `gcc main.c -o forecast`, forgetting temperature.c, and get `undefined reference to 'to_fahrenheit'`. Which stage is complaining, and why?",
  "options": [
    "The preprocessor — it couldn't find temperature.h",
    "The compiler — main.c is missing a prototype for the function",
    "The linker — the prototype satisfied the compiler, but no compiled body for the function was anywhere to be found",
    "The program itself, when it runs"
  ],
  "answer": 2,
  "explain": "The header's prototype told the compiler everything it needed, so main.c compiled cleanly. Linking is where calls get connected to bodies, and the body lives in temperature.c — which was never compiled or listed. \"Undefined reference\" is always the linker's phrase, and the fix is supplying the missing definition."
}
```

```quiz
{
  "question": "Why does temperature.c include its own header, temperature.h?",
  "options": [
    "It has to — a .c file cannot compile without a matching header",
    "So the compiler checks the definitions against the header's prototypes and reports any mismatch on the spot",
    "To avoid having to list temperature.c in the gcc command",
    "Because the linker reads the header to locate the function bodies"
  ],
  "answer": 1,
  "explain": "The include puts promise and delivery in front of the compiler at the same time, so a drifted signature becomes an immediate compile error rather than a confusing failure later. The file would compile without it — that's what makes the habit easy to skip and worth keeping. Linkers, for their part, never read headers at all."
}
```

Your programs can now grow by adding files instead of lengthening one. The next module is the one C is famous for, and it opens with Memory and Addresses — starting from the question underneath everything you've written so far: when you declare a variable, where, physically, does it live?
