---
title: Command-Line Arguments
---

You've been typing `gcc -Wall -Wextra -std=c17 hello.c` since Compilers and Toolchains. Ever wonder how gcc sees those options? Not through `scanf` — you never typed them at a prompt. The shell hands them over before the program starts, through a mechanism available to every C program ever written: parameters on `main` itself.

## main's second form

Until now you've written `int main(void)`. The full form is:

```c
#include <stdio.h>

int main(int argc, char *argv[])
{
    for (int i = 0; i < argc; i++) {
        printf("argv[%d]: %s\n", i, argv[i]);
    }
    return 0;
}
```

Compile that to a program called `inspect` and run `./inspect build release`:

```output
argv[0]: ./inspect
argv[1]: build
argv[2]: release
```

The names are convention, but universal: `argc` is the argument count, `argv` the argument vector. And after this module you can read the type `char *argv[]` cold: an array of `char *` — an array of pointers, each aiming at one NUL-terminated string. The shell split your command line on spaces, packed each word into a string, and delivered the lot. Element 0 is the program's own name as it was invoked, which is why the count is 3 here, not 2 — the real arguments start at `argv[1]`.

Being a parameter, `argv` has decayed like any array argument, so `argc` is doing exactly the job the length parameter did in Arrays and Pointers: telling you where the array ends.

::: note
The standard also guarantees `argv[argc]` is a null pointer — a sentinel after the last argument, the same trick `'\0'` plays at the end of a string. Some programs walk `argv` with a pointer until they hit NULL and never touch `argc` at all.
:::

## Check before you index

Users forget arguments. If your program reads `argv[1]` and the user supplied nothing, `argv[1]` is that NULL sentinel, and handing NULL to `%s` or `strlen` is undefined behavior — Pointer Pitfalls, arriving from the outside world. So the first lines of any argument-reading program guard the count:

```c run
#include <stdio.h>

int main(int argc, char *argv[])
{
    if (argc < 2) {
        printf("usage: %s <name>\n", argv[0]);
        return 1;
    }
    printf("hello, %s\n", argv[1]);
    return 0;
}
```

Run as `./greet Ada`, it prints:

```output
hello, Ada
```

Run bare as `./greet`, it prints `usage: ./greet <name>` and returns 1 — the nonzero exit status that tells the shell, and any script driving your program, that something went wrong. Printing a usage line that includes `argv[0]` is an old courtesy: the message stays correct even if someone renames the executable.

## Arguments are text, always

The shell deals in text, so every argument arrives as a string — even the ones that look like numbers. `argv[1]` holding `"6"` is a two-byte array, `'6'` then `'\0'`, and multiplying it makes no sense. To do arithmetic you must convert, and `<stdlib.h>` provides `atoi` — ASCII to integer:

```c run
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[])
{
    if (argc < 3) {
        printf("usage: %s <width> <height>\n", argv[0]);
        return 1;
    }
    int width = atoi(argv[1]);
    int height = atoi(argv[2]);
    printf("area: %d\n", width * height);
    return 0;
}
```

Run as `./area 6 7`:

```output
area: 42
```

Same guard, then two conversions, then ordinary integer arithmetic. This program is the whole module in one place: an array of pointers, indexed and length-checked, each pointer aiming at a terminated string, converted and put to work.

::: warn
`atoi` returns 0 when the text isn't a number at all — and `"0"` also converts to 0, so failure and a legitimate zero are indistinguishable. Run `./area six seven` and it cheerfully reports an area of 0. Fine for quick tools; when parsing must be trustworthy, the library's `strtol` reports exactly where conversion stopped, and it's worth looking up when you need it.
:::

```quiz
{
  "question": "A program compiled as `sum` is run with `./sum 10 20`. What is `argv[1]`?",
  "options": [
    "The integer 10",
    "The string `\"10\"` — a pointer to the characters `'1'`, `'0'`, `'\\0'`",
    "The string `\"./sum\"`",
    "The integer 2"
  ],
  "answer": 1,
  "explain": "Everything on the command line arrives as text; `argv[0]` is the program name and `argv[1]` is the string `\"10\"`. To treat it as a number you must convert it — with `atoi` or, when errors matter, `strtol`."
}
```

```quiz
{
  "question": "Why should a program check `argc` before touching `argv[1]`?",
  "options": [
    "Because if no argument was given, `argv[1]` is a null pointer, and using it as a string is undefined behavior",
    "Because `argv[1]` might be the program's name instead of an argument",
    "Because `argc` counts from 1, so `argv[1]` only exists when `argc` is at least 1",
    "Because unchecked arguments are automatically empty strings"
  ],
  "answer": 0,
  "explain": "With no arguments, `argc` is 1 and `argv[1]` is the NULL sentinel that ends the vector. Passing it to `%s` or any string function is undefined behavior. The program name lives at `argv[0]`, so real arguments exist only when `argc` is at least 2."
}
```

Every collection you've built so far — arrays, strings, even `argv` — holds elements of a single type. Real records rarely oblige: a product has a name, a price, and a count, all different types that belong together. Giving that bundle one name of its own is where C goes next, in Structs.
