---
title: map, filter, reduce
---

Once you start using arrays for real work, you'll notice yourself writing the same three loops over and over: one that transforms every element, one that keeps only the elements passing some test, and one that combines all the elements into a single result. JavaScript noticed too. Arrays carry three methods — `map`, `filter`, and `reduce` — that each take a function and do one of those jobs for you. This is higher-order functions paying off: you already know how to write a function and hand it to another function, and that is the entire trick.

## The loop you keep writing

Say you have durations in minutes and need them in seconds. The loop version builds an empty array and pushes converted values into it:

```javascript run
const minutes = [3, 5, 12];
const seconds = [];
for (const duration of minutes) {
  seconds.push(duration * 60);
}
console.log(seconds.join(", "));
```

```output
180, 300, 720
```

Nothing wrong with it. But of those seven lines, only `duration * 60` is the idea — the rest is scaffolding, and it's identical every time. Scaffolding that never changes is exactly what a method can absorb.

## map: transform every element

`map` calls your function once per element and collects the return values into a **new** array of the same length:

```javascript run
const minutes = [3, 5, 12];
const seconds = minutes.map(duration => duration * 60);
console.log(seconds.join(", "));
```

```output
180, 300, 720
```

One line, and it reads as a sentence: seconds is minutes, mapped through times-sixty. The arrow function receives each element as `duration` and returns its replacement. `map` never changes `minutes`; it hands back a fresh array and leaves the original alone. All three of these methods behave that way, which means you can apply them fearlessly — the source data survives.

## filter: keep some elements

`filter` also takes a function, but yours must return a boolean: `true` means keep the element, `false` means drop it. The result is a new array containing only the survivors, in their original order:

```javascript run
const temperatures = [18, 31, 24, 35, 29];
const heatwave = temperatures.filter(temp => temp >= 30);
console.log(heatwave.join(", "));
console.log(temperatures.length);
```

```output
31, 35
5
```

Two of five readings pass the test, so `heatwave` has two elements — and the second line confirms `temperatures` still has all five. A common stumble is passing a function that returns the element instead of a verdict. `filter` wants a yes-or-no answer about each element; `map` wants a replacement for each element. Same shape, different contract.

## They chain

Because each method returns an array, the next method can be called directly on the result. Filter first, then transform what remains:

```javascript run
const names = ["ada", "grace", "edsger", "alan"];
const shortAndLoud = names
  .filter(name => name.length <= 4)
  .map(name => name.toUpperCase());
console.log(shortAndLoud.join(", "));
```

```output
ADA, ALAN
```

Read a chain top to bottom as a pipeline: the array flows in, each stage reshapes it, the result flows out. When a chain grows, put each method on its own line as shown — future readers, including you, will be grateful. Order can matter: filtering before mapping does less work, since the map only touches survivors.

## reduce: boil it all down

`map` and `filter` turn arrays into arrays. `reduce` turns an array into one value — a total, a maximum, a combined anything. It's the odd one of the three, so look at it slowly:

```javascript run
const donations = [25, 50, 10, 100];
const total = donations.reduce((sum, donation) => sum + donation, 0);
console.log(total);
```

```output
185
```

Your function now takes *two* parameters. The second, `donation`, is the current element, as usual. The first, `sum`, is the running result so far — called the *accumulator*. The `0` after the function is the accumulator's starting value. `reduce` walks the array calling your function each time: `0 + 25` is 25, `25 + 50` is 75, `75 + 10` is 85, `85 + 100` is 185. Whatever your function returns becomes the accumulator for the next element, and the final accumulator is the answer.

Summing is the classic example, but the accumulator can be anything — the longest string seen so far, a count of matches, even an object you're building up. If a computation feels like "carry something through the whole list, updating it at each element", it's a reduce.

::: tip
When a `reduce` gets hard to read, don't force it. A plain `for...of` loop with a variable you update is the same computation and often clearer. `map` and `filter` are almost always an improvement over the loop; `reduce` earns its keep only when it stays simple.
:::

## Choosing among the three

When you're staring at an array wondering which method you need, ask what shape the answer is. Same number of elements, each one changed — `map`. Fewer elements, each one untouched — `filter`. Not a list at all, just one value — `reduce`. The question sorts almost every array problem you'll meet, and combinations cover the rest: "the total price of the in-stock items" is a `filter` followed by a `reduce`.

It's worth saying plainly why this style wins over hand-rolled loops. Each method names its intent — a reader sees `filter` and knows, before reading the function, that elements are being kept or dropped. The loop version makes the reader reconstruct that intent from scaffolding. Code is read far more often than it's written, and these three words do a lot of the reading for you.

```quiz
{
  "question": "`[1, 2, 3].map(n => n * 10)` evaluates to what?",
  "options": [
    "`[10, 20, 30]`, and `[1, 2, 3]` is unchanged",
    "`[10, 20, 30]`, and the original array is now `[10, 20, 30]` too",
    "`60`, the sum of the transformed elements",
    "`[1, 2, 3, 10, 20, 30]`"
  ],
  "answer": 0,
  "explain": "`map` builds and returns a new array of the same length, one return value per element. The original is never modified — that's what makes these methods safe to chain."
}
```

```quiz
{
  "question": "What does the function you pass to `filter` have to return?",
  "options": [
    "The transformed version of each element",
    "`true` or `false` — a verdict on whether to keep the element",
    "The index of each element to keep",
    "A new array containing the kept elements"
  ],
  "answer": 1,
  "explain": "`filter` asks your function a yes-or-no question about each element and keeps the ones that get `true`. Returning a transformed element is `map`'s contract, and building the result array is `filter`'s own job, not yours."
}
```

Arrays are one of the two data shapes you'll use daily. The other stores values by *name* instead of by position — a person has a name, an email, an age, and no sensible slot numbers. That shape is next: Objects.
