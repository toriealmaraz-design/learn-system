---
title: Debugging Memory
---

The last two lessons named the memory crimes: the leak, the use-after-free, the double free — and there's one more, writing past the end of a block. They share a cruel property: they rarely fail where they happen. Freed memory usually still holds its old bytes. A write one element past a block lands in the allocator's bookkeeping or a neighbor's data, and the program sails on — until, thousands of statements later, something innocent falls over. Staring at the code where the crash happened tells you nothing, because the bug lives somewhere else entirely.

Desk-checking got you this far. This lesson is about tools that catch the crime at the scene.

## A bug that behaves itself

Here is a program with a classic off-by-one. It is deliberately wrong — the loop condition is `i <= 4`, so it writes `seats[0]` through `seats[4]`: five ints into a four-int block, the last landing one past the end. That write is undefined behavior:

```c run
#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int *seats = malloc(4 * sizeof *seats);

    if (seats == NULL) {
        return 1;
    }
    for (int i = 0; i <= 4; i++) {
        seats[i] = 0;
    }
    printf("seats cleared\n");
    free(seats);
    return 0;
}
```

Compile and run this the ordinary way and there's a good chance it prints `seats cleared` and exits with 0, looking innocent — GCC often can't see through a loop bound, so you may not even get a warning. That silence is the problem this lesson solves.

## AddressSanitizer

AddressSanitizer — ASan — is built into GCC and enabled with one flag. It recompiles your program with instrumentation that checks every memory access against what's actually allocated, and stops at the first bad one:

```bash
gcc -std=c17 -Wall -Wextra -g -fsanitize=address seats.c -o seats
./seats
```

The `-g` flag records file and line information in the executable so that reports can point at your source — a habit worth keeping in every development build regardless. Run the instrumented program and, instead of silence, you get a report. Trimmed to the lines that matter, it reads:

```text
==4408==ERROR: AddressSanitizer: heap-buffer-overflow
WRITE of size 4 at 0x602000000030 thread T0
    #0 in main seats.c:12
0x602000000030 is located 0 bytes after 16-byte region
allocated by thread T0 here:
    #0 in malloc
    #1 in main seats.c:6
```

Read it as three facts. What: a heap-buffer-overflow, a write of 4 bytes. Where: `seats.c:12`, the assignment inside the loop. Context: the address sits 0 bytes after a 16-byte region allocated at `seats.c:6`. Together they are the diagnosis — the block from line 6 holds four ints, and line 12 wrote just past its end. The fix is changing `<=` to `<`, and you found it without staring at a single line of unrelated code.

ASan covers the rest of the rogues' gallery too. A use-after-free report shows three stack traces — where the bad access happened, where the block was allocated, and where it was freed. And when the program exits, ASan lists every block still allocated, with the line that allocated it: your leaks, itemized. One flag, the whole gallery.

The price is speed: an instrumented build runs roughly half as fast and uses more memory. That price buys you crashes at the crime scene.

::: tip
Keep two build recipes: a development build with `-g -fsanitize=address`, and a release build without. Then every ordinary test run doubles as a memory audit, instead of memory checking being a special occasion.
:::

## Valgrind

Valgrind is the older tool, and it strikes a different bargain: no recompilation. It runs your ordinary executable under supervision and watches every memory access from outside:

```bash
valgrind --leak-check=full ./seats
```

It reports the same categories — invalid writes with source lines when the binary was built with `-g`, and leak summaries in the famous phrasing `definitely lost: 16 bytes in 1 blocks`. The costs differ: Valgrind slows programs down far more than ASan, it's essentially a Linux tool (on Windows you'd run it inside WSL), but not needing a rebuild makes it handy on binaries you can't easily recompile. When both are available, reach for ASan first and keep Valgrind as the second opinion.

## Habits that keep the tools quiet

The tools find bugs; habits prevent them, and the ones that matter are already familiar. Write the `free` at the same moment you write the `malloc`, deciding then who owns the block. Assign `NULL` to pointers after freeing. Prefer loop bounds of the shape `i < count`, with `count` named in exactly one place — the bug in this lesson was one careless `=` away from correct. And run your tests under ASan routinely, not just when hunting something: the bug you catch the day you write it costs minutes, and the same bug caught in production costs a weekend.

```quiz
{
  "question": "An ASan report says `WRITE of size 4` at your line, at an address `0 bytes after a 16-byte region`. What happened?",
  "options": [
    "The program read a variable that was never initialized",
    "The program wrote a 4-byte value just past the end of a 16-byte heap block",
    "The program freed the same 16-byte block twice",
    "`malloc` returned NULL and the program wrote through it"
  ],
  "answer": 1,
  "explain": "Each phrase maps to a fact: WRITE of size 4 is a four-byte store — an int, say — and \"0 bytes after a 16-byte region\" places it immediately past the end of a 16-byte allocation. That's a heap buffer overflow, most often an off-by-one loop bound. The other options produce differently worded reports."
}
```

```quiz
{
  "question": "A program with a use-after-free bug has run correctly every day for a month. What's the most accurate conclusion?",
  "options": [
    "A compiler update must have silently fixed the bug",
    "The operating system protects freed memory, so the reads safely return 0",
    "The freed memory just hasn't been reused yet, so the stale bytes still look right — the bug is intact and waiting",
    "Undefined behavior only matters on unusual hardware"
  ],
  "answer": 2,
  "explain": "Undefined behavior is not required to fail — that's what makes it dangerous. Freed memory typically keeps its old contents until the allocator hands the bytes to someone else, at which point the same program starts misbehaving somewhere unrelated. Tools like ASan exist precisely because 'it seems to work' proves nothing."
}
```

With structs, heap allocation, a data structure built by hand, and the tools to audit all of it, the core of C is yours. The next module, Advanced C, opens with Function Pointers — where the value you pass around is not data but behavior itself.
