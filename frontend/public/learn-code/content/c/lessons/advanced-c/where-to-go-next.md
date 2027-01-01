---
title: Where to Go Next
---

Thirty-odd lessons ago, `int main(void)` was a row of hieroglyphics you took on faith. Here is a fair test of the distance covered — the core type of a small task-queue library, the kind of C you meet in real codebases:

```c
typedef struct task {
    char *name;
    void (*run)(struct task *self);
    struct task *next;
} task;
```

Read it slowly. A struct that points to its own type — the linked-list spine you built by hand. A `char *` name that somebody `malloc`'d and somebody must free. A function pointer field, so each task carries its own behavior, taking a pointer to the task itself as its argument. Every line is something you had to earn, and now it reads like a sentence. The question is what to do with that, and the honest answer is: write more C than any course can assign. Here is the map.

## Build something with teeth

Reading about C is not knowing C; the pointer bugs you fix yourself are the ones that stay fixed. Pick a project slightly too hard for you:

- **A text editor.** The famous *Build Your Own Text Editor* tutorial walks you through kilo, a working editor in about a thousand lines of C — raw terminal input, file I/O, a screen refresh loop, no libraries.
- **An interpreter.** The second half of *Crafting Interpreters* (free online) builds a bytecode virtual machine in C: dispatch tables of function pointers, a hand-rolled hash table, even a garbage collector built on `malloc` and `free`.
- **Your own toolbox.** A dynamic array that grows itself, a hash table, an arena allocator. Small, brutally instructive, and you will actually reuse them.

## Read C written by adults

Working programmers learn style by reading codebases, and C has some famously readable ones. Lua's source is compact and clean; SQLite is vast but immaculately commented; the stb single-header libraries are small enough to read in a sitting. Reading teaches what no tutorial does: how real projects organize headers, name things, and handle errors without exceptions.

::: tip
Don't start at line one of file one. Pick a single feature — how does Lua concatenate strings? — find its entry point, and follow the calls. You will absorb the architecture on the way to the answer.
:::

## Keep references within reach

The library you have met is a fraction of what ships. The fastest documentation is already installed on Unix-like systems — section 3 of the manual covers library functions:

```bash
man 3 qsort
```

Online, cppreference.com is, despite its name, an excellent C reference. For books: *The C Programming Language* by Kernighan and Ritchie is the 1988 classic — dated in places, but short, and it is the voice of the people who built the thing. *Modern C* by Jens Gustedt, free to read online, covers the language as this course taught it, C17 and beyond. And the standard itself is approachable in draft form; C23, the newest revision, adds conveniences like `nullptr` and `true`/`false` as proper keywords. The language still moves — slowly, on purpose.

## The neighbors

C's mental model is the transferable asset. C++ begins on C's syntax and grows abstractions on top; Rust asks what a compiler could do if it enforced the discipline of malloc-and-free for you; Zig aims squarely at C's own niche with modern tooling; Go trades manual memory for a garbage collector and keeps the C-family plainness. Whichever you touch, you arrive knowing what a pointer costs, where the stack ends and the heap begins, and what the machine is actually being asked to do — knowledge most learners of those languages never get. And C itself remains the working language of kernels, embedded devices, databases, and interpreters, none of which are going anywhere.

```quiz
{
  "question": "In the `task` struct at the top of this lesson, what is `run`?",
  "options": [
    "A function defined inside the struct, like a method",
    "A pointer to another `task` in the queue",
    "A pointer to a function that takes a `struct task *` and returns nothing",
    "An error — `struct task` cannot be referred to inside its own definition"
  ],
  "answer": 2,
  "explain": "C structs hold data only, and a function pointer is data — an address. `void (*run)(struct task *self)` stores where some function lives, so each task can carry its own behavior. Self-reference through a pointer is legal and familiar: it is exactly how `next` builds the linked list."
}
```

That is the course. Your toolchain stays installed, the run links keep working, and the standard library will outlive us all. What remains is the lesson C has been teaching since 1972: the machine does exactly what you said, so learn to say what you mean — then go build something, break it, read the error, and fix it. You know how now.
