---
title: JSON
---

The objects and arrays you build live in your program's memory, and when the program ends, they're gone. To save data to a file, send it to a server, or hand it to another program — possibly one written in a different language — it has to become something universal first: text. JSON, short for JavaScript Object Notation, is that text format. It looks so much like the literals you've been writing that you can already almost read it, and it has become the way data travels on the web, whatever language is on either end.

## From object to text

`JSON.stringify` takes a value and returns its JSON text:

```javascript run
const order = { id: 4712, items: ["tea", "shortbread"], paid: true };
const text = JSON.stringify(order);
console.log(text);
console.log(typeof text);
```

```output
{"id":4712,"items":["tea","shortbread"],"paid":true}
string
```

The result looks like the object literal you started from, but the `typeof` line tells the real story: it's a plain string. You can't write `text.id` any more than you can write it on `"hello"` — the structure is now frozen into characters, ready to be stored or transmitted.

Notice the differences from JavaScript syntax while they're side by side: in JSON, every key is wrapped in double quotes, and only double quotes — never single — mark strings. JSON is deliberately stricter than JavaScript: no trailing commas, no `undefined`, no functions. Strings, numbers, booleans, `null`, arrays, and objects are the complete list of things it can express.

## Making it readable

Squeezed onto one line, JSON is for machines. `JSON.stringify` takes two extra arguments; pass `null` for the second and an indent width for the third, and it pretty-prints:

```javascript run
const order = { id: 4712, items: ["tea", "shortbread"], paid: true };
console.log(JSON.stringify(order, null, 2));
```

```output
{
  "id": 4712,
  "items": [
    "tea",
    "shortbread"
  ],
  "paid": true
}
```

This is the version you'll use when logging a structure to see what's inside it, or writing a config file a human will edit. The second argument has advanced uses you can ignore for now; `null` says "all of it, please".

## From text back to data

`JSON.parse` is the reverse trip. Give it a JSON string and it rebuilds the live value:

```javascript run
const saved = '{"name":"Piazza San Marco","lat":45.4342,"lon":12.3388}';
const place = JSON.parse(saved);
console.log(place.name);
console.log(place.lat > 45);
console.log(typeof place.lat);
```

```output
Piazza San Marco
true
number
```

`saved` is just a string — note it's wrapped in single quotes precisely so the double quotes inside survive. After parsing, `place` is a genuine object: dot access works, and `place.lat` is a real number you can compare and do arithmetic with, not the characters `4`, `5`, `.`. Stringify and parse are a matched pair, and data that makes the round trip comes back structurally identical.

::: warn
`JSON.parse` is unforgiving. Single-quoted strings, a trailing comma, a bare unquoted key — any of these and it throws an error and parses nothing. When JSON you typed by hand refuses to parse, the cause is almost always one of those three.
:::

## What doesn't survive

Since JSON has no way to express functions or `undefined`, `JSON.stringify` silently drops any property holding one:

```javascript run
const player = {
  name: "Rook",
  score: 300,
  greet: function () { return "hi"; },
  lastSeen: undefined
};
console.log(JSON.stringify(player));
```

```output
{"name":"Rook","score":300}
```

No warning — `greet` and `lastSeen` are simply absent from the output. JSON carries data, not behavior. If it matters that a property survives serialization, it must hold one of the six JSON-expressible types.

```quiz
{
  "question": "What does `JSON.parse('{\"count\":3}')` return?",
  "options": [
    "The string `'{\"count\":3}'`, unchanged",
    "An object whose `count` property is the number `3`",
    "An object whose `count` property is the string `\"3\"`",
    "An error — JSON keys can't be parsed into properties"
  ],
  "answer": 1,
  "explain": "`JSON.parse` rebuilds live values from text. `3` appears in the JSON without quotes, so it comes back as a real number — quotes in JSON are exactly what separate strings from numbers."
}
```

```quiz
{
  "question": "Which of these is valid JSON?",
  "options": [
    "`{'city': 'Oslo'}`",
    "`{city: \"Oslo\"}`",
    "`{\"city\": \"Oslo\"}`",
    "`{\"city\": \"Oslo\",}`"
  ],
  "answer": 2,
  "explain": "JSON requires double quotes around every key and every string, and forbids trailing commas. Single quotes and bare keys are legal in JavaScript object literals, which is exactly why they're easy to write into JSON by mistake."
}
```

That completes the module: you can build data in arrays and objects, reshape it, and now ship it anywhere as text. Next, the browser hands you the largest object you've met yet — the page itself, every heading and button reachable as properties you can read and change. That's The DOM.
