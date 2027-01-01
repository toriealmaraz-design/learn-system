---
title: make and Builds
---

In Multi-File Programs you split a project into `main.c`, `roster.c`, and `roster.h`, and learned the two-step dance: compile each `.c` to an object file with `-c`, then link the objects into an executable. That dance has three commands, and after every edit you either retype all of them or try to remember which ones the edit actually requires — recompile `roster.o` if `roster.c` changed, both objects if the header changed. Hold that dependency graph in your head across a hundred files and you will get it wrong weekly. Programmers at Bell Labs got it wrong enough times that in 1976 one of them wrote `make`, and fifty years later it is still how an enormous amount of C gets built.

## The commands you're tired of typing

Here is the manual version for the roster project, the full course flags included:

```bash
gcc -Wall -Wextra -std=c17 -c main.c
gcc -Wall -Wextra -std=c17 -c roster.c
gcc -Wall -Wextra -std=c17 -o roster_app main.o roster.o
```

`make` does not replace these commands. It runs them for you — but only the ones the situation requires.

## A Makefile is the dependency graph, written down

`make` reads a file named `Makefile` in the current directory. A Makefile is a list of rules, and every rule has the same anatomy: a target (the file to produce), a colon, its prerequisites (the files it is built from), and underneath, indented by one tab, the recipe — the command that does the building.

```makefile
CC = gcc
CFLAGS = -Wall -Wextra -std=c17

roster_app: main.o roster.o
	$(CC) $(CFLAGS) -o roster_app main.o roster.o

main.o: main.c roster.h
	$(CC) $(CFLAGS) -c main.c

roster.o: roster.c roster.h
	$(CC) $(CFLAGS) -c roster.c

.PHONY: clean
clean:
	rm -f roster_app main.o roster.o
```

Two conveniences up top: `CC` and `CFLAGS` are variables, expanded wherever `$(CC)` and `$(CFLAGS)` appear, so the compiler and flags are stated once. Change `CFLAGS` to add `-g` for a debugging build — the flag Debugging Memory relied on — or `-O2` for an optimized one, and every rule follows.

Notice what the prerequisites encode. `main.o` lists `roster.h` because `main.c` includes it — if the header changes, `main.o` is stale. That knowledge used to live in your head; now it lives in a file, checked by a machine.

The `clean` rule is a convention, not magic: `make clean` deletes the build products so you can rebuild from nothing. `.PHONY` tells make that `clean` is a command name, not a file it is supposed to produce — without it, someone creating a file named `clean` in the directory would convince make the job is already done.

::: warn
The indent before each recipe must be a real tab character, not spaces. This is the most famous design regret in Unix history, and every editor that auto-converts tabs to spaces walks straight into it. The error — `Makefile:5: *** missing separator` — mentions nothing about tabs; now you know what it means.
:::

## What make actually does

Run `make` with no arguments and it builds the first target in the file. The decision procedure is nothing but file timestamps: if a target is older than any of its prerequisites — or doesn't exist — its recipe runs; otherwise it is left alone. A session:

```text
$ make
gcc -Wall -Wextra -std=c17 -c main.c
gcc -Wall -Wextra -std=c17 -c roster.c
gcc -Wall -Wextra -std=c17 -o roster_app main.o roster.o
$ make
make: 'roster_app' is up to date.
$ touch roster.c
$ make
gcc -Wall -Wextra -std=c17 -c roster.c
gcc -Wall -Wextra -std=c17 -o roster_app main.o roster.o
```

The first run builds everything. The second builds nothing, instantly — every target is newer than its prerequisites. Then `touch` bumps the timestamp on `roster.c` as a stand-in for editing it, and the third run recompiles `roster.o` and relinks, but never touches `main.o`, because nothing `main.o` depends on changed. On a hundred-file project, that selectivity turns a minutes-long rebuild into a second or two. Edit `roster.h` instead and both objects rebuild, exactly as the prerequisites promise.

## Where this scales

Real Makefiles use pattern rules — `%.o: %.c` — so ten thousand object files share one recipe, and large projects often don't write the Makefile at all: tools like CMake and Meson generate the build from a higher-level description. But the model underneath never changes: targets, prerequisites, recipes, timestamps. When you clone a C project and see a `Makefile`, the ceremony is almost always `make`, then run the result — and now you can open the file and read exactly what that will do.

```quiz
{
  "question": "Using the Makefile above, you edit only `roster.h` and run `make`. What gets rebuilt?",
  "options": [
    "Nothing, because no `.c` file changed",
    "Only `roster_app`, since headers affect linking, not compiling",
    "Both object files and then `roster_app`, because both `.o` rules list `roster.h` as a prerequisite",
    "The entire project, because make always rebuilds everything from scratch"
  ],
  "answer": 2,
  "explain": "make compares timestamps: `roster.h` is now newer than `main.o` and `roster.o`, so both recipes run, which in turn makes `roster_app` older than its prerequisites, so it relinks. This is exactly why rules must list the headers they include — omit one and make will skip a rebuild it needed."
}
```

```quiz
{
  "question": "What does `.PHONY: clean` accomplish?",
  "options": [
    "It tells make that `clean` is a command to run, not a file to build, so it works even if a file named `clean` exists",
    "It hides the `clean` rule from `make` unless asked for by name",
    "It makes `clean` run automatically before every build",
    "It marks the rule as optional, suppressing errors if `rm` fails"
  ],
  "answer": 0,
  "explain": "make's world is targets and timestamps. Without `.PHONY`, a file named `clean` sitting in the directory looks like an up-to-date target with no prerequisites, so make declares there is nothing to do. `.PHONY` opts the rule out of the timestamp game entirely."
}
```

Your `CFLAGS` line now bakes `-Wall -Wextra` into every compile, which catches an enormous amount. But there is a category of bug no warning flag reliably catches — where the compiler is not merely permitted to do something strange with your code, but entitled to. That category has been flickering at the edge of this course since printf. Next: Undefined Behavior.
