---
title: Arrays
---

A weather station takes a temperature reading every hour. After one day it holds twenty-four numbers, and with the tools you have so far, storing them means declaring `reading1` through `reading24` and repeating every line that touches them twenty-four times. Programs deal in collections constantly — samples, scores, pixels, bytes — and no language survives without a way to say "give me fifty of these."

C's answer is the array: one name for a block of same-typed elements sitting side by side in memory.

## Declaring and indexing

An array declaration states the element type, a name, and the element count in square brackets:

```c
int scores[4];
```

This reserves room for four `int`s, packed contiguously — on a typical machine, sixteen consecutive bytes with nothing between them. You reach individual elements by index, and indexes start at zero: the first element is `scores[0]`, the last is `scores[3]`. An indexed element behaves exactly like a plain variable — you can read it, assign to it, take its address.

```c run
#include <stdio.h>

int main(void)
{
    int scores[4] = {88, 92, 75, 96};
    scores[2] = 81;
    printf("first: %d\n", scores[0]);
    printf("third: %d\n", scores[2]);
    return 0;
}
```

```output
first: 88
third: 81
```

The braces are an initializer list: values assigned to elements in order, starting at index 0. The assignment `scores[2] = 81` then overwrites the third element, which is why the second line prints 81 and not 75.

## What initializers do with silence

You don't have to supply every value, and sometimes you don't have to supply the count:

```c
int forecast[7] = {31, 29, 30};
int tally[100] = {0};
int primes[] = {2, 3, 5, 7, 11};
```

These are fragments, not a full program, but each line shows a rule worth memorizing. When an initializer lists fewer values than the array holds, the remaining elements become zero — so `forecast[3]` through `forecast[6]` are 0, not garbage. That makes `= {0}` the standard idiom for a fully zeroed array: one explicit zero, ninety-nine implied ones. And when you leave the brackets empty, the compiler counts the initializer for you — `primes` has exactly five elements.

Leave the initializer off entirely, though, and a local array is like any local variable: it holds whatever bytes happened to be in that memory. Reading it before writing it is a bug.

## Letting the compiler count

Loops and arrays were made for each other, and the loop needs to know where to stop. You could repeat the magic number 5, but the compiler already knows the answer:

```c run
#include <stdio.h>

int main(void)
{
    double readings[] = {19.5, 20.1, 21.4, 22.0, 21.6};
    size_t count = sizeof readings / sizeof readings[0];
    double total = 0.0;
    for (size_t i = 0; i < count; i++) {
        total += readings[i];
    }
    printf("%zu readings, average %.2f\n", count, total / count);
    return 0;
}
```

```output
5 readings, average 20.92
```

`sizeof readings` is the whole array in bytes — forty here, five `double`s of eight bytes each. `sizeof readings[0]` is one element — eight. Divide and you get the element count, computed at compile time, immune to you adding a sixth reading and forgetting to update a constant. `sizeof` produces a value of type `size_t`, the unsigned integer type C uses for sizes and counts, which is why the loop counter is `size_t` too and why the count prints with `%zu`.

## The guardrail that isn't there

Here is the part C is notorious for. Valid indexes for `scores` run from 0 to 3, and the compiler will happily accept index 4:

```c
int scores[4] = {88, 92, 75, 96};
printf("%d\n", scores[4]);
```

This fragment compiles without complaint and reads whatever bytes live just past the end of the array. That is undefined behavior — the same beast you met in Pointer Pitfalls. It might print junk, it might crash, it might behave perfectly until the day it doesn't. C checks nothing at the boundary; the loop condition `i < count` is doing genuine safety work, not ceremony.

::: warn
The classic slip is writing `<=` in a loop over an array: `for (size_t i = 0; i <= count; i++)` visits one element past the end. Off-by-one errors on array bounds are probably the most common C bug in existence, and the compiler will not save you from this one.
:::

```quiz
{
  "question": "Given `int laps[6];`, which index refers to the last element?",
  "options": [
    "`laps[6]`",
    "`laps[5]`",
    "`laps[7]`",
    "It depends on how many values you stored"
  ],
  "answer": 1,
  "explain": "Indexes start at zero, so six elements occupy indexes 0 through 5. `laps[6]` names the memory just past the end — reading or writing it is undefined behavior, and the compiler won't stop you."
}
```

```quiz
{
  "question": "What does `sizeof readings / sizeof readings[0]` compute?",
  "options": [
    "The size of the array in bytes",
    "The number of elements in the array",
    "The value stored in the first element",
    "The index of the last element"
  ],
  "answer": 1,
  "explain": "Whole array in bytes divided by one element in bytes gives the element count. It's computed by the compiler, so it stays correct when the initializer grows — unlike a hand-written constant."
}
```

The array name itself is hiding something. Use it in almost any expression and it quietly turns into a pointer to the first element — which is why everything you learned about pointer arithmetic is about to pay off, in Arrays and Pointers.
