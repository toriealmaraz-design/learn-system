---
title: Undefined Behavior
---

Somewhere out there is a C program that passed every test for three years, until someone turned on `-O2` and it started computing nonsense. No code changed. The compiler is not broken, and neither is the machine. The bug was in the program the whole time, sitting in a category this course has been flagging since the printf lesson: undefined behavior. You have met its members one by one — mismatched format specifiers, out-of-bounds indexing, use after free, reading uninitialized variables, oversized shifts. This lesson is about the category itself, because until you understand what "undefined" actually licenses, the compiler's behavior looks like malice.

## The contract you didn't read

The C standard is a contract between you and the compiler. For most code it specifies exactly what must happen. But for certain operations it says, in nearly these words, that it *imposes no requirements* — none. Not "the program crashes", not "you get a garbage value": those would be requirements. A program that executes undefined behavior has no defined meaning from that point on — arguably at all — and any executable the compiler produces for it is standard-conforming, including one that appears to work perfectly.

That last clause is the dangerous one, and here is why it has teeth. Optimizing compilers reason from the assumption that your program never executes undefined behavior — the contract says it mustn't, so the compiler plans as if it doesn't. Every optimization is derived under that assumption. When the assumption is false, the derivations are false, and the program that emerges can do things no line of your source appears to say.

## Watch the assumption work

The following program is deliberately broken: signed integer overflow is undefined behavior, and `will_overflow(INT_MAX)` commits it by computing `INT_MAX + 1`. It exists to be experimented on, not imitated.

```c run
#include <stdio.h>
#include <limits.h>

int will_overflow(int n)
{
    return n + 1 > n;
}

int main(void)
{
    printf("%d\n", will_overflow(INT_MAX));
    return 0;
}
```

There is no output block here, because this program has no output the standard stands behind. What GCC typically does is instructive. At `-O0`, the machine's add instruction wraps `INT_MAX + 1` around to the most negative `int`, the comparison is false, and the program prints `0`. At `-O2`, the compiler reasons: for every `n` where `n + 1` doesn't overflow, `n + 1 > n` is true — and overflow is undefined, so I may assume it doesn't happen — so the function simply returns `1`. Same program, `0` under one flag and `1` under another, and *neither result is a promise*. The run link opens Compiler Explorer; switch between `-O0` and `-O2` and watch the generated assembly shrink to a constant. Depending on version and flags, GCC may even warn that it is "assuming signed overflow does not occur" — the assumption, stated in plain text.

## Checks that vanish

The assumption deletes code, too. This fragment dereferences first and checks second:

```c
int first_byte(const unsigned char *packet)
{
    int first = packet[0];
    if (packet == NULL) {
        return -1;
    }
    return first;
}
```

If `packet` is `NULL`, line one is already undefined behavior. The compiler is therefore entitled to reason: by the time the `if` runs, `packet` was dereferenced, so it cannot be `NULL`, so the check is dead code — delete it. The safety net you wrote is gone, removed by logic, not spite. This is not hypothetical: in 2009 exactly this pattern in a Linux kernel driver, combined with an optimizing compiler, became a privilege-escalation vulnerability. The fix, then and now: check before you touch.

## Three shades of "the standard doesn't say"

Not everything unpinned is undefined, and the distinctions matter. **Implementation-defined** behavior means the compiler must choose and document its choice: `sizeof(int)`, whether plain `char` is signed. Your program stays meaningful; it just varies by platform. **Unspecified** behavior means the compiler picks from a set of valid options and needn't tell you: the evaluation order of `f() + g()`, for instance — either call may run first. Only **undefined** behavior voids the warranty on the whole program. Overflowing an `unsigned` int, for the record, is none of these: it is fully defined to wrap around, which is one more reason bit manipulation stays unsigned.

::: deep
Why would a language keep undefined behavior at all? Portability and speed. C runs on hardware that disagrees about what an overflow or a wild pointer even does, and defining every case would force every program on every machine to pay for run-time checks it may not need. Languages like Java define more and pay in checks; C's bargain is that you promise not to do these things, and the compiler generates the fastest code consistent with your promise. The bargain is only a problem when you break it without noticing.
:::

## Your defenses

You already own most of them. `-Wall -Wextra` catches the statically visible offenses, like format mismatches. AddressSanitizer and Valgrind, from Debugging Memory, catch the memory ones as they happen. The remaining tool is UndefinedBehaviorSanitizer, which instruments arithmetic and shifts:

```bash
gcc -Wall -Wextra -std=c17 -g -fsanitize=undefined -o overflow overflow.c
./overflow
```

Run on the overflow program above, it prints a report shaped like this before the program's own output — the file, line, and column will match your source:

```text
overflow.c:6:14: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'
```

Beyond tools, the durable defense is a habit of mind: never argue from observed output. "It printed the right answer" is evidence that today's compiler, at today's optimization level, was gentle — not that the program is correct. Correctness lives in the source obeying the contract, and nowhere else.

```quiz
{
  "question": "A program with a signed overflow bug prints the correct answer every time on your machine. What does that demonstrate?",
  "options": [
    "That signed overflow is defined on your platform, so the program is fine there",
    "Very little — undefined behavior may do anything, including appear to work until the compiler, flags, or inputs change",
    "That the optimizer fixed the bug automatically",
    "That the bug will only ever appear at `-O2`"
  ],
  "answer": 1,
  "explain": "\"Appears to work\" is within the standard's allowance, which is what makes UB so treacherous — the same source can change behavior under a new compiler version, a different flag, or a slightly different input. Observed output is not a correctness proof."
}
```

```quiz
{
  "question": "Which of these is undefined behavior in C17?",
  "options": [
    "`sizeof(int)` being 2 on one machine and 4 on another",
    "`UINT_MAX + 1u` wrapping around to 0",
    "`f() + g()` evaluating `g` before `f`",
    "Computing `INT_MAX + 1` in `int` arithmetic"
  ],
  "answer": 3,
  "explain": "Signed overflow is undefined. The others are the milder shades: `sizeof(int)` is implementation-defined, unsigned arithmetic is defined to wrap, and the evaluation order of the two calls is unspecified — the compiler may pick either, and the program stays meaningful."
}
```

You now know C's sharpest edge by its proper name, which is most of what a working C programmer needs: not fear, but the habit of staying inside the contract and pointing tools at the boundary. One lesson remains — Where to Go Next, a map of what to build, read, and learn now that the course has run out of course.
