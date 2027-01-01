---
title: Memory and Addresses
---

The printf and scanf lesson ended with an IOU: every variable you hand to `scanf` wears an ampersand, the rule was mechanical, and the explanation was promised for later. This module is later. Paying the debt starts with a question so basic it sounds philosophical: when you write `int temperature = 21;`, where is the 21?

## A street of numbered bytes

While your program runs, it owns a stretch of memory: an enormous row of bytes, one after another. Every byte in that row has a position number — byte 0, byte 1, and so on into the billions. That number is the byte's address. There is nothing mystical in the word: an address is to a byte what a house number is to a house, a way of saying exactly which one you mean.

A declaration claims part of that row. `int temperature = 21;` asks the compiler to reserve four consecutive bytes — the size of an `int` on the machines this course assumes — and to store 21's bit pattern in them. From then on, the name `temperature` is a compile-time courtesy for your benefit. The running machine knows nothing of names; it reads and writes "the four bytes starting at address such-and-such". Every variable you have declared since Variables and Types has lived at some address. You just never asked where.

## Asking where: the address-of operator

The `&` operator, applied to a variable, produces that variable's address:

```c run
#include <stdio.h>

int main(void) {
    int temperature = 21;
    printf("value:   %d\n", temperature);
    printf("address: %p\n", (void *)&temperature);
    return 0;
}
```

The second printf takes two things on credit. `%p` is the placeholder for printing an address, and it wants its argument as a `void *` — "an address, with no particular type attached" — which is what the cast in front of `&temperature` provides. Skip the cast and the program will usually still print something, but the standard stops vouching for it; write `%p` and the cast as a pair.

Run it and the first line says `value:   21`. The second says something like `address: 0x7ffd4a2b8c44` — a large number, printed in hexadecimal, and almost certainly not that exact one, because yours will differ. Run it twice and it will likely even differ from itself.

::: note
Modern operating systems deliberately shuffle where a program's memory lands on each run, because predictable addresses make certain attacks easier. An address is meaningful within one run and worthless across runs — which is why this lesson quotes sample addresses in prose rather than promising you an exact transcript.
:::

## The size of a claim

An `int`'s claim is four bytes, and `&pressure` names the first of them. `sizeof`, which you met measuring types, accepts a variable just as happily:

```c run
#include <stdio.h>

int main(void) {
    int pressure = 1013;
    double ratio = 0.5;
    printf("pressure: %zu bytes at %p\n", sizeof(pressure), (void *)&pressure);
    printf("ratio:    %zu bytes at %p\n", sizeof(ratio), (void *)&ratio);
    return 0;
}
```

Two variables, two separate claims, no overlap — `pressure`'s four bytes and `ratio`'s eight are each theirs alone. Where the claims sit relative to each other is entirely the compiler's business: declaring two variables on adjacent lines does not entitle them to adjacent addresses, and well-written programs never depend on the layout.

## Paying off scanf

Look again at the line this module owed you an explanation for, shown here as a fragment:

```c
int age = 0;
scanf("%d", &age);
```

When you pass `age` to `printf`, the function receives a copy of the value — for displaying, a copy is all anyone needs. But `scanf`'s job is to change `age`: to take the digits you type and store the converted number in the variable. Handing it a copy would be useless, like mailing someone a photograph of your letterbox and expecting a delivery. `&age` hands over the address instead — "the four bytes starting here; write into them." That is the whole trick, and it is the axis of this entire module: a function given a value can only use it, but a function given an address can reach it.

Forget the ampersand and `age`'s current value — here, 0 — gets treated as an address to write to. That is one of the disasters GCC's format checking warns about so insistently.

```quiz
{
  "question": "You declare `int cargo = 250;`. What does the expression `&cargo` produce?",
  "options": [
    "The value 250",
    "The address of the first of the four bytes where `cargo` is stored",
    "The number of bytes `cargo` occupies",
    "A fresh copy of `cargo` for a function to use"
  ],
  "answer": 1,
  "explain": "`&` is the address-of operator: it yields the position in memory where the variable's storage begins. The value is what lives at that address; `sizeof` is what measures the claim; and copies are what functions get when you pass the plain variable."
}
```

```quiz
{
  "question": "You run the temperature program twice and `%p` prints a different address each time. What does that tell you?",
  "options": [
    "Nothing is wrong — the system places the program's memory afresh on each run, often deliberately varying it",
    "The variable moved around in memory while the program was running",
    "`%p` prints a random number, not the true address",
    "The size of `int` changed between runs"
  ],
  "answer": 0,
  "explain": "Within a single run an address is stable, but across runs the operating system and loader choose placement anew — modern systems randomize it on purpose. `%p` is truthful each time; the truth simply changes between runs. The int's size does not."
}
```

An address, it turns out, is a value like any other — you just printed several. And in C, anything that is a value can be stored in a variable. A variable built to hold an address is called a pointer, and Pointer Basics is where you meet it.
