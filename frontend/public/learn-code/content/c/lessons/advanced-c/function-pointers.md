---
title: Function Pointers
---

In the last module you built a linked list and walked it with a loop — and if you wrote one loop to print the list and a nearly identical loop to sum it, you felt a particular itch: the traversal never changes, only the work done at each node. The standard library felt that itch decades ago. It ships exactly one sorting function, `qsort`, and it sorts arrays of anything — ints, doubles, structs by any field you choose — because it refuses to contain the one part that varies. You supply the comparison, as an argument. Handing over "how to compare" means passing a function to a function, and that takes a kind of value you haven't met yet: a pointer to code.

## Functions have addresses too

The Pointers module established that every object in your program lives at an address. So does the code. When the compiler translates a function, its machine instructions land somewhere in memory, and the function's name, written without parentheses, evaluates to that address. You can store it in a suitably typed pointer and call through the pointer later:

```c run
#include <stdio.h>

int add(int a, int b) { return a + b; }
int subtract(int a, int b) { return a - b; }

int main(void)
{
    int (*operation)(int, int) = add;
    printf("%d\n", operation(7, 3));
    operation = subtract;
    printf("%d\n", operation(7, 3));
    return 0;
}
```

```output
10
4
```

The declaration is the strange part. `int (*operation)(int, int)` reads: `operation` is a pointer to a function that takes two `int`s and returns an `int`. The parentheses around `*operation` are load-bearing — drop them and `int *operation(int, int)` declares a function returning `int *`, a different creature entirely. The call, by contrast, looks like any other call: `operation(7, 3)` runs whichever function the pointer currently holds. Between the two calls we reassigned it, so one `printf` line did addition and the identical line later did subtraction. Behavior just became data.

## Naming the shape

Function pointer types get unwieldy fast, especially inside parameter lists and struct definitions. `typedef`, which you used to name struct types, names these too. This is a fragment:

```c
typedef int (*binary_op)(int, int);
binary_op operation = subtract;
```

Same pointer, same rules, but the shape now has a name you can reuse in prototypes and struct fields without re-solving the parenthesis puzzle each time.

## The payoff: qsort

Here is the real thing. `<stdlib.h>` declares `void qsort(void *base, size_t count, size_t size, int (*compare)(const void *, const void *))`. You met `void *` when `malloc` handed you memory of no particular type; `qsort` uses it the same way, to stay generic. You tell it where the array starts, how many elements it has, how big each element is — and you hand it a comparator. The contract is the one `strcmp` taught you: negative if the first element sorts earlier, zero if they tie, positive if it sorts later.

```c run
#include <stdio.h>
#include <stdlib.h>

int by_price(const void *a, const void *b)
{
    const double *first = a;
    const double *second = b;
    if (*first < *second) return -1;
    if (*first > *second) return 1;
    return 0;
}

int main(void)
{
    double prices[] = { 19.99, 4.50, 32.00, 7.25 };
    size_t count = sizeof prices / sizeof prices[0];
    qsort(prices, count, sizeof prices[0], by_price);
    for (size_t i = 0; i < count; i++) {
        printf("%.2f\n", prices[i]);
    }
    return 0;
}
```

```output
4.50
7.25
19.99
32.00
```

Inside `by_price`, the two `const void *` parameters point at two elements `qsort` wants ordered. The first job is always the same: convert them to pointers of the real element type, then compare what they point at. `qsort` calls your function over and over, on pairs it chooses, and the sorted array emerges without your ever writing the sorting loop.

::: warn
The folklore comparator `return *first - *second;` is a bug in waiting. For doubles it truncates to `int`, so a difference of 0.4 becomes 0 and unequal values tie. For ints, the subtraction itself can overflow on large operands. Write the two comparisons; the compiler generates excellent code for them anyway.
:::

## A table of behaviors

Once functions are values, they can live in arrays — and an array of function pointers is a dispatch table: pick an index, get a behavior.

```c run
#include <stdio.h>

int add(int a, int b) { return a + b; }
int subtract(int a, int b) { return a - b; }
int multiply(int a, int b) { return a * b; }

int main(void)
{
    int (*operations[])(int, int) = { add, subtract, multiply };
    const char *names[] = { "add", "subtract", "multiply" };
    size_t count = sizeof operations / sizeof operations[0];
    for (size_t i = 0; i < count; i++) {
        printf("%s: %d\n", names[i], operations[i](6, 4));
    }
    return 0;
}
```

```output
add: 10
subtract: 2
multiply: 24
```

The pattern runs deeper than the demo. A calculator maps buttons to operations this way; an interpreter maps opcodes to handler functions; an operating system maps interrupt numbers to routines. And a struct that holds data alongside function pointers that operate on it is C's hand-rolled version of what object-oriented languages package as methods — same machinery, no packaging.

```quiz
{
  "question": "What does the declaration `double (*rate)(int);` create?",
  "options": [
    "A function named `rate` that returns a pointer to a `double`",
    "A pointer named `rate` that can hold the address of any function taking an `int` and returning a `double`",
    "A `double` initialized by calling `rate` with an `int`",
    "Nothing — functions cannot have their addresses taken"
  ],
  "answer": 1,
  "explain": "The parentheses around `*rate` bind the star to the name, making it a pointer to a function. Without them, `double *rate(int);` declares a function returning `double *` — the first option, and the classic misreading."
}
```

```quiz
{
  "question": "`qsort` is sorting an array of `int` ascending and passes your comparator pointers to the values 3 and 9, in that order. Your function should return…",
  "options": [
    "1, because the two values differ",
    "0, because both are valid ints",
    "Any negative number, because 3 sorts before 9",
    "9, the larger of the two values"
  ],
  "answer": 2,
  "explain": "The contract is three-way, in the style of `strcmp`: negative means the first argument sorts earlier, zero means they tie, positive means it sorts later. Which negative number is irrelevant — the sign is the signal."
}
```

`qsort` will now order anything you can compare — but every array it sorts still lives in memory the operating system reclaims the instant `main` returns. Next is File I/O: writing results that outlive the process, and reading them back.
