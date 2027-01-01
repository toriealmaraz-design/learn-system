---
title: Pointers as Parameters
---

The Functions module was blunt about what happens at a call: argument values are copied, and the parameters are new variables holding those copies. It is a clean rule with a visible cost — no function, however well-intentioned, can change a variable owned by its caller. Or so it appears. Try to write one and you can watch the rule push back.

## A swap that swaps nothing

Two variables hold a day and a month that were typed in the wrong order. A function to swap two ints looks easy:

```c run
#include <stdio.h>

void swap(int first, int second) {
    int held = first;
    first = second;
    second = held;
    printf("inside swap: first=%d second=%d\n", first, second);
}

int main(void) {
    int day = 14;
    int month = 7;
    swap(day, month);
    printf("after swap: day=%d month=%d\n", day, month);
    return 0;
}
```

```output
inside swap: first=7 second=14
after swap: day=14 month=7
```

Inside `swap`, the exchange works flawlessly — `first` and `second` really do trade values, as the inner line shows. But they were copies: new variables in swap's own patch of memory, initialized from `day` and `month` and destroyed when the function returned. The originals in `main` never felt a thing. This is not a bug in the function; it is pass-by-value doing exactly what it promises.

## Pass the place, not the value

The fix is the last two lessons combined. If `swap` cannot receive the caller's variables, it can receive their addresses:

```c run
#include <stdio.h>

void swap(int *first, int *second) {
    int held = *first;
    *first = *second;
    *second = held;
}

int main(void) {
    int day = 14;
    int month = 7;
    swap(&day, &month);
    printf("day=%d month=%d\n", day, month);
    return 0;
}
```

```output
day=7 month=14
```

The parameters are now `int *` — pointers — and the call site changed to match: `swap(&day, &month)` hands over addresses. Copying still happens; C never stops passing by value. But what gets copied now is each address, and a copy of an address leads to the same place as the original, the way a photocopied map still finds the same house. Inside the function every access is a dereference: `*first` is `main`'s `day` itself, not a copy of it, so the exchange lands where it matters. The output confirms it — 7 and 14 have traded owners.

There is a bonus for whoever reads the calling code later: `swap(&day, &month)` announces at the call site that those variables may change, while a plain `swap(day, month)` guarantees they cannot.

::: tip
When a C function's parameter is a pointer, read the signature as a warning label: whatever sits at that address may be written to. Library documentation leans on this signal constantly, and so should your own code.
:::

## More than one result

A `return` statement delivers exactly one value. When a function has two things to say, the pointer pattern extends naturally: the caller provides one address per result, and the function writes its answers through them. Parameters used this way are called out-parameters.

```c run
#include <stdio.h>

void split_minutes(int total, int *hours, int *minutes) {
    *hours = total / 60;
    *minutes = total % 60;
}

int main(void) {
    int hours = 0;
    int minutes = 0;
    split_minutes(200, &hours, &minutes);
    printf("%d h %d min\n", hours, minutes);
    return 0;
}
```

```output
3 h 20 min
```

`split_minutes` computes both parts of 200 minutes — `/` and `%` doing their usual integer work — and stores each through the address it was given. `main` supplies ordinary variables and finds them filled in after the call.

And with that, `scanf` stands fully demystified. `scanf("%d", &age)` is an out-parameter function: it converts the text you type and writes the result through the address you supply. That is why it always demanded the `&` that `printf` never needed — printing uses a value, filling requires a place.

```quiz
{
  "question": "A colleague writes `void raise(int salary) { salary = salary + 500; }` and calls `raise(pay);`. Why is `pay` unchanged afterwards?",
  "options": [
    "C copied `pay`'s value into `salary`; the function changed the copy, which vanished at return",
    "The function lacks a `return` statement, so its change was discarded in transit",
    "Functions may read their parameters but assigning to a parameter is not allowed",
    "`pay` belongs to `main`, and no function can ever affect another function's variable"
  ],
  "answer": 0,
  "explain": "Pass-by-value means `salary` is a separate variable that briefly held the same number. Assigning to a parameter is perfectly legal — it just alters the copy. And functions certainly can affect the caller's variables: hand them an address and dereference it, as this lesson's `swap` does."
}
```

```quiz
{
  "question": "Which version actually lets `raise` change the caller's variable?",
  "options": [
    "`void raise(int *salary)` with `*salary = *salary + 500;`, called as `raise(&pay);`",
    "`void raise(int salary)` called as `raise(&pay);` — the `&` at the call site is enough",
    "`int raise(int salary)` — returning the new value updates `pay` automatically"
  ],
  "answer": 0,
  "explain": "Both ends must agree: the parameter must be a pointer, and the caller must pass an address. Passing `&pay` to a plain `int` parameter draws a compiler warning and changes nothing. Returning a value works only if the caller assigns it — `pay = raise(pay);` — which is a fine pattern, but nothing automatic."
}
```

Every pointer so far has aimed at a single variable and stayed put. The next lesson sets one moving — down a row of values, one element at a time. That is Pointer Arithmetic.
