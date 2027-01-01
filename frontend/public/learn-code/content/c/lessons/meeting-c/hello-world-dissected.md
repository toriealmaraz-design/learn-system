---
title: Hello, World — Dissected
---

In the last lesson you compiled a program on faith. That debt now comes due, because C has no filler: every character in the classic program is load-bearing, and once you can say what each one does, you understand more about C than the line count suggests.

Here it is again, whole:

```c run
#include <stdio.h>

int main(void) {
    printf("Hello, World\n");
    return 0;
}
```

```output
Hello, World
```

## The include line

`#include <stdio.h>` begins with `#`, which marks it as an instruction to the preprocessor — the first of the four stages from the previous lesson. It pastes in the contents of `stdio.h`, a header file holding declarations for the standard input/output part of the C library. Declarations, not working code: a declaration states what `printf` is called, what it accepts, and what it hands back, so the compiler can check your calls make sense. The compiled body of `printf` arrives later, at link time. Delete this line and GCC objects with `implicit declaration of function 'printf'` — its way of saying "you called something I was never introduced to". The angle brackets mean "a system header — look in the standard places", as opposed to headers you will eventually write yourself.

## int main(void)

`main` is a function: a named block of code that can be asked to run. Every C program defines exactly one function with this exact name, because it is the agreed entry point — when you execute the program, the operating system calls `main`, and when `main` finishes, the program ends. The `int` in front declares that `main` hands back an integer when it's done; the `(void)` declares that it takes no input. Both halves of that signature get honest work later in the course — the input half when you meet command-line arguments.

The braces `{` and `}` bound the function's body. Inside are statements, each terminated by a semicolon. C mostly ignores spacing and line breaks; semicolons and braces are what mark the structure. Delete the semicolon after the `printf` line and GCC answers `error: expected ';' before 'return'` — and unlike a warning, an error stops the build cold: no executable until you fix it.

## The printf call

`printf("Hello, World\n");` calls the function `printf` — the name is short for *print formatted*, and the *formatted* part earns its keep two lessons from now. You hand it one value: the string literal `"Hello, World\n"`, a piece of text bounded by double quotes. The `\n` at the end is an escape sequence — two typed characters standing in for one that's awkward to type: the newline. There are others:

```c run
#include <stdio.h>

int main(void) {
    printf("cost\tquantity\n");
    printf("first shelf\nsecond shelf\n");
    printf("label: \"fragile\"\n");
    return 0;
}
```

```output
cost	quantity
first shelf
second shelf
label: "fragile"
```

`\t` is a tab, `\"` puts a literal double quote inside a string where a bare `"` would end it, and `\\` produces one backslash. Look at the middle call: one `printf`, two lines of output, because the string carries a `\n` in the middle. The general rule is stricter than it first appears — `printf` emits exactly what you give it and nothing more. No newline is ever added on your behalf; forget the `\n` and the next piece of output lands glued to this one.

## return 0

`main` returns an integer — but to whom? To whatever launched the program: your shell, a build script, another program. This number is the exit status, and the convention is universal: zero means success, any other value is a failure code the launcher can inspect. Your shell keeps the most recent one, and will show it if you ask:

```bash
./hello
echo $?
```

```output
Hello, World
0
```

`echo $?` prints the exit status of the last command. Invisible in casual use, this number is load-bearing in automation — scripts and build systems decide what to do next based on which integer your `main` returned.

::: note
Compiler Explorer reports the same number: the line reading `Program returned: 0` beneath your output is your `return 0` arriving at its destination.
:::

## Comments

One last piece of syntax belongs at this level, missing from Hello, World only because the program is too small to need it. Since comments are the actual topic of this section, this sample — alone in the course — gets to contain some:

```c
#include <stdio.h>

int main(void) {
    // send the greeting to standard output
    printf("Hello, World\n");
    /* the zero below tells whoever launched the program
       that everything went fine */
    return 0;
}
```

`//` starts a comment that runs to the end of the line; `/*` and `*/` bracket a comment that may span several. Comments are stripped out early in translation — the compiler never sees them. They exist for human readers, which is why this course keeps its samples comment-free and does the explaining in the prose around them: the code stays honest about what the machine actually receives.

```quiz
{
  "question": "What does `#include <stdio.h>` actually add to your program?",
  "options": [
    "The machine code of printf, copied into your executable",
    "Declarations describing printf and its relatives, so the compiler can check your calls",
    "A running input/output service that starts before main",
    "Nothing — it is a comment for human readers"
  ],
  "answer": 1,
  "explain": "Headers carry declarations — the names and shapes of library functions — not their working code. The compiler uses them to verify your calls; the linker supplies the real machine code from the C standard library afterwards."
}
```

```quiz
{
  "question": "What does `return 0` at the end of main do?",
  "options": [
    "Prints 0 as the program's final output",
    "Ends the program and reports success to whatever launched it",
    "Sends execution back to the first line of main",
    "Nothing — it is tradition, and the compiler discards it"
  ],
  "answer": 1,
  "explain": "The value main returns becomes the program's exit status, delivered to the shell or script that ran it. Zero means success by convention; nonzero values are failure codes. Nothing is printed — `echo $?` reveals the number only because you asked the shell for it."
}
```

A program that can only recite fixed text is a greeting card. Real programs hold values and work on them, which is where the next lesson, Variables and Types, begins.
