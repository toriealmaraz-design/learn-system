---
title: File I/O
---

The linked list you built in the last module died the instant `main` returned, because memory belongs to the process and goes back to the operating system with it. Ask the number-guessing game who played yesterday and it has no idea. Programs earn their keep the day their data survives them — logs, high-score tables, saved work, configuration — and in C, surviving means files. The tools live in `<stdio.h>`, right beside `printf`, and most of them look like old friends wearing one extra argument.

## fopen hands you a FILE pointer

`fopen` asks the operating system to open a file and returns a `FILE *`: a pointer to a bookkeeping struct that tracks the OS's file handle, a buffer, and your current position in the file. It is deliberately opaque — you never dereference it yourself, you only carry it to the other calls. The second argument is a mode string:

| Mode | Meaning | If the file exists | If it doesn't |
| --- | --- | --- | --- |
| `"r"` | read | opens at the beginning | `fopen` returns `NULL` |
| `"w"` | write | erases it to empty | creates it |
| `"a"` | append | opens at the end | creates it |

Like `malloc`, `fopen` reports failure by returning `NULL` — no such file, no permission, disk full. Check it every time, and let `perror` explain: it prints the label you give it, a colon, and the operating system's actual reason.

```c run
#include <stdio.h>

int main(void)
{
    FILE *out = fopen("scores.txt", "w");
    if (out == NULL) {
        perror("scores.txt");
        return 1;
    }
    fprintf(out, "maya 91\n");
    fprintf(out, "otis 78\n");
    fprintf(out, "priya 84\n");
    fclose(out);
    printf("wrote scores.txt\n");
    return 0;
}
```

```output
wrote scores.txt
```

`fprintf` is `printf` with an explicit destination as its first argument; every specifier you know works unchanged. `fclose` gives the file back to the operating system — and, crucially, flushes: writes are buffered in memory for speed, and closing is what guarantees the buffered tail actually reaches the disk.

::: warn
A program that exits without `fclose` — or crashes — can silently lose the last buffer-full of output. If a log file keeps ending mid-line, this is why. Close what you open, in files as in `malloc`.
:::

## Reading it back, line by line

`fgets(buffer, size, stream)` reads at most `size - 1` characters into the buffer, stops after a newline, appends the `'\0'` terminator, and returns `NULL` at end of file — which makes it a natural loop condition. One detail bites everyone once: the newline is kept in the buffer, which is why the `printf` below uses `%s` with no `\n` of its own.

```c run
#include <stdio.h>

int main(void)
{
    FILE *in = fopen("scores.txt", "r");
    if (in == NULL) {
        perror("scores.txt");
        return 1;
    }
    char line[64];
    while (fgets(line, sizeof line, in) != NULL) {
        printf("%s", line);
    }
    fclose(in);
    return 0;
}
```

Run it in the same directory right after the writer and it prints:

```output
maya 91
otis 78
priya 84
```

On Compiler Explorer, note that every run starts in a fresh sandbox, so this reader on its own finds no `scores.txt` and lands in the `perror` branch — a live demonstration of why the `NULL` check earns its keep. To see the full round trip there, paste the writer's three `fprintf` lines into this program above the reading loop; locally, just run the two programs in order.

## Parsing what you read

`fscanf` is `scanf` aimed at a file, and it shines on line formats you control, like `name score`. The width in `%31s` caps how much can land in the 32-byte array — the same defense against overflow that The String Library drilled in — and the return value counts successful conversions, exactly as it did for `scanf`. When the file runs out, the count stops being 2 and the loop ends.

```c run
#include <stdio.h>

int main(void)
{
    FILE *in = fopen("scores.txt", "r");
    if (in == NULL) {
        perror("scores.txt");
        return 1;
    }
    char name[32];
    int score;
    int total = 0;
    int count = 0;
    while (fscanf(in, "%31s %d", name, &score) == 2) {
        total += score;
        count++;
    }
    fclose(in);
    if (count > 0) {
        printf("average of %d scores: %.1f\n", count, (double) total / count);
    }
    return 0;
}
```

Run locally with `scores.txt` as the writer left it:

```output
average of 3 scores: 84.3
```

## Three streams you never opened

Here is the quiet unification: `stdin`, `stdout`, and `stderr` are `FILE *` values that every program receives already open. `printf(...)` is just `fprintf(stdout, ...)`; `scanf(...)` is `fscanf(stdin, ...)`. The third stream, `stderr`, exists so error messages still reach the screen when someone redirects normal output into a file — which is where reports like this fragment belong:

```c
fprintf(stderr, "warning: %d malformed lines skipped\n", skipped);
```

::: deep
The modes here open files as text. Add `b` — `"rb"`, `"wb"` — and the pair `fread`/`fwrite` moves raw bytes instead, letting you dump a struct array to disk in one call. It is fast and fragile: the file's layout then depends on your machine's type sizes, so it is a snapshot format, not an interchange format.
:::

```quiz
{
  "question": "`report.txt` already contains a week of data. What does `fopen(\"report.txt\", \"w\")` do to it?",
  "options": [
    "Opens it for writing at the end, keeping the old contents",
    "Erases the file to empty the moment the open succeeds",
    "Returns `NULL`, because the file already exists",
    "Nothing until the first `fprintf` call"
  ],
  "answer": 1,
  "explain": "Mode `\"w\"` truncates immediately on open — the old contents are gone even if you never write a byte. Keeping existing data and adding to the end is what `\"a\"` is for."
}
```

```quiz
{
  "question": "After `fgets(line, sizeof line, in)` reads a full line from a file, what is in `line`?",
  "options": [
    "The characters of the line, the newline, then a `'\\0'` terminator",
    "The characters of the line with the newline stripped off",
    "The characters only — `fgets` does not add a terminator",
    "The whole file up to `sizeof line` characters"
  ],
  "answer": 0,
  "explain": "`fgets` keeps the newline it stopped at and always appends the terminator. That trailing newline surprises people during comparisons — `strcmp` against `\"maya\"` fails when the buffer holds `\"maya\\n\"` — so many programs strip it right after reading."
}
```

One more thing to notice about `scores.txt`: it stores the number 91 as the characters `9` and `1` — two bytes spelling out a value that fits comfortably in one. To work at the level below characters, where a byte is eight individual switches you can flip and test, you need C's bit operators. That's Bits and Bytes, next.
