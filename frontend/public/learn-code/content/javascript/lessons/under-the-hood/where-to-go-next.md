---
title: Where to Go Next
---

Take stock for a moment, because the inventory is real. You can store and transform data, branch and loop, write functions that build other functions, work arrays and objects with the grain, rewrite a live page, respond to clicks, wait on the network without freezing anything, organize code into modules and classes — and, as of this module, you know what the machine is doing underneath while you do it. That's not "beginner JavaScript". That's JavaScript.

One last program, in the spirit of the course:

```js run
const course = new Map([
  ["Starting Out", 5],
  ["Logic and Loops", 5],
  ["Functions", 5],
  ["Arrays and Objects", 5],
  ["JavaScript in the Browser", 5],
  ["Asynchronous JavaScript", 5],
  ["Modern JavaScript", 5],
  ["Under the Hood", 5]
]);

let total = 0;
for (const [, lessonCount] of course) {
  total += lessonCount;
}

console.log(`${course.size} modules, ${total} lessons, 0 left`);
```

```output
8 modules, 40 lessons, 0 left
```

The question is what to do with it. Here's the honest map.

## First, build something

Before any new syllabus: build a thing you'd actually use, start to finish, with only what you know. A tip splitter. A page that tracks which plants you've watered, remembering via `localStorage`. A card that `fetch`es tomorrow's weather. Every skill in this course covers those completely — and building without a lesson to lean on is where the material stops being something you've read and becomes something you have. Expect to hit walls; hitting walls with a search engine and an error message is the actual job.

## The three roads

**The browser road** leads to frameworks. In Building a Widget you kept the page in sync with your data by hand — every change meant carefully updating the right elements. Frameworks exist because that bookkeeping drowns large apps. In React, currently the most common, you describe what the page should look like for a given state, and the framework does the updating:

```jsx
function WelcomeBadge({ name }) {
  return <p>Welcome back, {name}</p>;
}
```

That HTML-inside-JavaScript syntax is JSX, and a build tool — Vite, from last lesson — turns it into ordinary function calls. Svelte and Vue walk the same road with different accents; learning any one makes the others familiar.

**The server road** runs on Node. The same language you know, now answering network requests:

```js
import { createServer } from "node:http";

createServer((request, response) => {
  response.end("Hello from your own server");
}).listen(3000);
```

Five lines and it's listening on a port. What separates this from a real backend — routing, databases, sessions — is what frameworks like Express and Fastify add. If you liked the async module best, this is your road.

**The types road** is TypeScript: JavaScript plus type annotations, checked before the code ever runs, then compiled to plain JavaScript for browsers and Node:

```ts
function totalPrice(prices: number[]): number {
  return prices.reduce((sum, price) => sum + price, 0);
}
```

Call `totalPrice(["4.50", "2.25"])` and TypeScript refuses at compile time — the string-price bug from Coercion in Depth, caught before it exists. Most professional JavaScript is now written this way, and every hour you've spent on JavaScript counts, because TypeScript *is* JavaScript underneath.

There's no wrong order. Browser road if you want to see what you build; server road if you want to power it; types road alongside either, once your projects grow past a few files.

## Habits that compound

Keep MDN (developer.mozilla.org) as your reference — it's the documentation this course has been quietly paraphrasing, and reading it fluently is a skill you now have. Keep reading error messages the way you learned to in module one: they name the problem more often than not. And read code you didn't write — open the source of a small library you use; you'll be surprised how much of it is `map`, closures, and promises you can already follow.

```quiz
{
  "question": "What is TypeScript?",
  "options": [
    "A faster language that browsers run instead of JavaScript",
    "JavaScript with type annotations, checked ahead of time and compiled to plain JavaScript",
    "A framework for building user interfaces, like React",
    "A stricter mode of JavaScript you enable with a comment"
  ],
  "answer": 1,
  "explain": "TypeScript is a superset: your JavaScript is already valid TypeScript. You add type annotations, the compiler checks them and reports mismatches before anything runs, then it strips the annotations and emits ordinary JavaScript — browsers never see TypeScript itself."
}
```

```quiz
{
  "question": "Why do frameworks like React exist?",
  "options": [
    "Browsers can't update the DOM without a framework",
    "They make JavaScript itself run faster",
    "Keeping the page in sync with changing data by hand becomes unmanageable as apps grow, so frameworks automate it",
    "They replace the need to learn the DOM at all"
  ],
  "answer": 2,
  "explain": "You've done the manual version: find the element, update it, keep every copy of the data in agreement. Frameworks let you declare what the page should be for a given state and handle the DOM updates for you. The DOM knowledge still matters — it's what the framework is driving."
}
```

That's the course. From here it's projects, documentation, error messages, and other people's code — the same loop you've been practicing for forty lessons, just without the safety rails. The language is yours now; go build something with it.
