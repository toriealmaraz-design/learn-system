---
title: Compilers and Toolchains
---

A C source file is plain text. Your processor executes only machine code — numeric instruction patterns meaning load, add, compare, jump. Between the two stands the compiler, and unlike an interpreter it does its work once, ahead of time: you hand it your text, it hands you back an executable file, and the text plays no further part. This lesson runs that translation once at full speed, then slows the film down, because the single command you type is actually four tools in a trench coat.

## One command

Put this in a file called `hello.c`, using any plain text editor:

```c run
#include <stdio.h>

int main(void) {
    printf("It compiles.\n");
    return 0;
}
```

Open a terminal in the folder that holds the file and hand it to GCC:

```bash
gcc hello.c
./a.out
```

```output
It compiles.
```

The first command reads your source and writes a new file, `a.out` — the executable. The name is a fossil, short for "assembler output", and you can pick a better one with the `-o` flag: `gcc -o hello hello.c`, then `./hello` to run it. The `./` tells the shell to run the program from the current folder rather than search the system for it.

One fact worth absorbing early: the executable and the source are now separate objects, related only by history. Edit `hello.c` all you like — `./hello` keeps running the old machine code until you compile again. Half of all beginner confusion in compiled languages is staring at a change that "doesn't work" because it was never recompiled.

## Four jobs in one command

`gcc` is really a driver that runs four tools in sequence, and you can ask for each stage separately:

```bash
gcc -E hello.c -o hello.i
gcc -S hello.i -o hello.s
gcc -c hello.s -o hello.o
gcc hello.o -o hello
```

The **preprocessor** (`-E`) obeys the lines that start with `#`. `#include <stdio.h>` means "paste in the file stdio.h", which holds the declarations of the standard input/output library — so `hello.i` is your six-line program swollen by hundreds of lines. The result is called a translation unit: everything the compiler will actually see.

The **compiler proper** (`-S`) translates C into assembly language — `hello.s` is readable text naming processor instructions, the same kind you saw in Why C.

The **assembler** (`-c`) turns assembly into an object file, `hello.o`. This is genuine machine code, but incomplete: the call to `printf` is a note saying "patch in the real address of printf once somebody finds it".

The **linker** resolves those notes. The compiled body of `printf` ships with your system in the C standard library; the linker stitches your object file and the library together into a runnable whole. This split explains two error families you will meet for years: complaints about something *undeclared* come from the compiler, which is missing a declaration the preprocessor should have pasted in; complaints about an *undefined reference* come from the linker, which found the call but never found the code.

## Warnings are free code review

Some programs are legal C and still wrong, and GCC stays quiet about many of them unless you ask. Always ask. The full invocation this course assumes is `gcc -Wall -Wextra -std=c17 -o hello hello.c`: the first two flags switch on the standard bundles of warnings, and `-std=c17` pins the language revision this course targets. Here is a broken program — read it, but don't run it, because its behavior is undefined, a term a later lesson will make precise and alarming:

```c
#include <stdio.h>

int main(void) {
    printf("Sold %d tickets\n");
    return 0;
}
```

`%d` promises `printf` that a number follows, and none does, so the program would print whatever garbage sits where the missing value should have been. Compiled plainly, GCC says nothing and hands you the executable. With warnings on, it says this:

```text
hello.c: In function 'main':
hello.c:4:18: warning: format '%d' expects a matching 'int' argument [-Wformat=]
```

The wording shifts a little between versions, but the anatomy holds: file, line, column, the problem, and the flag that found it. A warning still produces an executable — which is exactly why people learn to ignore them, and exactly why you shouldn't.

::: tip
Make `-Wall -Wextra -std=c17` muscle memory now, while your programs are small. Every sample in this course that isn't deliberately broken compiles silently under those flags, and yours should too.
:::

## Getting a toolchain of your own

A toolchain is the whole toolset — preprocessor, compiler, assembler, linker, and the standard library. On Linux, it's one package away: `sudo apt install build-essential` on Debian or Ubuntu, `sudo dnf install gcc` on Fedora. On macOS, run `xcode-select --install`; you get Clang, a different compiler that accepts the same commands — on a Mac, typing `gcc` actually runs Clang, and everything in this course works unchanged. On Windows, the smoothest route is WSL, the Windows Subsystem for Linux, and then the Linux instructions; the native alternative is MSYS2 from msys2.org, which packages a Windows build of GCC.

And if none of that suits you today, the run links on samples open Compiler Explorer in your browser, which is a perfectly good home for these early modules.

```quiz
{
  "question": "The machine code for `printf` is not in `hello.c` or anything you wrote. Which stage brings it into your executable?",
  "options": [
    "The preprocessor, when it pastes in stdio.h",
    "The compiler, which generates it from the declaration",
    "The linker, which joins your object file with the C standard library",
    "The assembler, which downloads it from the system"
  ],
  "answer": 2,
  "explain": "stdio.h contains only declarations — promises about what printf looks like, so your calls can be checked. The working machine code lives precompiled in the C standard library, and the linker patches your call to point at it. That is why a missing header gives a compiler error, while a missing library gives an 'undefined reference' from the linker."
}
```

```quiz
{
  "question": "Your program compiles with two warnings but GCC still produces an executable that runs. What should you do?",
  "options": [
    "Nothing — if it were a real problem, the compiler would have refused to build it",
    "Read and fix each warning; they usually point at genuine bugs the language happens to permit",
    "Recompile without `-Wall` so the output is clean",
    "Rename the file, since warnings attach to the filename"
  ],
  "answer": 1,
  "explain": "Errors are for C the compiler cannot translate; warnings are for C it can translate but has good reason to distrust — like a format specifier with no matching argument. The executable exists, and it is quite possibly wrong. Silencing the messenger with fewer flags leaves the bug in place."
}
```

You now own a working toolchain and a six-line program you took mostly on faith. The next lesson, Hello, World — Dissected, pays off that debt: every character of the classic program, explained.
