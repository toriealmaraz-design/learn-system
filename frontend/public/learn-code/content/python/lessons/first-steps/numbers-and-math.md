---
title: Numbers and Math
---

Strip programming of its mystique and a surprising amount of it is arithmetic with good bookkeeping: splitting a dinner bill four ways, converting 200 seconds into minutes and seconds, keeping a running score. You already know how to name values; this lesson is about computing with them. Python's arithmetic mostly looks like the math you learned in school, with a few honest surprises worth meeting now rather than in the middle of your own program.

## Two kinds of numbers

Python has two everyday kinds of number. An integer, or int, is a whole number: `20`, `-3`, `0`. A float is a number with a decimal point: `21.15`, `-0.5`, and also `9.0` — the point alone makes it a float, even when the fraction is zero. Ints are exact. Floats can carry fractional parts, at a cost this lesson ends with.

You can mix them freely: add an int to a float and the result is a float. The distinction matters less for doing the math than for reading the results, as you're about to see.

## The everyday operators

```python run
print(9 + 4)
print(9 - 4)
print(9 * 4)
print(9 / 4)
print(12 / 3)
```

```output
13
5
36
2.25
4.0
```

`+` and `-` are what they look like. `*` is multiplication, since keyboards have no × key, and `/` is division. The last line deserves a stare: 12 divided by 3 is exactly 4, yet Python answers `4.0`. Division with `/` always produces a float, even when it comes out even. That's deliberate — one operator, one kind of result, so you never have to guess which you'll get.

## Remainders and whole-number division

Here's the seconds problem: 200 seconds is how many minutes, with how many seconds left over?

```python run
total_seconds = 200
print(total_seconds // 60)
print(total_seconds % 60)
```

```output
3
20
```

`//` is floor division: divide, then round down to the nearest whole number, giving an int when both sides are ints. `%` is the modulo operator: the remainder left after that division. Together they answer "how many whole ones fit, and what's left?" — a question that shows up constantly. Seconds into minutes, cents into euros, 47 chairs into rows of 6: the same pair every time.

## Precedence, parentheses, and powers

When operators share a line, Python applies them in the order you learned in school — multiplication and division before addition and subtraction — and parentheses override everything:

```python run
print(2 + 3 * 4)
print((2 + 3) * 4)
print(2 ** 10)
```

```output
14
20
1024
```

The third operator there, `**`, is exponentiation: 2 raised to the 10th power. When an expression's order of operations isn't instantly obvious, add parentheses even where Python doesn't need them. They cost nothing to write, and this is a language that sides with the reader.

::: deep
Python ints have no size limit. `2 ** 100` produces 1267650600228229401496703205376 without complaint, where many languages cap whole numbers at about nine quintillion and fail beyond it. You will rarely need this; it's simply one less thing that can break.
:::

## Updating a number in place

The most common thing programs do with a numeric variable is nudge it — add today's points to a score, subtract a payment from a balance:

```python run
score = 0
score = score + 10
score += 5
print(score)
```

```output
15
```

Read `score = score + 10` as algebra and it's nonsense. Read it as the instruction it is and it makes perfect sense: Python computes the right side first, using the current value of `score` (0, so the result is 10), then points the name at that result. The pattern is so common it has a shorthand — `score += 5` means exactly `score = score + 5`, and `-=`, `*=`, and `/=` work the same way for the other operators.

## Floats cut corners

One honest surprise to close on:

```python run
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
```

```output
0.30000000000000004
0.3
```

That is not a bug in Python — nearly every programming language answers the same. Computers store numbers in binary, and in binary, 0.1 is an infinitely repeating fraction, the way one third is 0.333… in decimal. A float stores the closest value it can, and the tiny error occasionally surfaces, far down the decimal places. For display, the built-in `round` function tidies things up: give it a value and a number of decimal places, and it returns the rounded result.

::: warn
Don't use floats for money you need to account for exactly. Tiny errors like the one above can accumulate across thousands of additions until an invoice is off by a cent — and someone will notice. The working trick: count whole cents in ints (`1999` rather than `19.99`), and format for humans only at the edge.
:::

```quiz
{
  "question": "What does `print(10 / 5)` show?",
  "options": [
    "`2`",
    "`2.0`, because `/` always produces a float",
    "`2.5`",
    "An error, because 10 and 5 are ints"
  ],
  "answer": 1,
  "explain": "The `/` operator yields a float no matter how the division comes out, so the result of dividing ints is never an int. If you want whole-number division, that's what `//` is for."
}
```

```quiz
{
  "question": "What does `print(17 % 5)` show?",
  "options": [
    "`3`, the number of times 5 fits into 17",
    "`3.4`, because 17 divided by 5 is 3.4",
    "`2`, the remainder after 5 fits into 17 three times"
  ],
  "answer": 2,
  "explain": "`%` gives the remainder, not the quotient: 5 fits into 17 three times (that count is `17 // 5`), using up 15, and `17 % 5` is the 2 left over. `17 / 5` is the one that gives 3.4."
}
```

You can now compute a total; the next thing a program wants is to act on it — is the bill over budget, did the score reach 100? Questions like those produce a new kind of value entirely, and they open the next module with Booleans and Comparisons.
