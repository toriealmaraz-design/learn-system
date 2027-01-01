---
title: Objects
---

An array stores values by position, and for a list of quiz scores that's exactly right. But try storing a *book* in an array — `["Snow Crash", "Neal Stephenson", 440]` — and the positions mean nothing. Is slot 2 the page count or the year? You'd have to remember, and every reader of your code would have to remember with you. What you want is values stored by *name*. That is an object: a collection of key–value pairs.

## Key–value pairs

You write an object as curly braces around `key: value` pairs, separated by commas. You read a value back with a dot and the key's name:

```javascript run
const book = {
  title: "Snow Crash",
  author: "Neal Stephenson",
  pages: 440
};
console.log(book.title);
console.log(book.pages);
```

```output
Snow Crash
440
```

Each pair is called a *property*: `title` is a key, `"Snow Crash"` is its value, and together they're the `title` property of `book`. Keys are names you choose; values can be any type — strings, numbers, booleans, arrays, even other objects. Where an array answers "what's at position 3?", an object answers "what's the author?". Self-describing beats memorized.

## Brackets, for when dots can't

Dot access requires you to spell the key out literally in the code. But sometimes the key you want is itself sitting in a variable — it arrived from user input, or came out of a loop. Square brackets accept any expression that produces a key:

```javascript run
const stock = { apples: 12, pears: 4 };
const item = "pears";
console.log(stock[item]);
console.log(stock["apples"]);
```

```output
4
12
```

`stock[item]` looks up whatever string `item` holds — here `"pears"` — while `stock.item` would look for a key literally named `item` and find nothing. That distinction is the classic beginner trap with objects: the dot takes the name at face value; the brackets evaluate what's inside them first. Brackets also handle keys that aren't valid variable names, like `"first name"` with its space.

## Objects change too

Like arrays, objects declared with `const` can still be modified — you can update a property with assignment, and create a brand-new property the same way:

```javascript run
const thermostat = { target: 20 };
thermostat.target = 22;
thermostat.mode = "heat";
console.log(thermostat.target);
console.log(thermostat.mode);
console.log(thermostat.humidity);
```

```output
22
heat
undefined
```

Assigning to `thermostat.mode` didn't error even though no such property existed — it simply created one. And reading `thermostat.humidity`, which was never set, didn't error either: it produced `undefined`.

::: warn
A missing property is not an error, just `undefined` — and that silence cuts both ways. Misspell a key when *reading* and you get `undefined` where you expected data; misspell it when *writing* and you create a second, wrongly-named property while the real one sits unchanged. If a value is mysteriously `undefined`, check your spelling before anything else.
:::

## Arrays of objects

Here is the shape nearly all real-world data takes: an array where every element is an object with the same keys. A contact list, search results, rows from a spreadsheet — all arrays of objects. Everything you know about arrays applies, including `filter`:

```javascript run
const contacts = [
  { name: "Priya", city: "Leeds" },
  { name: "Marco", city: "Turin" },
  { name: "Sofia", city: "Leeds" }
];
for (const contact of contacts) {
  console.log(`${contact.name} lives in ${contact.city}`);
}
const inLeeds = contacts.filter(contact => contact.city === "Leeds");
console.log(inLeeds.length);
```

```output
Priya lives in Leeds
Marco lives in Turin
Sofia lives in Leeds
2
```

The loop hands you one object at a time, and dot access does the rest. The `filter` line reads almost like the question it answers: which contacts have a `city` of `"Leeds"`?

## Asking an object for its keys

Sometimes you don't know an object's keys in advance and need to walk whatever it has. `Object.keys` returns an object's keys as an array of strings — and an array is something you already know how to loop over:

```javascript run
const grades = { maths: 71, physics: 88, art: 94 };
for (const subject of Object.keys(grades)) {
  console.log(`${subject}: ${grades[subject]}`);
}
```

```output
maths: 71
physics: 88
art: 94
```

Note the bracket lookup inside the loop — `subject` is a variable holding a key, exactly the situation brackets exist for.

```quiz
{
  "question": "Given `const dog = { breed: \"whippet\" }` and `const key = \"breed\"`, what does `dog.key` evaluate to?",
  "options": [
    "\"whippet\", because `key` holds \"breed\"",
    "`undefined`, because the dot looks for a property literally named `key`",
    "An error, because `dog` has no property `key`",
    "\"breed\", the name of the property"
  ],
  "answer": 1,
  "explain": "Dot access never evaluates variables — `dog.key` means \"the property named key\", which doesn't exist, so the result is `undefined`, not an error. To use the variable, write `dog[key]`."
}
```

```quiz
{
  "question": "After `const cabin = { beds: 4 }` runs, what does `cabin.wifi = true` do?",
  "options": [
    "Throws an error, because `cabin` was declared with `const`",
    "Throws an error, because `wifi` doesn't exist yet",
    "Creates a new `wifi` property on the object, set to `true`",
    "Nothing — assignments to missing properties are ignored"
  ],
  "answer": 2,
  "explain": "Assigning to a property that doesn't exist creates it. `const` only forbids reassigning the variable `cabin` itself, not changing the object it points to."
}
```

You'll spend a lot of time pulling values out of objects — `contact.name` here, `contact.city` there — and JavaScript has dedicated syntax that makes the pulling-out almost effortless. That's next: Destructuring and Spread.
