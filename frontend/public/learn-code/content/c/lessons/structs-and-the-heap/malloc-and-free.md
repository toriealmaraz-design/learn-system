---
title: malloc and free
---

Every array you've declared in this course had its length written into the source before the program ever ran. That's a real limitation twice over. First, size: how many temperature readings will tomorrow's run collect? How many players will join? You don't know at compile time, and guessing high wastes memory while guessing low breaks the program. Second, lifetime: Scope and Lifetime established that local variables die when their function returns, and Pointer Pitfalls showed why returning the address of one is a bug — yet sometimes a function's entire job is to create something that outlives it.

Both limitations fall in the same place: a region of memory called the heap.

## The heap

Your local variables live on the stack, where storage is automatic — created at function entry, reclaimed at return, no say in the matter. The heap is the opposite bargain: you state when memory arrives and when it leaves, and nothing happens without you. The function that requests it is `malloc`, from `<stdlib.h>`. You hand it a number of bytes; it returns the address of a fresh block that stays yours until you release it — or `NULL` if it can't find the space. The return type is `void *`, "pointer to memory of no particular type", which assigns to any pointer type without ceremony.

```c run
#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int reading_count = 6;
    double *readings = malloc(reading_count * sizeof *readings);

    if (readings == NULL) {
        printf("out of memory\n");
        return 1;
    }

    for (int i = 0; i < reading_count; i++) {
        readings[i] = 20.0 + i * 0.5;
    }

    printf("first %.1f, last %.1f\n", readings[0], readings[reading_count - 1]);

    free(readings);
    return 0;
}
```

```output
first 20.0, last 22.5
```

`reading_count` is pinned to 6 here so the output is predictable, but in a real program it would arrive from `scanf`, a file, or `argv` — and that's the point: nothing in the call requires the size to be known before run time. The request is `reading_count * sizeof *readings` bytes. The expression `sizeof *readings` means "the size of whatever `readings` points to"; if the type ever changes from `double` to something else, the arithmetic stays correct without a second edit. And once the block arrives, `readings[i]` works exactly as it did on arrays, because a heap block is contiguous and indexing is pointer arithmetic — the Arrays and Pointers machinery, unchanged.

The `NULL` check is not decoration. When memory runs out, `malloc` returns `NULL`, and dereferencing that is the crash you met in Pointer Pitfalls. Check, and fail with a nonzero exit status.

## free, and the three ways to get it wrong

`free(readings)` hands the block back to the allocator. The rules are short: free every block exactly once, free only addresses that came from the allocator, and never touch a block after freeing it. Each rule has a named crime on the other side.

A **leak** is losing your last pointer to a block without freeing it — the block stays claimed until the process exits. One leak is invisible; a leak inside a loop, in a server that runs for weeks, is a slow death.

A **use-after-free** looks like this — this fragment is deliberately broken:

```c
double *samples = malloc(8 * sizeof *samples);
samples[0] = 19.5;
free(samples);
printf("%.1f\n", samples[0]);
```

The last line reads memory that has been handed back: undefined behavior. What makes it vicious is that it usually *works* — the allocator hasn't reused the bytes yet, so `19.5` comes out and the bug ships. It fails later, somewhere else, when the timing shifts.

A **double free** — freeing the same address twice — is also undefined behavior, and in practice corrupts the allocator's own bookkeeping.

::: warn
`free(samples)` does not change `samples`. The variable still holds the old address, now dangling. Make a habit of assigning `NULL` to a pointer right after freeing it: dereferencing `NULL` crashes immediately and honestly, where a dangling pointer might lie to you for months.
:::

## Structures that outlive their maker

Where `malloc` earns its keep is combining with structs — building things on demand:

```c run
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct booking {
    char guest[32];
    int nights;
};

struct booking *booking_create(const char *guest, int nights)
{
    struct booking *fresh = malloc(sizeof *fresh);

    if (fresh == NULL) {
        return NULL;
    }
    strcpy(fresh->guest, guest);
    fresh->nights = nights;
    return fresh;
}

int main(void)
{
    struct booking *weekend = booking_create("Moreau", 2);

    if (weekend == NULL) {
        return 1;
    }
    printf("%s stays %d nights\n", weekend->guest, weekend->nights);

    free(weekend);
    return 0;
}
```

```output
Moreau stays 2 nights
```

`booking_create` returns a pointer to memory it allocated — legal and correct, where returning the address of a local was the classic bug, because a heap block's lifetime doesn't end when the function does. It ends at `free`, wherever and whenever that happens. This shape — a create function that returns a pointer, a caller who eventually frees it — is half of how large C programs are organized, and it comes with a discipline called ownership: every block has exactly one owner responsible for freeing it. Here the caller owns the booking, so the caller frees it. Say who owns what, in a comment or a naming convention, and half the memory bugs never happen. One caveat carried over from The String Library: the `strcpy` assumes the guest name fits in 32 bytes, and that assumption deserves the same suspicion on the heap as anywhere else.

## Resizing with realloc

Two relatives round out the family. `calloc(count, size)` allocates like `malloc` but fills the block with zero bytes. `realloc(p, new_size)` resizes an existing block, possibly by moving it — contents copied over — and returns the new address, or `NULL` on failure, leaving the original block untouched. That last clause dictates the calling pattern:

```c
double *grown = realloc(readings, 12 * sizeof *grown);
if (grown != NULL) {
    readings = grown;
}
```

Never write `readings = realloc(readings, ...)` directly: if the call fails, `NULL` overwrites your only copy of the old address. The block is still allocated, but you can no longer reach it or free it — a leak manufactured in one line.

```quiz
{
  "question": "You want space for 25 `double` values on the heap. Which call is right?",
  "options": [
    "`malloc(25)`",
    "`malloc(25, sizeof(double))`",
    "`malloc(25 * sizeof(double))`",
    "`double *p = malloc(25);` — the type of `p` tells malloc the element size"
  ],
  "answer": 2,
  "explain": "`malloc` counts bytes and knows nothing about types — 25 alone requests 25 bytes, barely three doubles. You do the multiplication: `25 * sizeof(double)`, or the sturdier `25 * sizeof *p`. The two-argument shape belongs to `calloc`, and `malloc` never sees the type of the pointer receiving its result."
}
```

```quiz
{
  "question": "Immediately after `free(tickets);`, what is the state of the pointer `tickets`?",
  "options": [
    "It is set to `NULL` automatically",
    "It points to the next available block on the heap",
    "It still holds the same address, now dangling — using it is undefined behavior",
    "The compiler rejects any further mention of `tickets`"
  ],
  "answer": 2,
  "explain": "`free` releases the block but never touches your variable, and the compiler doesn't track freed pointers for you. `tickets` keeps the stale address, and nothing stops you dereferencing it — which is exactly why the assign-NULL-after-free habit pays for itself."
}
```

`malloc` hands out one block at a time — and blocks can hold pointers to other blocks. Chain them together and you get a structure that grows one node at a time, with no resizing and no copying. That's Building a Linked List.
