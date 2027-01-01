---
title: "Project: Number Guessing"
---

Time to build a whole program. The game: the computer picks a secret number from 1 to 100, you guess, and it answers "higher" or "lower" until you find it — then it tells you how many guesses you needed. It's small, but it's a genuinely interactive program, and it uses everything this module taught: operators to compare and count, `if` and `else if` to judge a guess, a loop to keep the game alive, and `scanf` to hear the player. Plus one thing you haven't met — randomness.

## A number the player can't predict

The standard library's `rand` function, declared in `<stdlib.h>`, returns a nonnegative `int` somewhere between 0 and a large constant called `RAND_MAX`. You need 1 to 100. The remainder operator from Operators does the squeezing: `rand() % 100` yields a remainder in 0 through 99, and adding 1 shifts that to 1 through 100.

```c run
#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    printf("%d\n", rand() % 100 + 1);
    printf("%d\n", rand() % 100 + 1);
    return 0;
}
```

Run this twice. The two numbers differ from each other — but you get the *same* two numbers on every run. `rand` isn't a coin flip; it's a formula that scrambles its way forward from a starting value called the seed, and the seed defaults to 1 every time the program starts. Same seed, same sequence, forever. That's deliberate — reproducible "randomness" makes bugs reproducible too — but it makes for a boring game.

The fix is to seed the formula once with something that changes: the clock. `time(NULL)`, from `<time.h>`, returns the current time as seconds since January 1, 1970 — a number that is different every second. `srand` installs the seed; it expects an `unsigned` value, so we cast. This is a fragment of the final program:

```c
srand((unsigned) time(NULL));
int secret = rand() % 100 + 1;
```

::: deep
`%` doesn't split `rand`'s full range into exactly equal buckets, so some numbers are very slightly more likely than others — an effect called modulo bias. For a guessing game it's harmless. For cryptography it's fatal, which is one reason real security code never touches `rand`.
:::

## The game loop

The game repeats until the guess matches the secret — which in loop language is `while (guess != secret)`. Starting `guess` at 0 guarantees the first test can't accidentally match, since the secret is always at least 1. Inside the loop: prompt, read, count the attempt, judge it.

One new habit makes the program sturdy. `scanf` returns how many values it successfully converted. If the player types `sixty`, that return is 0, `guess` is left untouched, and looping onward would re-read the same junk forever. So check for 1, and if reading failed, quit with `return 1` — the nonzero exit status that, as you saw in Hello, World — Dissected, tells the operating system the program failed.

```c run
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void)
{
    srand((unsigned) time(NULL));

    int secret = rand() % 100 + 1;
    int guess = 0;
    int tries = 0;

    printf("I picked a number from 1 to 100.\n");

    while (guess != secret) {
        printf("Your guess: ");
        if (scanf("%d", &guess) != 1) {
            printf("That was not a number.\n");
            return 1;
        }
        tries++;
        if (guess < secret) {
            printf("Higher.\n");
        } else if (guess > secret) {
            printf("Lower.\n");
        }
    }

    printf("You got it in %d guesses.\n", tries);
    return 0;
}
```

Trace the flow once before running it. `srand` seeds, `rand` picks the secret, and the `while` spins: each pass reads a guess, counts it, and the `else if` chain speaks — `Higher.` when the guess is too low, `Lower.` when it's too high, and nothing at all when it's equal, because equality also ends the loop. The silence *is* the answer; execution falls through to the final `printf`.

A session might look like this — yours will differ, that's the point:

```text
I picked a number from 1 to 100.
Your guess: 50
Higher.
Your guess: 75
Lower.
Your guess: 62
Higher.
Your guess: 68
Lower.
Your guess: 65
You got it in 5 guesses.
```

Notice the strategy in that transcript: each guess sits in the middle of what's still possible, so every answer halves the remaining range. 100 becomes 50, then 25, 12, 6, 3, 1 — seven guesses always suffice. You've just performed binary search, an algorithm you'll meet formally in many contexts; here you invented it out of self-defense.

## Make it yours

The best thing you can do with this program is break it and rebuild it differently. Three ideas, in rising order of effort:

- **A guess limit.** Give the player 7 attempts — a `for` loop counting attempts, with `break` on a correct guess, and a taunting message if the loop finishes without one.
- **Play again.** Wrap the whole game in a `do while` that asks whether to go another round — the loop that runs at least once, doing the job it was born for.
- **Difficulty levels.** Show a menu — 1 for a 1–10 range, 2 for 1–100, 3 for 1–1000 — and use a `switch` to set the range. All three of the last three lessons in one program.

```quiz
{
  "question": "A modified game calls `srand((unsigned) time(NULL))` immediately before every `rand()` call. What goes wrong?",
  "options": [
    "Nothing — reseeding more often makes the numbers more random",
    "Within the same second, every call reseeds identically, so `rand` keeps returning the same number",
    "`rand` stops working after the first reseed",
    "It won't compile — `srand` may only be called once"
  ],
  "answer": 1,
  "explain": "`time(NULL)` only changes once per second, and reseeding with the same value restarts the sequence from the same place. Rapid calls therefore all produce the same first result. Seed once at startup, then let the sequence run."
}
```

```quiz
{
  "question": "What range of values can `rand() % 50` produce?",
  "options": [
    "0 through 49",
    "1 through 50",
    "0 through 50",
    "1 through 49"
  ],
  "answer": 0,
  "explain": "`%` yields the remainder after dividing by 50, and remainders run from 0 up to one less than the divisor. That's exactly why the game adds 1 — to shift 0–99 up to 1–100."
}
```

The game works, but look at `main`: seeding, picking, prompting, reading, judging, counting — one block of code doing six jobs. At thirty lines that's tolerable; at three hundred it's a swamp. The next module opens with Functions, C's tool for carving a program into named pieces that each do one job well.
