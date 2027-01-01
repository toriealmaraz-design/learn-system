---
title: Bits and Bytes
---

Run `ls -l` in any Unix terminal and the left column shows something like `rwxr-xr--`: nine on-or-off permission facts per file. The operating system does not store those in nine `int`s — it packs them into nine bits of one small integer, roughly a quarter of the space a single `int` takes. Network packet headers, image formats, compression, hardware registers: below every file format you will ever decode sits the same idea, individual bits used as switches. C, born to write operating systems, gives you six operators for working at that level.

## The six operators

Picture one row of four cinema seats as four bits, 1 for sold. Monday's row is `0xC` — binary 1100 — and Tuesday's is `0xA`, binary 1010. A hex digit is exactly four bits, which is why hex is the native notation for bit work: you learn to see `C` as 1100 the way you see 7 as seven.

|  | seat 4 | seat 3 | seat 2 | seat 1 |
| --- | --- | --- | --- | --- |
| `monday` (0xC) | 1 | 1 | 0 | 0 |
| `tuesday` (0xA) | 1 | 0 | 1 | 0 |

```c run
#include <stdio.h>

int main(void)
{
    unsigned int monday = 0xC;
    unsigned int tuesday = 0xA;
    printf("monday & tuesday = %X\n", monday & tuesday);
    printf("monday | tuesday = %X\n", monday | tuesday);
    printf("monday ^ tuesday = %X\n", monday ^ tuesday);
    printf("~monday & 0xF = %X\n", ~monday & 0xF);
    printf("monday << 1 = %X\n", monday << 1);
    printf("monday >> 2 = %X\n", monday >> 2);
    return 0;
}
```

```output
monday & tuesday = 8
monday | tuesday = E
monday ^ tuesday = 6
~monday & 0xF = 3
monday << 1 = 18
monday >> 2 = 3
```

Each operator works on all the bits at once, column by column. AND (`&`) keeps a 1 only where both inputs have one: 1000, seat 4, the seat sold both nights. OR (`|`) keeps a 1 where either does: 1110. XOR (`^`) keeps a 1 where the inputs differ: 0110, the seats whose status changed between the nights. NOT (`~`) flips every bit of the whole `unsigned int` — all thirty-two of them — which is why the sample masks with `0xF` to keep only the four we care about. The shifts slide the pattern: `<< 1` moves every bit one place left, filling with zero, and `>> 2` moves two places right. Since binary is base two, shifting left multiplies by two and shifting right divides — `0xC` is 12, and `12 >> 2` is 3.

Keep `&` and `&&` firmly apart. `&&` collapses each operand to a single true-or-false and answers with one; `&` matches bits. `0x4 && 0x2` is 1 — both nonzero — while `0x4 & 0x2` is 0, because 100 and 010 share no columns.

## Flags: many booleans, one integer

The working idiom names each bit with a shifted 1, using `#define` (an `enum` works just as well). Then: turn a flag on with `|=`, test it with `&`, turn it off with `&= ~`, flip it with `^=`.

```c run
#include <stdio.h>

#define CAN_READ  (1u << 0)
#define CAN_WRITE (1u << 1)
#define CAN_EXEC  (1u << 2)

int main(void)
{
    unsigned int mode = 0;
    mode |= CAN_READ;
    mode |= CAN_WRITE;
    if (mode & CAN_WRITE) {
        printf("write allowed\n");
    }
    mode &= ~CAN_WRITE;
    if (!(mode & CAN_WRITE)) {
        printf("write revoked\n");
    }
    printf("mode is now %X\n", mode);
    return 0;
}
```

```output
write allowed
write revoked
mode is now 1
```

Follow `mode` through: `|= CAN_READ` sets bit 0, `|= CAN_WRITE` sets bit 1, so `mode` is 011. The test `mode & CAN_WRITE` yields 010 — nonzero, so true. Clearing is the composite move: `~CAN_WRITE` is all ones except bit 1, and ANDing with it erases exactly that bit, leaving 001. This trio is precisely how `fopen`'s cousins in the POSIX world, and half the hardware on earth, take their options.

::: warn
Do bit work on unsigned types — that is what the `u` in `1u` is for. Left-shifting a 1 into or past the sign bit of a signed `int` is undefined behavior, as is shifting any value by 32 or more places when the type is 32 bits wide. The unsigned versions of these operations are fully defined.
:::

## Shift and mask: taking values apart

Reading a format means extracting small fields from bigger integers. A 24-bit color packs red, green, and blue into one value, one byte each. To pull a field out: shift it down to the bottom, then mask off everything above it.

```c run
#include <stdio.h>

int main(void)
{
    unsigned int pixel = 0xFF8800;
    unsigned int red = (pixel >> 16) & 0xFF;
    unsigned int green = (pixel >> 8) & 0xFF;
    unsigned int blue = pixel & 0xFF;
    printf("r=%u g=%u b=%u\n", red, green, blue);
    return 0;
}
```

```output
r=255 g=136 b=0
```

`pixel >> 16` slides the red byte into the lowest position; `& 0xFF` — binary 11111111 — erases the rest. Building values runs the other way: `(red << 16) | (green << 8) | blue` reassembles the pixel. Shift down and mask to read, shift up and OR to write: that pair of moves is most of practical bit manipulation.

```quiz
{
  "question": "`mode` has several flags set. Which statement turns off just `CAN_EXEC`, leaving every other flag alone?",
  "options": [
    "`mode |= CAN_EXEC;`",
    "`mode &= ~CAN_EXEC;`",
    "`mode ^= CAN_EXEC;`",
    "`mode = ~CAN_EXEC;`"
  ],
  "answer": 1,
  "explain": "`~CAN_EXEC` is a mask of all ones except that flag's bit, and ANDing keeps every bit where the mask has a 1 — clearing exactly the target. `|=` turns the flag on, `^=` flips it (turning it on if it was off), and plain assignment destroys all the other flags."
}
```

```quiz
{
  "question": "What is the value of `1u << 3`?",
  "options": [
    "3",
    "6",
    "8",
    "16"
  ],
  "answer": 2,
  "explain": "Each left shift doubles: 1, 2, 4, 8. `1u << n` is two to the power n, which is why it is the standard way to name bit n as a flag."
}
```

Every program in this lesson fits one file and one `gcc` command. Your projects stopped being that small back in the Program Structure module, and retyping compile commands does not scale. Next lesson, make and Builds: teaching a tool your project's shape so one short command rebuilds exactly what changed.
