---
title: What Python Is
---

Somewhere on your computer there is a chore. Three hundred vacation photos that need renaming, a spreadsheet that needs the same seven edits every Monday, a folder of invoices that each need one page extracted. A computer could do any of these in under a second, without complaint and without a single slip — but only if you can describe the job in a language it accepts. English is out: too ambiguous, and the machine takes everything literally. Programming languages exist to close that gap, and Python is the one this course teaches, chosen because it demands the least ceremony before it starts paying you back.

## A language written for readers

A program begins as source code: plain text, typed by you, describing what should happen. Every programming language has rules for that text, and the rules differ enormously in how much they make you say. Here is a complete program in C — an older, famous language that much of your operating system is written in — whose entire job is to display one sentence:

```c
#include <stdio.h>

int main(void) {
    printf("The oven is ready\n");
    return 0;
}
```

Here is the same program in Python:

```python
print("The oven is ready")
```

Both work. The difference is everything you had to write before getting to the point. Python was designed in the late 1980s by Guido van Rossum, a Dutch programmer, on a bet that code is read far more often than it is written — by teammates, by strangers, and mostly by you, six months later, wondering what you meant. So the language optimizes for the reader. Thirty-odd years later, that looks like one of the better bets in computing.

## The interpreter

Text does nothing by itself. Your computer's processor understands only machine code — numeric instructions far below anything a person would enjoy writing. Something has to bridge from your text to that.

Python's bridge is the interpreter: a program that reads your source code and performs it, top to bottom, the moment you ask. You write the instructions; the interpreter carries them out. When people say "install Python" or "run Python", they mean this program — the word names both the language and the software that executes it.

Here is a real Python program, three lines long, that converts a temperature:

```python run
fahrenheit = 68
celsius = (fahrenheit - 32) * 5 / 9
print(celsius)
```

```output
20.0
```

You aren't expected to understand its parts yet; the next four lessons teach every one of them. But notice how much you can read anyway: something named `fahrenheit` is 68, arithmetic happens to it, a result gets displayed. That near-readability is the promise of the language, and it holds up even in programs a hundred thousand lines long.

Samples in this course that carry a run affordance link to an online Python environment, so you can execute this one from your browser right now, before you've installed anything.

::: deep
Some languages, C among them, are compiled: a separate step translates the whole program into machine code ahead of time, and you run the translated result. Python translates as it goes instead. The rough trade: compiled programs usually run faster, while interpreted ones let you write, run, and revise with almost nothing between thought and result. For learning — and for a large share of professional work — the second half of that trade wins.
:::

## What it's for

The qualities that make Python kind to beginners also make it useful to people who never intend to become software engineers, which is why it turns up everywhere. It runs web sites, cleans and analyzes scientific data, drives most machine-learning research, and — closest to this lesson's opening — automates small chores, the renaming-three-hundred-photos class of problem. It has ranked among the world's most used languages for years, and it is probably the most common first language on the planet.

One more fact, because you'll wonder eventually: the name comes from Monty Python's Flying Circus, not the snake. Van Rossum was a fan, and the official documentation has been quietly slipping in sketch references ever since.

```quiz
{
  "question": "What does the Python interpreter do?",
  "options": [
    "Translates your whole program into machine code ahead of time, producing a file you run later",
    "Reads your source code and carries it out, top to bottom, when you ask",
    "Checks your code for mistakes but leaves the running to the processor"
  ],
  "answer": 1,
  "explain": "Ahead-of-time translation describes a compiler, which is how languages like C work. Python's interpreter reads your text and performs it directly — that directness is what keeps the write-run-revise loop so short."
}
```

The first step toward writing Python of your own is getting the interpreter onto your machine — which is exactly the business of the next lesson, Installing Python.
