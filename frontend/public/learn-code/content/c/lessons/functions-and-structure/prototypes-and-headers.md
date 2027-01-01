---
title: Prototypes and Headers
---

Every function in the last lesson sat above `main`, and the lesson closed by saying that ordering was mandatory. In a five-function file you can live with it — helpers first, `main` last, read the file bottom-up. But it fights the way programs want to be read: `main` is the table of contents and belongs at the top. And it leaves a mystery you've been stepping over since your first program: you call `printf` constantly, and its definition appears nowhere in your file. Why does the compiler allow that?

## The compiler reads once, top to bottom

Move a function below `main` and watch what happens. This program does not compile:

```c
#include <stdio.h>

int main(void)
{
    printf("%.1f\n", to_fahrenheit(21.0));
    return 0;
}

double to_fahrenheit(double celsius)
{
    return celsius * 9.0 / 5.0 + 32.0;
}
```

gcc stops at the call with `error: implicit declaration of function 'to_fahrenheit'`. Older gcc versions merely warn and then guess the missing details — assuming, among other things, that the function returns `int` — which is worse: a program built on a wrong guess that compiles anyway. The complaint is fair, either way. The compiler processes a file once, top to bottom, and when it reaches `to_fahrenheit(21.0)` it must generate that call right then: how many arguments, of what types, returning what? It will not read ahead to find out.

## The prototype: a promise in advance

You don't have to move the definition. You have to state the function's shape in advance, with a prototype — the definition's first line, ended with a semicolon instead of a body:

```c run
#include <stdio.h>

double to_fahrenheit(double celsius);

int main(void)
{
    printf("%.1f\n", to_fahrenheit(21.0));
    printf("%.1f\n", to_fahrenheit(-40.0));
    return 0;
}

double to_fahrenheit(double celsius)
{
    return celsius * 9.0 / 5.0 + 32.0;
}
```

```output
69.8
-40.0
```

The line above `main` declares the function: its name, its parameter types, its return type. That's everything a call site needs to be checked and compiled. The body can now live anywhere — below `main`, or, as you'll see shortly, in a different file entirely — because connecting the call to the body is the linker's job, at the link stage you met in Compilers and Toolchains. (And yes: minus forty is where the two temperature scales agree, a fact you can now verify with one function call.)

The vocabulary matters, because C uses it precisely. A **declaration** states that something exists and what shape it has. A **definition** also supplies the substance — for a function, the body. You may declare a function as many times as you like; you must define it exactly once.

Parameter names in a prototype are optional: `double to_fahrenheit(double);` compiles identically. Keep the names anyway. A prototype doubles as documentation, and `(double celsius)` tells a reader something `(double)` doesn't.

## You've been using prototypes all along

This is what `#include <stdio.h>` has been doing for you since your first program. `stdio.h` is a file full of prototypes for the standard input and output functions — `printf`, `scanf`, and dozens of others. Including it pastes those declarations into your file, and from then on the compiler can check every `printf` call you write. The compiled body of `printf` is not in that file; it lives in the C library, which the linker attaches at the end.

A header of your own is nothing grander. Collect some related prototypes in a file:

```c
double to_fahrenheit(double celsius);
double to_celsius(double fahrenheit);
double dew_point(double temp_c, double humidity);
```

Any file that needs these functions includes the header; the definitions live elsewhere, written once. Later in this module you'll split a program across files and build exactly such a header.

::: note
In C17, empty parentheses in a declaration — `int roll_die();` — mean "takes unspecified arguments", a fossil from 1970s C that switches off argument checking. Write `int roll_die(void)` when you mean "takes nothing". C23 finally makes the two spellings equivalent, but you can't count on that yet.
:::

```quiz
{
  "question": "You call `printf` in every program without ever defining it. Why does the compiler accept the call?",
  "options": [
    "`#include <stdio.h>` pastes printf's compiled machine code into your program",
    "`printf` is a keyword built into the C language itself",
    "`#include <stdio.h>` pastes in a prototype for `printf`; the compiled body is attached later, by the linker",
    "The compiler recognizes well-known function names and trusts them"
  ],
  "answer": 2,
  "explain": "stdio.h is mostly declarations. A prototype is all the compiler needs to check and compile your call; the linker later connects the call to the C library, where printf's body actually lives. Nothing about printf is baked into the language — it's an ordinary function."
}
```

```quiz
{
  "question": "What's the difference between declaring a function and defining it?",
  "options": [
    "They're two words for the same thing",
    "A declaration states the name and types; a definition also supplies the body — declare as often as you like, define exactly once",
    "A declaration supplies the body; a definition states the types",
    "Declarations may only appear inside header files"
  ],
  "answer": 1,
  "explain": "A prototype (a declaration) is a promise about shape; the definition delivers the body. Repeating a declaration is harmless, which is why every file can include the same header — but the program must contain exactly one definition. Declarations can appear anywhere, headers are just the convenient place."
}
```

A prototype describes a function from the outside. The next lesson turns inward — where a name is visible, and how long the value behind it survives. That's Scope and Lifetime.
