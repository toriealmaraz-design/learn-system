---
title: Pointer Pitfalls
---

Ask any longtime C programmer for war stories and you will hear about pointers: the crash that only happened on Thursdays, the variable that changed value with no assignment in sight. C's fearsome reputation rests largely on a small set of pointer mistakes — famous enough to have names. This lesson commits the classics on purpose, in miniature, so you can recognize each one before it costs you an afternoon.

One term first, met briefly when printf's format contract was broken: undefined behavior. When a program breaks certain rules, the C standard washes its hands — no crash is promised, no error message, nothing at all. The program may crash, print garbage, corrupt unrelated data, or look completely correct until the day it doesn't. Every pitfall below is undefined behavior, and that is why none of these samples carries a run link: on your machine some would probably appear to work, and appearing to work is the worst outcome available — it teaches you that the bug is fine.

## The wild pointer

```c
int *reading;
*reading = 500;
```

An uninitialized `int` holds garbage bits — Variables and Types warned you. An uninitialized pointer holds garbage bits too, but a pointer's bits get used as an address. This fragment stores 500 at wherever those leftover bits happen to point: with luck, somewhere the operating system forbids, and the program dies on the spot; without luck, on top of some other variable, which now silently holds nonsense. GCC's `-Wall` flags the simple cases — `'reading' is used uninitialized` — and that warning deserves the respect you'd give an error. The rule: every pointer gets a value at its declaration, a real address or `NULL`.

## The null dereference

```c
#include <stdio.h>

int main(void) {
    int *sensor = NULL;
    printf("%d\n", *sensor);
    return 0;
}
```

`NULL` means nowhere, and this complete, deliberately broken program asks for the int stored nowhere. Formally that is undefined behavior; in practice, on the systems this course assumes, it is the one pointer bug that fails reliably — the operating system kills the program with a segmentation fault, its name for touching memory outside what your program was granted. As pointer bugs go, this is the kind one: loud, immediate, at the scene of the crime. The defense is a shape you have already seen:

```c
if (sensor != NULL) {
    printf("%d\n", *sensor);
}
```

Any pointer that can legitimately be NULL gets checked before it gets dereferenced.

## The dangling pointer

```c
int *current_price(void) {
    int price = 99;
    return &price;
}
```

Scope and Lifetime established that a local variable dies when its function returns — its bytes go back into circulation, and later calls reuse them. This function returns the address of `price` anyway, so the caller ends up holding a pointer to a variable that no longer exists: a dangling pointer. Dereference it and you might see 99 — today, if nothing has reused the bytes yet — and something else entirely after any innocent change nearby. GCC answers this one plainly: `warning: function returns address of local variable`. Returning a value is always safe, because values are copied out. Returning the address of a local never is.

## The off-by-one

```c
int temps[4] = {16, 21, 19, 24};
int *cursor = &temps[0];
int *end = &temps[0] + 4;
int total = 0;
while (cursor <= end) {
    total += *cursor;
    cursor++;
}
```

This is the averaging loop from Pointer Arithmetic with one character changed: `<=` where `<` belongs. On its final pass the loop dereferences the one-past-the-end address — the pointer you may form and compare but never read. The sum absorbs one int's worth of whatever happens to sit beyond the row. Scaled up from four ints to real buffers, reading and writing past the end is the shape of the buffer overflow — the bug behind a healthy fraction of every security advisory ever published.

::: warn
Out-of-bounds reads are notorious for passing tests. The bytes past the end of a row usually hold something, so the program still produces an answer — merely a wrong one, and differently wrong after a recompile. Undefined behavior owes you no consistency; "it worked when I tried it" is not evidence.
:::

## The habits that keep you safe

Each pitfall has a cheap prevention, and they compound:

- Give every pointer a value at its declaration — a real address, or `NULL`.
- Check for `NULL` before dereferencing anything that could be NULL.
- Keep `-Wall -Wextra` on and treat pointer warnings as errors; the compiler caught two of today's four outright.
- Walk rows with `<` against a one-past-the-end pointer, and let that pointer do comparison only — never a dereference.
- Never return the address of a local variable.

A lesson near the end of the course returns to undefined behavior and the strange things compilers are allowed to do with it. For now, recognizing these four shapes on sight is what matters — most pointer bugs in the wild are one of them wearing a costume.

```quiz
{
  "question": "You write `int *level;` and then immediately `*level = 40;`. What does the C standard guarantee happens?",
  "options": [
    "The 40 lands in spare scratch memory and is harmlessly discarded",
    "The program crashes, so the bug is easy to catch in testing",
    "Nothing at all — `level` holds a garbage address, and the write may crash, corrupt another variable, or appear to work",
    "The compiler is required to reject the program"
  ],
  "answer": 2,
  "explain": "This is undefined behavior, and the standard's silence is total: a crash is possible but not promised, which is what makes the bug dangerous. GCC often warns under `-Wall`, but a warning is a courtesy, not a guarantee — the program still builds."
}
```

```quiz
{
  "question": "A function ends with `return &price;`, where `price` is one of its local variables. Why is the returned pointer dangerous even when dereferencing it seems to work?",
  "options": [
    "`price`'s storage is reclaimed at return, so the pointer dangles — reads through it are undefined behavior that may coincidentally look right",
    "It is not dangerous — local variables live on until the whole program exits",
    "It is only dangerous when `price` is a `double`, because of the larger size",
    "The pointer becomes NULL at return, so it will always crash cleanly"
  ],
  "answer": 0,
  "explain": "Locals die with their function call; the address outlives the variable, not the other way around. The old bytes often still hold 99 for a while, which is why the bug hides. Nothing sets the pointer to NULL for you, and the type of the dead variable makes no difference."
}
```

Pointer Arithmetic kept borrowing "a row of ints" on credit, and it is time to pay that off properly. The next module opens with Arrays — the real thing, its rules, and its close, slightly strange relationship with the pointers you now command.
