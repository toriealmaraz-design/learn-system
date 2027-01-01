---
title: Arrays
---

Suppose you're recording quiz scores. With the tools you have so far, that means one variable per score — `score1`, `score2`, `score3` — and a program that quietly breaks the day a fourth quiz happens. What you want is many values under one name, in order, with no advance commitment about how many there will be. That is an array.

## A list with one name

You write an array as square brackets around a comma-separated list of values:

```javascript run
const scores = [78, 92, 85, 61];
console.log(scores.length);
console.log(scores[0]);
console.log(scores[3]);
console.log(scores.at(-1));
```

```output
4
78
61
61
```

Four things happened there. `scores.length` reports how many elements the array holds. `scores[0]` reads a single element by its position — its *index* — and indexes start at zero, so the first score is `scores[0]` and the last of four is `scores[3]`. Ask for an index that doesn't exist, like `scores[40]`, and you get `undefined` rather than an error. Finally, `scores.at(-1)` counts from the end: `-1` is the last element, `-2` the one before it. It saves you writing `scores[scores.length - 1]`, which everyone writes wrong at least once.

An array can hold values of any type — numbers, strings, booleans, even other arrays — though most useful arrays hold one kind of thing.

## Arrays change while your program runs

The point of an array is that it can grow and shrink. `push` appends an element to the end; `pop` removes the last element and hands it back to you:

```javascript run
const guests = ["Ada", "Grace"];
guests.push("Edsger");
console.log(guests.length);
console.log(guests[2]);
const last = guests.pop();
console.log(last);
console.log(guests.length);
```

```output
3
Edsger
Edsger
2
```

You can also overwrite any element directly with assignment: `guests[0] = "Alan"` replaces the first entry.

::: warn
Notice that `guests` was declared with `const`, yet we changed it freely. `const` prevents *reassignment* — you can't write `guests = somethingElse` — but it says nothing about the contents of the array the variable points at. Pushing, popping, and overwriting elements are all allowed. This surprises almost everyone once.
:::

## Walking the whole list

The `for` loop you already know pairs naturally with `length`, and the index is handy when you need the position itself:

```javascript run
const chores = ["dishes", "laundry", "vacuuming"];
for (let i = 0; i < chores.length; i++) {
  console.log(`${i + 1}. ${chores[i]}`);
}
```

```output
1. dishes
2. laundry
3. vacuuming
```

When you don't care about positions — you just want each element in turn — JavaScript has a loop shaped exactly for that. `for...of` hands you the elements themselves, one per pass, no counter to manage and no off-by-one errors to make:

```javascript run
const chores = ["dishes", "laundry", "vacuuming"];
for (const chore of chores) {
  console.log(chore);
}
```

```output
dishes
laundry
vacuuming
```

Reach for `for...of` by default, and fall back to the counted loop only when you genuinely need `i`.

## Two methods you'll use constantly

Arrays come with dozens of built-in methods. Two earn their place immediately. `join` glues every element into a single string, with a separator you choose; `includes` answers whether a value is anywhere in the array:

```javascript run
const toppings = ["mushroom", "olive", "basil"];
console.log(toppings.join(" + "));
console.log(toppings.includes("olive"));
console.log(toppings.includes("pineapple"));
```

```output
mushroom + olive + basil
true
false
```

`includes` returns a boolean, which makes it a natural fit inside an `if`. `join` is how you turn a list back into presentable text — for a receipt, a sentence, a filename.

There are many more methods, and you don't need to memorize them. What you need is the mental model: an array is an ordered, zero-indexed, growable list, and methods are named operations on that list.

```quiz
{
  "question": "In `const cities = [\"Oslo\", \"Lima\", \"Perth\"]`, what is `cities[1]`?",
  "options": [
    "\"Oslo\", because indexes start at 1",
    "\"Lima\", because indexes start at 0",
    "The number 1",
    "An error — you must use `cities.at(1)`"
  ],
  "answer": 1,
  "explain": "Indexes count from zero: `cities[0]` is \"Oslo\", so `cities[1]` is \"Lima\". Both `cities[1]` and `cities.at(1)` work; `at` is only required for negative, from-the-end indexes."
}
```

```quiz
{
  "question": "An array is declared with `const votes = [12, 9]`. Which line causes an error?",
  "options": [
    "`votes.push(4)`",
    "`votes[0] = 13`",
    "`votes = [12, 9, 4]`",
    "`votes.pop()`"
  ],
  "answer": 2,
  "explain": "`const` forbids reassigning the variable to a different value, which is what `votes = [12, 9, 4]` attempts. Mutating the array the variable already points at — push, pop, overwriting an element — is fine."
}
```

You now have lists and loops to walk them. But three loop patterns come up so relentlessly — transform every element, keep some elements, boil the list down to one value — that arrays ship with methods that do the looping for you. That's next: map, filter, reduce.
