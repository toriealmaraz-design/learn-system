---
title: Destructuring and Spread
---

Working with objects means constantly copying pieces of them into local variables: `const name = station.name;`, `const platforms = station.platforms;`, line after line of the same move. JavaScript has syntax that does the unpacking in one statement — *destructuring* — and a mirror-image syntax that packs values *into* arrays and objects: *spread*. Neither adds any new power. Both remove enough friction that modern JavaScript is written with them everywhere, so you need to read them fluently.

## Unpacking an object

Put curly braces on the *left* of an `=` and JavaScript treats them as a pattern to match against the object on the right:

```javascript run
const station = {
  name: "Waverley",
  city: "Edinburgh",
  platforms: 20
};
const { name, platforms } = station;
console.log(name);
console.log(platforms);
```

```output
Waverley
20
```

One line creates two variables, `name` and `platforms`, filled from the properties with those same names. Order doesn't matter and you take only what you need — `city` was simply left in place. The braces here are not an object literal; on the left of `=` they mean "pull these out".

## Defaults for what's missing

Destructure a property that doesn't exist and you get `undefined`, same as ordinary property access. You can supply a fallback with `=` inside the pattern, and it applies only when the property is absent:

```javascript run
const review = { stars: 4, text: "Solid porridge" };
const { stars, author = "anonymous" } = review;
console.log(stars);
console.log(author);
```

```output
4
anonymous
```

`review` has no `author`, so the default steps in. `stars` exists, so its real value wins. Defaults turn "this property is optional" from a paragraph of `if` checks into two characters.

## Unpacking an array

Arrays destructure too, with square brackets on the left. Since arrays have no keys, the match is by position:

```javascript run
const podium = ["Kipchoge", "Bekele", "Kimetto"];
const [gold, silver] = podium;
console.log(gold);
console.log(silver);
```

```output
Kipchoge
Bekele
```

The first variable gets the first element, the second gets the second, and here the third element goes unclaimed. Unlike object destructuring, the names are entirely yours to choose — position is what binds them.

## Destructuring in parameters

The pattern can sit anywhere a variable can — including a function's parameter list. This is the idiom for functions that take a bundle of options:

```javascript run
function describeVehicle({ name, wheels = 4 }) {
  return `${name}: ${wheels} wheels`;
}
console.log(describeVehicle({ name: "cargo bike", wheels: 3 }));
console.log(describeVehicle({ name: "hatchback" }));
```

```output
cargo bike: 3 wheels
hatchback: 4 wheels
```

Callers pass one object and name what they mean; the function unpacks it on arrival, defaults included. Compare that with a function taking four positional parameters, where every call site is a memory test about argument order.

## Spread: unpacking in the other direction

Three dots before an array, written inside an array literal, spread its elements out as if you'd typed them there one by one:

```javascript run
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const week = [...weekdays, "Sat", "Sun"];
console.log(week.length);
console.log(week.join(" "));
```

```output
7
Mon Tue Wed Thu Fri Sat Sun
```

`week` is a *new* array — `weekdays` still has five elements. Spread an array into empty brackets, `[...weekdays]`, and you have a copy you can push to without touching the original.

Objects spread the same way, and it's the standard recipe for "take these settings, override a few":

```javascript run
const defaults = { theme: "light", fontSize: 14 };
const settings = { ...defaults, theme: "dark" };
console.log(settings.theme);
console.log(settings.fontSize);
```

```output
dark
14
```

Properties are copied in order, and when the same key appears twice, the later one wins — so putting `theme: "dark"` after the spread overrides the default, while `fontSize` passes through untouched. Flip the order and the default would win instead. Last write wins is the whole rule.

::: warn
Spread copies one level deep. If a property's value is itself an object or array, the copy and the original share it — change `settings.labels[0]` on such a copy and you've changed the original's too. For flat objects and arrays this never bites; for nested ones, know that a spread copy is *shallow*.
:::

```quiz
{
  "question": "After `const { limit = 50 } = { limit: 0 }`, what is `limit`?",
  "options": [
    "`50`, because a default always applies",
    "`0`, because the property exists — defaults only fill in missing properties",
    "`undefined`",
    "An error — you can't destructure a literal"
  ],
  "answer": 1,
  "explain": "A default applies only when the property is absent (`undefined`). `limit` exists with the value `0`, so `0` it is — falsy, but present."
}
```

```quiz
{
  "question": "What is `{ ...{ size: \"M\", color: \"red\" }, size: \"L\" }`?",
  "options": [
    "`{ size: \"M\", color: \"red\" }` — spread properties can't be overridden",
    "`{ size: \"L\", color: \"red\" }` — the later `size` wins",
    "`{ size: [\"M\", \"L\"], color: \"red\" }` — both values are kept",
    "An error — the key `size` appears twice"
  ],
  "answer": 1,
  "explain": "Duplicate keys are legal in this position, and properties are applied left to right: the explicit `size: \"L\"` comes after the spread, so it overwrites `\"M\"`. Nothing is merged into an array and nothing errors."
}
```

You can now build arrays and objects, reshape them, and take them apart with one-line patterns. One question remains: how does this data leave your program — into a file, across a network — and come back intact? The answer is a text format you can already almost read: JSON.
