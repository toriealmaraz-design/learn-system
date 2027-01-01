---
title: The String Library
---

Last lesson you measured a string by walking it to the terminator. Every C programmer since 1972 has written that same loop, so it lives in the standard library as `strlen`, alongside functions for comparing, copying, and joining strings. Include `<string.h>` and they're yours.

What the library does not include is safety. These functions trust the pointers and buffers you hand them completely — they are the hand-rolled loops from last lesson, no more careful than you were. Using them well means knowing exactly what each one assumes.

## Measuring and comparing

`strlen` returns the number of characters before the terminator, as a `size_t`. `strcmp` compares two strings character by character:

```c run
#include <stdio.h>
#include <string.h>

int main(void)
{
    char attempt[] = "open sesame";
    char password[] = "open sesame";
    printf("length: %zu\n", strlen(attempt));
    if (strcmp(attempt, password) == 0) {
        printf("match\n");
    } else {
        printf("no match\n");
    }
    return 0;
}
```

```output
length: 11
match
```

Note what `strcmp` returns: zero when the strings are equal. Not true, not 1 — zero. It's a three-way comparison, not a yes/no answer: negative means the first string sorts before the second, positive means after, zero means identical. That design makes it useful for ordering as well as equality:

```c run
#include <stdio.h>
#include <string.h>

int main(void)
{
    const char *first = "apple";
    const char *second = "banana";
    if (strcmp(first, second) < 0) {
        printf("%s comes before %s\n", first, second);
    }
    return 0;
}
```

```output
apple comes before banana
```

::: warn
Because equal strings compare to zero, `if (strcmp(user, admin))` is true when the strings *differ*. Written as a truth test, `strcmp` reads backwards — and this exact bug ships regularly. Always compare against zero explicitly: `== 0` for equal, `!= 0` for different.
:::

One more equality trap: `attempt == password` compiles and always answers the wrong question. Both names decay to pointers, so `==` compares addresses — are these the *same array* — never contents. For contents, it's `strcmp` or nothing.

## Copying and joining

`strcpy(dest, src)` copies a string, terminator included, into the destination array. `strcat(dest, src)` first walks to the end of what's already in `dest`, then appends. Neither allocates space — providing a destination big enough for the result is entirely your job.

```c run
#include <stdio.h>
#include <string.h>

int main(void)
{
    char path[32];
    strcpy(path, "logs/");
    strcat(path, "monday.txt");
    printf("%s\n", path);
    printf("%zu of %zu bytes used\n", strlen(path) + 1, sizeof path);
    return 0;
}
```

```output
logs/monday.txt
16 of 32 bytes used
```

The arithmetic in the last line is the discipline in miniature: the result needs `strlen` bytes for the characters *plus one* for the terminator, and the array must be at least that big. Fifteen characters plus the NUL fit comfortably in thirty-two bytes. This time.

## When the buffer is too small

Here's the same operation with the arithmetic wrong:

```c
char code[4];
strcpy(code, "overflow");
```

This fragment compiles cleanly and is undefined behavior: `strcpy` writes all nine bytes — eight characters and the terminator — into a four-byte array, trampling whatever lives next to `code` in memory. This is a *buffer overflow*, the most storied bug class in computing; it has crashed spacecraft and powered decades of security exploits. The library will not check the destination size for you, because the destination pointer doesn't carry one — that's the lesson of Arrays and Pointers coming home to roost.

The habit that protects you: before any copy or append, know the destination's size and the source's length, and compare them. When building strings from pieces, `snprintf` — from `<stdio.h>`, with the formatting you already know — takes the buffer size and truncates instead of trampling:

```c
char path[32];
snprintf(path, sizeof path, "logs/%s", filename);
```

In this fragment `filename` stands for any string variable. `snprintf` writes at most `sizeof path` bytes including the terminator, whatever the inputs do. Overflow becomes truncated output — a visible bug instead of a memory-corrupting one.

::: note
You'll meet `strncpy` in older code, wearing a bounded, safer-looking name. It has a trap of its own: if the source doesn't fit, it fills the buffer completely and writes *no terminator*, leaving you an unterminated string. Prefer `snprintf` for bounded copies.
:::

```quiz
{
  "question": "When does `if (strcmp(user, admin))` execute its body?",
  "options": [
    "When the two strings are equal",
    "When the two strings differ",
    "When `user` sorts alphabetically before `admin`",
    "Never — `strcmp` can't be used in a condition"
  ],
  "answer": 1,
  "explain": "`strcmp` returns 0 for equal strings, and 0 is false in a condition. Any nonzero result — meaning the strings differ — is true. Compare against zero explicitly and the code says what it means."
}
```

```quiz
{
  "question": "How many bytes must a destination array have to safely `strcpy` the string `\"weather\"` into it?",
  "options": [
    "7 — one per character",
    "8 — the characters plus the terminator",
    "16 — copies always need double the length",
    "Any size — `strcpy` stops when the destination is full"
  ],
  "answer": 1,
  "explain": "`strcpy` copies every character and then the `'\\0'`, so the destination needs `strlen(src) + 1` bytes — eight here. It never checks the destination's size; hand it a smaller array and it overflows without a word."
}
```

So far every string in your programs was typed into the source code by you. But strings also arrive from outside — every C program is handed an array of them before the first line of `main` runs. Reading those is next, in Command-Line Arguments.
