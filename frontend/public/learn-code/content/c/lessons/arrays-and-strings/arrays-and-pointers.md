---
title: Arrays and Pointers
---

In the last lesson you averaged five readings with a loop in `main`. The obvious next step is a function — `average` — that you can point at any array. Try to write it and C immediately shows its hand: you cannot actually pass an array to a function. What arrives is a pointer, because in C, an array's name and a pointer to its first element are almost the same thing. Understanding exactly where "almost" ends is what this lesson is for.

## The name decays

In nearly every expression, the name of an array is converted — the standard's word is *decays* — into a pointer to its first element. Not a copy of the array, not some special array value: just the address where element 0 lives.

```c run
#include <stdio.h>

int main(void)
{
    int primes[5] = {2, 3, 5, 7, 11};
    int *first = primes;
    if (first == &primes[0]) {
        printf("the name decays to the address of element 0\n");
    }
    printf("*first: %d\n", *first);
    return 0;
}
```

```output
the name decays to the address of element 0
*first: 2
```

The line `int *first = primes;` has no `&` anywhere, yet it stores an address. That's decay in action: `primes` in that expression *is* `&primes[0]`. From there, everything you learned in Pointer Arithmetic applies — `first + 1` is element 1, `first + 4` is element 4.

## Indexing is arithmetic in a costume

The square brackets you've been using are not a separate mechanism. The C standard defines `primes[i]` as `*(primes + i)`: decay the name, add the index, dereference. Two spellings, one operation.

```c run
#include <stdio.h>

int main(void)
{
    int primes[5] = {2, 3, 5, 7, 11};
    printf("%d %d\n", primes[3], *(primes + 3));
    int total = 0;
    for (int *walker = primes; walker < primes + 5; walker++) {
        total += *walker;
    }
    printf("sum: %d\n", total);
    return 0;
}
```

```output
7 7
sum: 28
```

The loop is the idiomatic pointer walk: start at the first element, advance one element per step, stop when you reach one past the end — an address C explicitly permits you to compute and compare, though not dereference. Whether you prefer this or an index loop is taste; the compiler generates much the same code for both.

::: deep
Since `a[i]` is defined as `*(a + i)` and addition commutes, `3[primes]` is legal C and equals `primes[3]`. Never write this. Knowing *why* it works is the useful part: brackets really are just addition and a dereference.
:::

## Passing an array to a function

Now the function you wanted. Because the argument decays, the parameter is a pointer — and C lets you spell that parameter two ways:

```c run
#include <stdio.h>

double average(const double values[], size_t count)
{
    double total = 0.0;
    for (size_t i = 0; i < count; i++) {
        total += values[i];
    }
    return total / count;
}

int main(void)
{
    double readings[] = {19.5, 20.1, 21.4, 22.0, 21.6};
    printf("%.2f\n", average(readings, sizeof readings / sizeof readings[0]));
    return 0;
}
```

```output
20.92
```

The parameter `const double values[]` looks like an array, but in a parameter list that spelling is pure notation: the compiler treats it as `const double *values`, a pointer. The `const` is the function's promise that it only reads through that pointer. Two consequences follow. First, unlike the plain variables you pass to functions, the array is not copied — the function works on the caller's actual elements, which is exactly how Pointers as Parameters let a function modify the caller's data. Second, the pointer carries no length. That's why `count` rides along as a separate parameter, and why the caller computes it with the `sizeof` trick *before* the array decays.

## Where sizeof stops working

Why not compute the count inside the function? Because inside the function there is no array — only a pointer:

```c run
#include <stdio.h>

void report(int *batch)
{
    printf("inside the function: %zu bytes\n", sizeof batch);
}

int main(void)
{
    int batch[8] = {1, 2, 3, 4, 5, 6, 7, 8};
    printf("in main: %zu bytes\n", sizeof batch);
    report(batch);
    return 0;
}
```

On a typical 64-bit machine this prints:

```output
in main: 32 bytes
inside the function: 8 bytes
```

In `main`, `batch` is a real array and `sizeof` sees all thirty-two bytes. Inside `report`, `batch` is a pointer, and `sizeof` reports the size of a pointer — eight bytes on a 64-bit system, whatever the array it points into. This is the exception that proves decay: `sizeof` (and the address-of operator `&`) are the rare contexts where an array name does *not* decay, which is why the trick works in `main` and only in `main`.

::: warn
`sizeof` on an array parameter compiles and silently gives you the pointer size. Dividing that by the element size yields a small, wrong, plausible-looking count — a bug that truncates your data instead of crashing. If a function needs a length, pass the length.
:::

```quiz
{
  "question": "Which expression is `primes[3]` defined to be equivalent to?",
  "options": [
    "`*(primes + 3)`",
    "`*primes + 3`",
    "`&primes + 3`",
    "`primes + 3`"
  ],
  "answer": 0,
  "explain": "Indexing is pointer arithmetic plus a dereference: add 3 elements to the decayed address, then follow it. `*primes + 3` instead dereferences first and adds 3 to the value, and `primes + 3` is just an address with no dereference at all."
}
```

```quiz
{
  "question": "Inside `void tally(int values[])`, what does `sizeof values` evaluate to?",
  "options": [
    "The size of a pointer, because the parameter is really `int *values`",
    "The size in bytes of the caller's whole array",
    "The number of elements in the caller's array",
    "Nothing — it's a compile error"
  ],
  "answer": 0,
  "explain": "Array notation in a parameter list is notation only; the parameter is a pointer, and `sizeof` a pointer is the pointer's own size. The caller's array length never makes the trip — pass it as a separate parameter."
}
```

One particular kind of array is so common that C gives it literals, conventions, and a whole library shelf: the character array, better known as the string. That's next, in Strings.
