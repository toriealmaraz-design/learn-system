---
title: Variables and Types
---

Hello, World can only say the one thing it was born knowing. A useful program holds values — a price, a count, a sensor reading — and works on them. In C, holding a value means claiming a small, fixed-size piece of the computer's memory and giving it a name. That named claim is a variable, and the size and meaning of the claim are set by its type.

## Declaring a variable

A declaration names the type, then the variable, then optionally its starting value:

```c run
#include <stdio.h>

int main(void) {
    int bikes_sold = 41;
    int price_euros = 799;
    int revenue = bikes_sold * price_euros;
    printf("%d\n", revenue);
    return 0;
}
```

```output
32759
```

`int` is the integer type: whole numbers, positive or negative. Once declared, a variable's type is fixed for life — C is statically typed, and nothing can turn `bikes_sold` into text later. You can give it a new value with plain assignment, `bikes_sold = 44;`, but the type never appears again; writing `int` a second time would be an attempt to declare a second variable with the same name, which the compiler rejects.

The `%d` inside the printf string is a placeholder meaning "format an int here", filled in by the next argument. The whole placeholder family is the next lesson's subject; this lesson borrows four of them — `%d`, `%f`, `%c`, and `%zu` — on credit.

## A type is a size and an interpretation

The type tells the compiler how many bytes of memory to reserve and how to read the bits stored there. C will tell you the sizes itself, through the `sizeof` operator:

```c run
#include <stdio.h>

int main(void) {
    printf("%zu\n", sizeof(int));
    printf("%zu\n", sizeof(double));
    printf("%zu\n", sizeof(char));
    return 0;
}
```

```output
4
8
1
```

`sizeof` produces a value of type `size_t` — an unsigned type the standard library uses for sizes and counts — and `%zu` is its placeholder. The numbers shown are what you will see on Compiler Explorer's 64-bit machines and almost any modern desktop: a 4-byte `int`, an 8-byte `double`, and `char`, which is one byte by definition, everywhere. The C standard fixes minimum ranges rather than exact sizes, so on other hardware `int` may differ. A 4-byte `int` spans roughly −2.1 billion to +2.1 billion; arithmetic that leaves that range does not fail gracefully, and a lesson near the end of the course, on undefined behavior, explains just how ungracefully.

::: deep
Why leave sizes loose? Because C runs on everything from microwave controllers to supercomputers, and the standard lets each platform pick sizes the hardware handles fast. The guarantees are minimums: `int` must span at least ±32,767, which is why it once was — and on small embedded chips still is — 2 bytes.
:::

## double: numbers with a fractional part

Integers cannot hold 6.5. For measurements, C's workhorse is `double`, a floating-point type:

```c run
#include <stdio.h>

int main(void) {
    double tank_liters = 52.5;
    double per_100km = 8.0;
    double range_km = tank_liters / per_100km * 100;
    printf("%f\n", range_km);
    int whole_km = range_km;
    printf("%d\n", whole_km);
    return 0;
}
```

```output
656.250000
656
```

`%f` is the placeholder for a `double`, and it prints six decimal places unless told otherwise — telling it otherwise is part of the next lesson. The second half of the sample shows something more important: assigning a `double` to an `int` is legal, silent, and lossy. C truncates toward zero — the fraction is simply discarded, with no rounding — so `whole_km` receives 656. The conversion is a defined, deliberate feature; the burden of meaning it is on you.

## char: one character

A `char` holds a single character, written between single quotes — double quotes are for strings, a different thing entirely and a later module's subject:

```c run
#include <stdio.h>

int main(void) {
    char grade = 'B';
    printf("%c\n", grade);
    printf("%d\n", grade);
    return 0;
}
```

```output
B
66
```

The second line gives the type away: a `char` is honestly a one-byte integer holding the character's numeric code — 66 is the ASCII code for `B`. `%c` renders the number as a character; `%d` shows the number itself. Two views of the same byte.

## What C refuses to do for you

Declare a variable without a value — `int attempts;` — and C does not helpfully fill it with zero. The variable holds whatever bits that patch of memory last contained: garbage, different from run to run.

::: warn
Reading an uninitialized variable is a classic C bug: the program may pass every test on your machine and misbehave on another, because the garbage happened to differ. GCC with `-Wall` catches many cases, but not all. Give every variable a value at its declaration until you have a reason not to.
:::

What C will do is hold you to a promise. Put `const` before the type and the variable becomes read-only after its initialization:

```c run
#include <stdio.h>

int main(void) {
    const double vat_rate = 0.19;
    double net_price = 240.0;
    printf("%f\n", net_price * vat_rate);
    return 0;
}
```

```output
45.600000
```

Try adding `vat_rate = 0.21;` afterwards and the build stops with `error: assignment of read-only variable 'vat_rate'`. Use `const` for anything that should never change; it turns a category of silent mistakes into loud compile-time errors.

```quiz
{
  "question": "After `int weeks = 7.9;`, what does `weeks` hold?",
  "options": [
    "8, because C rounds to the nearest whole number",
    "7, because conversion to int discards the fractional part",
    "7.9, with the type quietly changed to double",
    "Nothing — the program fails to compile"
  ],
  "answer": 1,
  "explain": "Converting a floating-point value to an integer truncates toward zero: the fraction is dropped, never rounded. The assignment is legal C and, under plain `-Wall -Wextra`, compiles without complaint — which is exactly why it is worth knowing."
}
```

```quiz
{
  "question": "You declare `int retries;` inside main and print it without ever assigning to it. What does C guarantee about the value?",
  "options": [
    "It is 0, since numeric variables start at zero",
    "Nothing at all — it holds whatever bits that memory happened to contain",
    "The program will not compile until every variable is assigned",
    "It is -1, the marker for missing values"
  ],
  "answer": 1,
  "explain": "Zero-filling is a service other languages perform and C deliberately skips. An uninitialized local variable holds leftover garbage, and reading it is a bug that may hide for years. The compiler will often warn under `-Wall`, but it is not required to refuse the program."
}
```

You can now store integers, doubles, and characters — and print them only through placeholders taken on credit. The next lesson, printf and scanf, pays that credit off and adds the reverse direction: reading values in.
