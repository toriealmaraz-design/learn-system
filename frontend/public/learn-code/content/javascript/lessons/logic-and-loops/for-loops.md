---
title: for Loops
---

The counting loop you built with `while` had three moving parts scattered across three different lines: create the counter before the loop, test it at the top, change it somewhere in the body. Scatter is where bugs live. Forget the middle of those and nothing compiles wrong — you just get a loop that runs forever, and you learned last lesson how that feels. The `for` loop exists to gather all three parts into one line, where you can check them at a glance.

## The anatomy

```js run
for (let lap = 1; lap <= 3; lap = lap + 1) {
  console.log("Lap " + lap);
}
```

```output
Lap 1
Lap 2
Lap 3
```

Inside the parentheses sit three slots, separated by semicolons. The **initializer** (`let lap = 1`) runs once, before anything else. The **condition** (`lap <= 3`) is checked before each iteration, exactly like a `while` condition. The **update** (`lap = lap + 1`) runs after each iteration. Same machinery as the `while` version, but everything about `lap` — its birth, its limit, its growth — lives on one line. When a `for` loop misbehaves, you know exactly where to look.

## Shorthand you'll see everywhere

`lap = lap + 1` says "add one" in seven words. JavaScript offers two abbreviations: `lap += 1` means the same thing, and for the add-exactly-one case there's the increment operator, `lap++`. The `++` version is what you'll find in nearly every `for` loop ever written:

```js run
for (let i = 0; i < 5; i++) {
  console.log(i);
}
```

```output
0
1
2
3
4
```

Two conventions arrived together in that sample. First, the counter is named `i` — short for index. Second, it starts at 0 and the condition uses `<` rather than `<=`. Starting at zero looks odd until you remember that JavaScript numbers positions from zero — the first character of a string is `[0]`. A loop that starts at 0 and runs while `i < 5` visits 0, 1, 2, 3, 4: five iterations, and `i` matches positions perfectly.

::: note
`i` is the traditional exception to the rule about honest, descriptive names. Every programmer alive reads `i` as "the loop counter"; spelling out `index` is fine too, but `i` in a small loop is convention, not laziness.
:::

Count the fence posts carefully here: `i < 5` gives five iterations, `i <= 5` gives six. Being off by one is such a routine mistake it has a name — the off-by-one error — and checking the condition against a tiny example is the cure.

## Loops and strings were made for each other

Since string positions and loop counters both start at zero, `i` can serve double duty as a position:

```js run
let word = "loop";
for (let i = 0; i < word.length; i++) {
  console.log(i, word[i]);
}
```

```output
0 l
1 o
2 o
3 p
```

The condition `i < word.length` is the standard guard: a four-character string has positions 0 through 3, so `<` keeps `i` in bounds and `<=` would run one step too far, printing `undefined` for the missing character. Giving `console.log` two values, comma-separated, prints them on one line with a space between — handy for watching a loop work.

## break: leave early

Sometimes the loop's job can finish before its condition does. `break` exits the loop immediately, from anywhere in the body:

```js run
let sentence = "the quick brown fox";
for (let i = 0; i < sentence.length; i++) {
  if (sentence[i] === "q") {
    console.log("Found q at index " + i);
    break;
  }
}
```

```output
Found q at index 4
```

Without `break`, the loop would keep scanning the remaining fifteen characters for nothing. With it, the search stops the instant the answer is found. Searching is `break`'s natural habitat: loop until you find it, then leave.

## continue: skip one pass

Where `break` abandons the loop, `continue` abandons only the current iteration — it jumps straight to the update and the next condition check:

```js run
let sentence = "to be or not to be";
let letters = 0;
for (let i = 0; i < sentence.length; i++) {
  if (sentence[i] === " ") {
    continue;
  }
  letters = letters + 1;
}
console.log(letters);
```

```output
13
```

Every space triggers `continue`, skipping the count for that character; everything else falls through to `letters = letters + 1`. The loop still visits all eighteen characters — `continue` doesn't shorten the trip, it just skips the rest of the body for the characters you don't care about.

```quiz
{
  "question": "How many lines does `for (let i = 0; i <= 5; i++) { console.log(i); }` print?",
  "options": [
    "5",
    "6",
    "4",
    "It loops forever"
  ],
  "answer": 1,
  "explain": "With `<=`, the loop runs for `i` equal to 0, 1, 2, 3, 4, and 5 — six values. The zero start plus `<=` is the classic recipe for an off-by-one surprise; `i < 5` would give exactly five."
}
```

```quiz
{
  "question": "Inside a loop body, what does `continue` do?",
  "options": [
    "Exits the loop entirely",
    "Skips the rest of the body for this iteration and moves on to the next one",
    "Restarts the loop from its initializer",
    "Pauses the loop until the condition changes"
  ],
  "answer": 1,
  "explain": "`continue` ends only the current iteration — the update still runs, the condition is checked again, and the loop carries on. Exiting entirely is `break`'s job, and nothing ever resets the initializer; it runs exactly once."
}
```

You now hold both halves of program logic: decisions and repetition. Putting It Together, next, combines them to build your first real programs.
