---
title: Strings
---

Since Hello, World — Dissected you've been handing `printf` quoted text without asking what that text actually is. In most languages the answer is a string type with its own rules and its own memory management. C's answer is blunter: there is no string type. A string in C is an ordinary array of `char`, plus one convention strong enough to carry half the world's software — the text ends at the first zero byte.

## The terminator

That zero byte is the character `'\0'`, called the null terminator or NUL. Its value is 0, and it marks where the text stops. When you write the literal `"Ada"`, the compiler builds an array of *four* chars: `'A'`, `'d'`, `'a'`, `'\0'`. Every string function, every `%s`, every convention in C leans on that final byte being there.

```c run
#include <stdio.h>

int main(void)
{
    char greeting[] = {'h', 'i', '\0'};
    char name[] = "Ada";
    printf("%s, %s\n", greeting, name);
    printf("name occupies %zu bytes\n", sizeof name);
    return 0;
}
```

```output
hi, Ada
name occupies 4 bytes
```

The two declarations build the same kind of thing. `greeting` spells out the convention by hand — two letters and the terminator. `name` uses the string literal as shorthand for exactly that, and `sizeof` confirms the terminator is real: three visible characters, four bytes. Because `name` is a genuine array, everything from the last two lessons applies — `name[0]` is `'A'`, the name decays to a `char *`, and `%s` receives that pointer.

## How %s knows where to stop

A `char *` carries no length — you know that from the last lesson. So `%s` does the only thing it can: start at the address, print bytes, stop at `'\0'`. You can write the same walk yourself, and it's worth doing once by hand:

```c run
#include <stdio.h>

int main(void)
{
    char word[] = "compiler";
    size_t length = 0;
    while (word[length] != '\0') {
        length++;
    }
    printf("\"%s\" has %zu characters\n", word, length);
    return 0;
}
```

```output
"compiler" has 8 characters
```

This loop *is* the C string model: advance until the sentinel. Notice the length it finds — eight — counts only the visible characters, while the array itself occupies nine bytes. Length and size differ by exactly one, always, and confusing them is behind a whole family of C bugs. The standard library ships this loop under the name `strlen`, which you'll meet properly in the next lesson.

::: warn
If the terminator is missing — you overwrote it, or filled the array to the brim with characters — the walk doesn't stop. `%s` and every string function will march through neighboring memory printing garbage until they stumble on a zero byte, which is undefined behavior. Nearly every string bug in C is some version of "the NUL wasn't where it was supposed to be".
:::

## Arrays you can edit, literals you can't

A `char` array initialized from a literal is *your copy* of that text, and you can edit it like any array:

```c run
#include <stdio.h>

int main(void)
{
    char pet[] = "cat";
    pet[0] = 'b';
    printf("%s\n", pet);
    return 0;
}
```

```output
bat
```

But there's a second way to bring a literal into a program, and it behaves very differently:

```c
char *label = "fixed";
label[0] = 'm';
```

This fragment compiles — and the second line is undefined behavior. The pointer form makes no copy: `label` points directly at the literal itself, which most systems place in read-only memory. On a typical Linux machine that assignment crashes with a segmentation fault; elsewhere it may silently corrupt something. The distinction is the difference between the last two lessons in miniature: `char pet[]` declares an array, initialized *from* the literal; `char *label` declares a pointer, aimed *at* the literal.

The working habit that keeps you safe: when a pointer refers to a string literal, declare it `const char *`. Then the compiler rejects the write at compile time instead of the operating system rejecting it at run time.

::: note
`'\0'` is the byte with value 0. It is not `'0'`, the digit character, which has value 48 in ASCII. Printing `'\0'` shows nothing; printing `'0'` shows a zero. Mixing them up produces strings that end four characters early or never end at all.
:::

```quiz
{
  "question": "After `char name[] = \"Ada\";`, what is `sizeof name`?",
  "options": [
    "3 — one byte per visible character",
    "4 — the three characters plus the `'\\0'` terminator",
    "8 — the size of a pointer on a 64-bit machine",
    "It depends on how much text you later store in it"
  ],
  "answer": 1,
  "explain": "A string literal always includes a hidden terminator, so the array it initializes has one more byte than you can see. And `name` is a real array here, not a parameter, so `sizeof` reports the whole array — not a pointer size."
}
```

```quiz
{
  "question": "What happens when this runs? `char *title = \"draft\"; title[0] = 'D';`",
  "options": [
    "The string becomes `\"Draft\"`",
    "It fails to compile, because string literals are `const`",
    "Undefined behavior — the pointer targets the literal itself, which is typically in read-only memory",
    "Only a copy changes; the original literal is unaffected"
  ],
  "answer": 2,
  "explain": "In C the literal's type allows this to compile (declaring the pointer `const char *` is what would catch it), but writing to a string literal is undefined behavior — on most systems, a crash. Only `char title[] = \"draft\"` would have made a writable copy."
}
```

Counting characters with a hand-rolled loop was instructive once; doing it daily would be penance. C ships a toolbox for exactly these terminated arrays — comparing them, copying them, gluing them together — and that's next, in The String Library.
