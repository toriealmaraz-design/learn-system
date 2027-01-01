---
title: Maps and Sets
---

You've been using plain objects as lookup tables since the objects lesson, and for a fixed-shape record — a place with a `name`, a `lat`, a `lon` — that's exactly right. But press an object into service as a *growing* table, where entries come and go at runtime, and the fit gets awkward: every key is forced to be a string, counting the entries takes a detour through `Object.keys`, and there's always the nagging chance a key collides with something an object already has built in. JavaScript ships two collections designed for precisely this work.

## Map

A `Map` is a table of key–value pairs with an honest API: `set` to add, `get` to look up, `has` to check, `delete` to remove, and a `size` property that just tells you.

```js run
const stock = new Map();
stock.set("espresso beans", 12);
stock.set("oat milk", 4);
stock.set("paper cups", 300);

console.log(stock.get("oat milk"));
console.log(stock.has("croissants"));
console.log(stock.size);
```

```output
4
false
3
```

Every operation says what it does. `get` on a missing key returns `undefined` rather than throwing, and `has` is the polite way to ask first. Note that keys hold spaces and any other characters without ceremony — there's no dot-access syntax to satisfy, because there's no dot access at all.

## Keys that aren't strings

The deeper difference: a Map key can be *any* value. A plain object converts every key to a string, and for object keys that conversion is fatal — every object becomes the same string, `"[object Object]"`, so they'd all overwrite one another. A Map keeps them distinct:

```js run
const seatOf = new Map();
const amara = { name: "Amara" };
const jonas = { name: "Jonas" };

seatOf.set(amara, "12A");
seatOf.set(jonas, "12B");

console.log(seatOf.get(amara));
```

```output
12A
```

Attaching data *to* particular objects without modifying them — a seat per passenger, a click count per button element — is a genuinely useful trick, and it's simply impossible with a plain object as the table.

## Looping over a Map

A Map remembers insertion order and works directly with `for...of`, handing you each entry as a two-item `[key, value]` array — which destructures right in the loop head:

```js run
const medals = new Map([
  ["gold", 3],
  ["silver", 5],
  ["bronze", 4]
]);

for (const [medal, count] of medals) {
  console.log(`${medal}: ${count}`);
}
```

```output
gold: 3
silver: 5
bronze: 4
```

The same array-of-pairs shape passed to `new Map` here also comes back out, so a Map round-trips cleanly to the array world when you need `map` or `filter`.

## Set

A `Set` is a collection that stores each value at most once. Add the same value twice and the second add is a no-op:

```js run
const scans = ["A417", "B203", "A417", "C555", "A417"];
const uniqueBadges = new Set(scans);

console.log(uniqueBadges.size);
console.log(uniqueBadges.has("B203"));
console.log([...uniqueBadges].join(", "));
```

```output
3
true
A417, B203, C555
```

Feed a Set an array and duplicates evaporate — five door scans, three actual people. `add`, `has`, `delete`, and `size` round out the API, and `has` is fast even when the set holds millions of entries, which is why "have I seen this before?" is Set's signature job. The last line shows the standard finishing move: spread the Set into an array when you want the unique values back in array form. `[...new Set(items)]` is the idiomatic one-line dedupe, and you'll meet it in the wild often.

::: tip
Keep using plain objects for fixed-shape records, especially anything travelling as JSON — `JSON.stringify` understands objects, not Maps. Reach for Map or Set when the data is a collection that grows and shrinks with keys you don't know in advance.
:::

```quiz
{
  "question": "You use two different objects as keys on a *plain object* acting as a table. What happens?",
  "options": [
    "It works — objects accept any value as a key",
    "Both keys become the string `\"[object Object]\"`, so the second entry overwrites the first",
    "A TypeError, because object keys must be strings",
    "The object silently ignores the second entry"
  ],
  "answer": 1,
  "explain": "Plain objects stringify every key, and all ordinary objects stringify to the same `\"[object Object]\"`. No error is thrown — the entries just collide. A Map compares the keys themselves, so it keeps both."
}
```

```quiz
{
  "question": "What is `new Set([\"a\", \"b\", \"a\"]).size`?",
  "options": [
    "`3`, because three items went in",
    "`2`, because a Set stores each value only once",
    "`1`, because only duplicated values are kept",
    "`0`, until you call `add` yourself"
  ],
  "answer": 1,
  "explain": "A Set discards duplicates on the way in: `\"a\"` is stored once no matter how many times it appears. Two distinct values remain."
}
```

Notice what just happened quietly: `for...of` and spread, which you learned on arrays, worked on a Map and a Set without modification. That's not luck — it's a contract, and once you know it you can build your own things that honor it. Next: Iterators and Generators.
