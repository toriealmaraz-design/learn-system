---
title: Pointer Basics
---

In the last lesson you printed a variable's address and looked at it. Looking is all you could do: the address appeared on screen and evaporated. The interesting move — the one this whole module is named for — is keeping an address: storing it in a variable so the program can visit it later, read what lives there, or leave something new. C has a kind of variable purpose-built for the job. It is called a pointer.

## Declaring and dereferencing

`int *score_ptr` declares a pointer: a variable whose type is "pointer to `int`", whose value is an address, and whose promise is that an `int` lives at that address.

```c run
#include <stdio.h>

int main(void) {
    int score = 70;
    int *score_ptr = &score;
    printf("through the pointer: %d\n", *score_ptr);
    *score_ptr = 71;
    printf("score is now %d\n", score);
    return 0;
}
```

```output
through the pointer: 70
score is now 71
```

Line by line. `&score` you know — the address of `score` — and it goes into `score_ptr` the way `21` goes into an `int`. The new operation is `*score_ptr` in an expression: it means "the `int` at the address `score_ptr` holds". Used where a value is expected, it reads that int — 70, hence the first line of output. This is called dereferencing the pointer. Used on the left of `=`, it writes instead: `*score_ptr = 71;` does not touch `score_ptr` itself, which still holds the same address; it changes the int living at that address, which is `score`. The second printf confirms the change through `score`'s own name. Reaching a variable without naming it is called indirection, and it is the pointer's entire job description.

## One symbol, two jobs

The asterisk means different things in different positions. In a declaration — `int *score_ptr` — it is part of the shape of the type: this variable is a pointer. In an expression — `*score_ptr = 71` — it is the dereference operator: go where this pointer points. Position tells you which is which, and after a week of reading C it stops requiring thought. The operators `&` and `*` are inverses: `&` turns a variable into an address, `*` turns an address back into the thing stored there, so `*&score` is just a long-winded way to write `score`.

## Where the asterisk binds

One consequence of the declaration syntax bites almost everyone once. A single declaration, shown on its own:

```c
int* current, previous;
```

This declares one pointer and one plain `int`. The `*` belongs to the name `current`, not to the type name `int` — so `previous` is just an int. This is why most C code writes the asterisk against the variable, `int *current`, which keeps the declaration honest about what it declares.

::: warn
If you meant two pointers, write `int *current, *previous;` — or use separate lines. The compiler accepts the single-`*` version without complaint; the first hint arrives later, when assigning an address to `previous` earns a warning about making an integer from a pointer.
:::

A pointer's type matters beyond the declaration, too. `int *` holds addresses of ints; `double *`, addresses of doubles; and GCC objects with an "incompatible pointer type" warning if you cross them. The type is what tells a dereference how many bytes to read and how to interpret the bits — reading four bytes as an int is a very different act from reading eight as a double.

## Pointing at nothing

Sometimes a pointer has no target yet — the user has not picked one, the calculation has not run. For that, C provides `NULL`: a special pointer value guaranteed to compare unequal to the address of every real variable. It means, deliberately, nowhere.

```c run
#include <stdio.h>

int main(void) {
    int *chosen = NULL;
    if (chosen == NULL) {
        printf("no target chosen yet\n");
    }
    return 0;
}
```

```output
no target chosen yet
```

`NULL` comes with `<stdio.h>`, among other headers. A NULL pointer can be stored, copied, and tested, as here. The one thing you must never do is dereference it — `*chosen` would ask the machine for the int stored nowhere, and what follows is the business of the Pointer Pitfalls lesson. Until then, the discipline: a pointer that cannot yet aim at something real should hold `NULL`, precisely so a test like this one can notice.

```quiz
{
  "question": "After `int fuel = 50; int *gauge = &fuel; *gauge = 60;`, what is the value of `fuel`?",
  "options": [
    "50 — only `gauge` changed",
    "60 — the assignment wrote through the pointer into `fuel`'s bytes",
    "Whatever address `gauge` happens to hold",
    "The program does not compile, because `fuel` can only be changed by name"
  ],
  "answer": 1,
  "explain": "`*gauge` on the left of `=` means \"store into the int at the address `gauge` holds\" — and that address is `fuel`'s. The pointer itself is unchanged; the pointed-to variable is now 60. Changing a variable through its address is legal C, and it is the point of pointers."
}
```

```quiz
{
  "question": "What does `int* current, previous;` declare?",
  "options": [
    "Two pointers to int",
    "A pointer to int named `current` and a plain int named `previous`",
    "Nothing — the asterisk cannot be written against the type name",
    "Two ints, since the asterisk only counts inside expressions"
  ],
  "answer": 1,
  "explain": "The `*` binds to the name that follows it, not to the type name, however the spacing suggests otherwise. Only `current` is a pointer. Both spacings compile fine — which is exactly why the `int *current` style is the safer habit."
}
```

Inside one function, a pointer is a second door into a room you could already enter by name — neat, not yet necessary. The necessity appears the moment a pointer crosses a function boundary, which is the subject of Pointers as Parameters.
