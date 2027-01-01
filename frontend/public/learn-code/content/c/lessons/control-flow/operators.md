---
title: Operators
---

You can declare variables, store values in them, and print them with `printf`. What you can't do yet is make the machine compute anything worth printing. Suppose a podcast episode runs 347 seconds and you want to display that as minutes and seconds — that takes arithmetic, and arithmetic in C flows through operators: compact symbols that combine values into new ones.

Most of them look exactly like school notation. A few have sharp edges, and it's better to meet those here than in a bug report.

## Arithmetic, and the division surprise

C has five arithmetic operators: `+`, `-`, `*` for multiplication, `/` for division, and `%` for remainder. The interesting pair is the last two:

```c run
#include <stdio.h>

int main(void)
{
    int total_seconds = 347;
    int minutes = total_seconds / 60;
    int seconds = total_seconds % 60;

    printf("%d seconds is %d min %d s\n", total_seconds, minutes, seconds);
    return 0;
}
```

```output
347 seconds is 5 min 47 s
```

`347 / 60` is 5 — not 5.78. When both operands are integers, C performs integer division: it keeps the whole-number quotient and throws the fraction away. `%` hands you exactly what `/` discarded — the remainder. Together they split a quantity into whole units and leftovers, which is what clocks, change-making, and pagination all need.

The rule depends on the operands, not on where the result is headed:

```c run
#include <stdio.h>

int main(void)
{
    printf("%d\n", 7 / 2);
    printf("%f\n", 7 / 2.0);
    printf("%d\n", -7 / 2);
    return 0;
}
```

```output
3
3.500000
-3
```

`7 / 2` is two ints, so the whole operation happens in integer arithmetic and produces the int `3`. Make either operand floating-point — `2.0` — and the division happens in floating-point instead, producing `3.5`. The third line shows a quieter rule: integer division truncates toward zero, so `-7 / 2` is `-3`, not `-4`. And storing `7 / 2` into a `double` rescues nothing — the fraction was gone before the assignment got a look.

::: warn
`(morning + evening) / 2` with two `int` operands silently drops the fraction — the average of 3 and 4 comes out as 3. When a computation should produce a fractional answer, make at least one operand floating-point before you divide.
:::

## Comparisons are just numbers

C compares values with `==` (equal), `!=` (not equal), `<`, `<=`, `>`, and `>=`. Here's what surprises people arriving from other languages: the result isn't some special true/false thing. It's an ordinary `int` — 1 when the comparison holds, 0 when it doesn't.

```c run
#include <stdio.h>

int main(void)
{
    int price = 40;

    printf("%d\n", price > 30);
    printf("%d\n", price == 50);
    return 0;
}
```

```output
1
0
```

::: note
Modern C does offer a `bool` type through the header `<stdbool.h>`, but it's a thin coat of paint: `true` is 1, `false` is 0, and comparisons still produce plain ints underneath.
:::

Watch the doubled sign in `price == 50`. A single `=` is assignment — the operation you've used since Variables and Types — and assignment is itself an operator, one that produces a value. That combination arms a famous trap, and the next lesson springs it deliberately.

## Combining conditions

Three logical operators glue comparisons together: `&&` (and), `||` (or), and `!` (not). They follow the same numeric convention — 0 is false, anything nonzero is true — and they themselves produce 1 or 0. This is a fragment, not a full program; assume `age`, `is_member`, and `ticket_class` are `int` variables already declared:

```c
int is_teen = age >= 13 && age <= 19;
int can_board_early = is_member || ticket_class == 1;
```

`&&` and `||` short-circuit: they evaluate left to right and stop the moment the answer is settled. If `age >= 13` comes out 0, the `age <= 19` test never runs — that first 0 already decided the outcome. This sounds like trivia now; later, when the right-hand side does something with consequences, it becomes a tool.

## Shortcuts you'll see everywhere

Nobody writes `total = total + price` for long. Compound assignment folds the arithmetic into the `=`: `total += price`, and likewise `-=`, `*=`, `/=`, and `%=`. For the special case of moving a variable by exactly 1, C has `count++` and `count--`.

`++` and `--` come in prefix and postfix flavors that differ in which value the expression hands back. You can ignore that distinction for years if you follow one rule: use them as statements on their own line, never buried inside a larger expression.

## Precedence

`*`, `/`, and `%` bind tighter than `+` and `-`, so `1 + 2 * 60` is 121 — school rules again. Comparisons bind looser than arithmetic; `&&` binds tighter than `||`. The full C table runs fifteen levels deep, and nobody memorizes it. When an expression mixes operator families, add parentheses: they cost nothing to write, and they turn "what does this evaluate to?" into "what does this say?".

```quiz
{
  "question": "What does `9 / 2` evaluate to in C?",
  "options": [
    "4.5",
    "4",
    "5"
  ],
  "answer": 1,
  "explain": "Both operands are `int`, so C performs integer division and truncates toward zero — the .5 is discarded, not rounded. Write `9 / 2.0` if you want 4.5."
}
```

```quiz
{
  "question": "What is the value of the expression `5 > 3`?",
  "options": [
    "`true`, a special boolean value",
    "1, an ordinary int",
    "5, the larger operand",
    "It has no value — comparisons can only appear inside an `if`"
  ],
  "answer": 1,
  "explain": "C comparisons produce plain ints: 1 when the comparison holds, 0 when it doesn't. You can print them, store them in variables, or feed them to logical operators."
}
```

Comparisons hand your program 1s and 0s, and so far you've only printed them. In Conditionals, those 1s and 0s take the wheel and start deciding which lines of your program run at all.
