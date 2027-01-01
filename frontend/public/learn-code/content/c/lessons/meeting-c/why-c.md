---
title: Why C
---

Press a key and a letter appears on your screen. Between those two events, a keyboard driver fires, an operating system decides which program should hear about it, and a text renderer paints the glyph — all inside a few milliseconds. Nearly every line of that machinery, on Windows, macOS, Linux, and the phone in your pocket, is written in C: a language designed in 1972, older than most of the people using it.

That is the case for learning C in one sentence: it is the language of the layer underneath. Dennis Ritchie built it at Bell Labs to write the Unix operating system in something more humane than raw processor instructions, and that origin fixed its character. C is small — you can hold the whole language in your head. It hides nothing — memory, addresses, and costs stay visible. And it compiles to nearly the exact instructions your processor executes. The language has been revised by a standards committee several times since 1972; this course targets the 2017 revision, called C17, with the widely used GCC compiler as its reference.

## What C looks like

Here is a complete C program that converts a temperature:

```c run
#include <stdio.h>

int main(void) {
    int fahrenheit = 68;
    int celsius = (fahrenheit - 32) * 5 / 9;
    printf("%d\n", celsius);
    return 0;
}
```

```output
20
```

You are not expected to parse this yet — the next three lessons take it apart piece by piece. But notice how much is legible anyway: something named `fahrenheit` is 68, arithmetic happens to it, a result gets printed. Notice also the ceremony: an `#include` line, a thing called `main`, braces, semicolons, a `return`. C makes you say more than most modern languages do, and every required word turns out to mean something specific.

Samples in this course that carry a run affordance link to Compiler Explorer, an online workbench at godbolt.org that compiles and runs C in your browser. You will not install anything until the next lesson.

## Close to the metal

A claim like "close to the machine" deserves evidence. Here is a single C function on its own, outside any program:

```c
int double_price(int price) {
    return price * 2;
}
```

Ask GCC to compile it for a 64-bit Intel processor with optimization on, and the entire result is:

```asm
double_price:
        lea     eax, [rdi+rdi]
        ret
```

Two instructions. The first computes price plus price into the register where return values travel; the second hands control back to the caller. There is no interpreter reading your source while the program runs, no virtual machine, no garbage collector pausing everything to tidy memory. What you wrote is, almost literally, what the processor executes. That is why C dominates wherever cost and timing must be predictable: operating system kernels, device firmware, databases, game engines — and the interpreters of friendlier languages, since the standard Python interpreter is itself a C program.

## The bargain

The price of that control is that nothing protects you. C will not check whether you ran off the end of a list, will not reclaim memory you forgot about, and will rarely stop you from doing something absurd — it assumes you meant it. Later modules name these hazards precisely and teach the discipline that keeps them contained. The course blurb told you this material rewards a slower pace; this is why.

The bargain is also why C repays study even if you never write it for a living. Every mainstream language — Python, JavaScript, Java, Go — is in some way a reaction to C, spending processor time to automate what C makes you do by hand. Once you have managed memory yourself, you will understand what those languages are doing for you, what it costs, and why certain bugs in any language smell the way they do.

::: note
C and C++ are different languages. C++ grew out of C in the 1980s and became something far larger. The two get named in one breath, but this course teaches C proper — which will also make C++ easier if you ever want it.
:::

```quiz
{
  "question": "Why is C still the language beneath operating systems and device firmware, half a century on?",
  "options": [
    "It compiles to predictable machine instructions, with no interpreter or garbage collector running alongside the program",
    "It is easier to write correctly than newer languages",
    "Programs written in C cannot crash the way interpreted programs can",
    "The language has never changed, so old code never needs revisiting"
  ],
  "answer": 0,
  "explain": "C's value at the bottom of the stack is predictability: what you write maps almost directly onto processor instructions, with no runtime machinery in between. It is not easier — it hands you responsibilities other languages automate — it crashes as readily as anything, and the standard has been revised repeatedly, most recently for this course's target, C17."
}
```

C is compiled, which means nothing happens until a tool turns your text into machine instructions. Getting that tool working — and seeing what it actually does on the way — is the business of the next lesson, Compilers and Toolchains.
