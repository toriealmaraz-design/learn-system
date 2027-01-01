---
title: Pointer Arithmetic
---

An address is a number — you have printed several. And numbers invite arithmetic, so C had to decide: if `reading_ptr` holds the address of an `int`, what should `reading_ptr + 1` mean? The literal answer — one byte further along — would land in the middle of the int, an address of nothing useful. C chose better: plus one means one whole element onward. On machines where an `int` takes four bytes, adding 1 to an int pointer adds 4 to the address. Pointer arithmetic counts in elements, never in bytes.

## One step, one element

You can watch the scaling happen:

```c run
#include <stdio.h>

int main(void) {
    int reading = 42;
    char unit = 'C';
    int *reading_ptr = &reading;
    char *unit_ptr = &unit;
    printf("int step:  %p then %p\n", (void *)reading_ptr, (void *)(reading_ptr + 1));
    printf("char step: %p then %p\n", (void *)unit_ptr, (void *)(unit_ptr + 1));
    return 0;
}
```

The exact addresses vary run to run, as ever, so compare within each line: the two addresses on the int line differ by exactly four, and on the char line by exactly one. The `+ 1` is identical in the source; the step is scaled by the size of the pointed-to type — 4 for `int`, 1 for `char`, 8 had these been `double *`. This is one more reason a pointer's type matters: the type sets the stride.

Stepping past a lone variable has nowhere meaningful to go, of course. The real question is when values would ever sit in a row, waiting to be stepped through.

## A row to walk on

C's feature for values-in-a-row is the array, and it gets a whole module of its own immediately after this one. This lesson borrows a single form on credit: `int temps[4] = {16, 21, 19, 24};` reserves space for four ints, guaranteed side by side in memory, holding those values in that order. `temps[0]` names the first of the four, and `&temps[0]` — ordinary address-of, nothing new — is where the row begins.

```c run
#include <stdio.h>

int main(void) {
    int temps[4] = {16, 21, 19, 24};
    int *cursor = &temps[0];
    printf("%d\n", *cursor);
    printf("%d\n", *(cursor + 1));
    printf("%d\n", *(cursor + 3));
    return 0;
}
```

```output
16
21
24
```

`cursor + 1` is the address one int past `cursor`, which in this row is where 21 lives; `cursor + 3` reaches the last element. The parentheses are not decoration. `*` binds tighter than `+`, so `*cursor + 1` means "the int at `cursor`, plus one" — 17, plain arithmetic on a value, no pointer motion at all. When dereference and pointer math mix, parenthesize the pointer math.

## Walking the row

Add a loop and the pointer becomes a moving cursor:

```c run
#include <stdio.h>

int main(void) {
    int temps[4] = {16, 21, 19, 24};
    int *cursor = &temps[0];
    int *end = &temps[0] + 4;
    int total = 0;
    while (cursor < end) {
        total += *cursor;
        cursor++;
    }
    printf("average: %d\n", total / 4);
    return 0;
}
```

```output
average: 20
```

`cursor++` is pointer arithmetic too — one element onward, four bytes here. `end` is aimed one position past the last element, and the loop runs while `cursor < end`; comparing two pointers with `<` is a defined operation when both point into the same row. Four passes collect 16, 21, 19, and 24; the total of 80 divides by 4 to the printed average of 20.

## One past the end, and not one more

`&temps[0] + 4` deserves a hard look. The row has elements 0 through 3, so that address holds no element at all — yet the loop depends on it. The standard's rule is precise: you may form a pointer one past the end of a row, and you may compare against it; both are legal, and loops like the one above are the reason. What you may not do is dereference it — there is no int there to read. Go further still, even just forming `&temps[0] + 5`, and you are outside the language's guarantees entirely. That boundary, and what happens to programs that cross it, is the next lesson's territory.

## The distance between two pointers

Subtraction is the other defined operation: two pointers into the same row subtract to the number of elements between them, not the number of bytes. Continuing from the averaging program's declarations:

```c
printf("count: %td\n", end - &temps[0]);
```

This prints `count: 4`. The result of pointer subtraction has its own type, `ptrdiff_t`, with `%td` as its placeholder — the same pattern as `size_t` and `%zu`. Subtracting pointers into two different rows, or into unrelated variables, is not a defined operation, however plausible the resulting number might look.

```quiz
{
  "question": "On this course's machines a `double` is 8 bytes. If `double *rate_ptr` holds address 6000 during some run, what is `rate_ptr + 1`?",
  "options": [
    "6001, because addresses count bytes and addition is ordinary arithmetic",
    "6008 — pointer addition moves in whole elements, and the element here is an 8-byte double",
    "6004, because pointer steps are always four bytes",
    "Whatever address the next declared variable happens to occupy"
  ],
  "answer": 1,
  "explain": "The compiler scales pointer addition by the size of the pointed-to type: an int pointer steps by 4, a double pointer by 8, a char pointer by 1. Nothing about other variables enters into it — the arithmetic is pure address plus stride."
}
```

```quiz
{
  "question": "With `int temps[4]`, what is the status of the expression `&temps[0] + 4`?",
  "options": [
    "It will not compile — the address is outside the row",
    "Forming it is already undefined behavior",
    "Legal to form and compare against, but dereferencing it is not allowed",
    "Fully legal, and dereferencing it reliably yields 0"
  ],
  "answer": 2,
  "explain": "C blesses exactly one position past the end: you may compute that pointer and compare with it, which is what makes `cursor < end` loops work. Reading through it is undefined behavior — no element lives there — and even forming a pointer two past the end forfeits the language's guarantees."
}
```

Arithmetic gives pointers reach, and reach is exactly what makes their failure modes spectacular. The next lesson, Pointer Pitfalls, names the classic ways pointers go wrong — and the habits that stop them going wrong in your code.
