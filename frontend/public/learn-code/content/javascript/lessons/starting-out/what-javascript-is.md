---
title: What JavaScript Is
---

When you type into a search box and suggestions appear before you press enter; when a form underlines a mistyped email address before you submit it; when a map slides smoothly under your cursor — a program is running on your machine, inside the browser, reacting to every keystroke. That program is written in JavaScript, because JavaScript is the one language every browser on earth agrees to execute.

That monopoly has a consequence for you, sitting here: since your browser already contains everything needed to run JavaScript, every runnable example in this course executes right on the page. No installation, no setup, nothing to download before the first program works.

## A language built in ten days

In 1995, the Netscape browser company decided its product needed a scripting language and gave a programmer named Brendan Eich ten days to produce one. He did. The company then named it JavaScript to ride the marketing wave of Java, a completely separate language that was fashionable that year. The two are related roughly the way car is related to carpet, and the name has been confusing beginners ever since.

The ten-day origin left scars — later in this course you'll meet a few design decisions that only make sense as deadline artifacts — but the language has been repaired and extended continuously for three decades. Its official standard is called ECMAScript, maintained by a committee that ships a new edition every year; this course targets the modern language, and because browsers now update themselves automatically, the JavaScript you'll learn works essentially everywhere.

## What it looks like

Here is a complete JavaScript program:

```javascript run
const secondsPerDay = 60 * 60 * 24;
console.log("Seconds in a day:", secondsPerDay);
```

```output
Seconds in a day: 86400
```

You aren't expected to account for every symbol yet — the next four lessons introduce each part properly. But notice how much you can already read: a quantity gets a name, arithmetic happens, and `console.log` — the language's standard way of displaying something — shows the result. Press the run button and your browser's JavaScript engine, the same machinery that runs every website you visit, executes those two lines and prints the output below them. Change `24` to `7` and run it again; the code on this page is yours to break.

## Not just the page's decoration

JavaScript's original job was small touches — swap an image, validate a form. Its modern job is far bigger: entire applications like Gmail, Google Maps, and Figma are JavaScript programs that happen to live in a browser tab. The language can reach into the page it lives in and rewrite it:

```javascript
document.querySelector("h1").textContent = "JavaScript was here";
```

That line finds the page's top heading and replaces its text. It's shown here without a run button because it needs a page to act on — you'll write code like it, against real pages, in the module called JavaScript in the Browser.

And since 2009 the language hasn't even been confined to browsers. A project called Node.js took the engine out of Chrome and made it a standalone program, so JavaScript now also runs web servers, build tools, and desktop apps — the code editor VS Code is mostly JavaScript. Learning this one language puts you within reach of an unusually wide range of work.

::: note
You will meet the name ECMAScript, and abbreviations like ES6 or ES2022, in documentation and search results. They all refer to editions of the same standard. In everyday speech, everyone just says JavaScript.
:::

```quiz
{
  "question": "Why can the samples in this course run directly on this page?",
  "options": [
    "The site sends your code to a server, which runs it and sends back the result",
    "Your browser contains a JavaScript engine, and the page hands your code to it",
    "The outputs were recorded when the course was written, so nothing actually runs",
    "JavaScript is simple enough that the text of the program is also its output"
  ],
  "answer": 1,
  "explain": "Every browser ships a JavaScript engine — Chrome's is called V8, Firefox's SpiderMonkey — because the web depends on it. The run button executes your code locally, in that engine, which is why edits take effect instantly and no network is involved."
}
```

```quiz
{
  "question": "What is the relationship between Java and JavaScript?",
  "options": [
    "JavaScript is a lightweight version of Java for browsers",
    "They are unrelated languages; the name was a 1995 marketing decision",
    "Java is the compiled form that JavaScript turns into",
    "JavaScript replaced Java when Java was discontinued"
  ],
  "answer": 1,
  "explain": "Netscape named its new language after Java purely to borrow that year's hype. The languages differ in design, syntax details, and purpose, and Java is still alive and widely used — just not in your browser."
}
```

The run button on this page is one of several places JavaScript will execute for you, and knowing the others — the console hiding inside every browser, script tags, and Node — is the business of the next lesson, Running JavaScript.
