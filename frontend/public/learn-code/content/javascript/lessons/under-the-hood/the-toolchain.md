---
title: The Toolchain
---

Every sample in this course has run in a sandbox one button-press away. That was the point — but it hid something. Open a job posting or a framework tutorial and you'll meet a wall of proper nouns: Node, npm, Vite, ESLint, Prettier, TypeScript. None of them are JavaScript, and all of them are how JavaScript gets written for a living. This lesson is a guided tour of that wall, so the names stop being noise.

## Node: JavaScript with no browser attached

Node is a program that runs JavaScript files directly on your machine — same language, same engine that Chrome uses (V8), but with no page around it. There's no `document`, no `window`, no DOM at all; in exchange, Node code can read files, talk to databases, and listen for network requests, which browsers rightly forbid. It's how JavaScript became a language for servers and command-line tools, not just pages. One program can even check which room it's standing in:

```js run
const inBrowser = typeof window !== "undefined";
if (inBrowser) {
  console.log("running in a browser");
} else {
  console.log("running in Node");
}
```

Press Run above and the sandbox answers `running in a browser`. Save the same four lines as `where.mjs` on a machine with Node installed, open a terminal, and:

```bash
node where.mjs
```

It prints `running in Node`. One language, two rooms — everything from this course except the DOM and `fetch`-adjacent browser APIs works identically in both.

## npm: code written by other people

Node ships with a second command, `npm`, which installs *packages* — published bundles of JavaScript — from a public registry of about three million of them. Date libraries, chart renderers, entire frameworks: nearly anything you'd rather not write yourself. A project that uses packages describes itself in a file called `package.json` at its root:

```json
{
  "name": "trail-log",
  "type": "module",
  "dependencies": {
    "dayjs": "^1.11.10"
  }
}
```

The `dependencies` list is the project's shopping list. Running one command reads it, downloads each package into a folder called `node_modules`, and keeps the list updated when you add more:

```bash
npm install dayjs
```

After that, the import syntax from the Modules lesson reaches installed packages by bare name:

```js
import dayjs from "dayjs";

console.log(dayjs().format("YYYY-MM-DD"));
```

The habit that matters: `node_modules` is disposable and enormous, so it's never shared or committed — anyone with your `package.json` can rebuild it with a single `npm install`. The list is the truth; the folder is a cache.

## Bundlers and dev servers

Browsers can load modules one file at a time, but a real app might have hundreds of modules plus packages, and hundreds of little downloads make pages slow. A *bundler* solves this: it starts at your entry file, follows every `import`, and squeezes the result into a few optimized files — minified, with whitespace and long variable names stripped for size. The current favorite is Vite, which also runs a *dev server* while you work: it serves your app at a local address and reloads the page the instant you save a file. You'll meet Vite in the first ten minutes of almost any modern framework tutorial.

## The proofreaders

Two more tools sit in nearly every project, both aimed at code quality rather than code delivery. **Prettier** is a formatter: it rewrites your files into one consistent style — indentation, quotes, line breaks — so nobody spends a code review arguing about commas. **ESLint** is a linter: it reads your code looking for likely bugs and bad habits — a variable declared and never used, a `==` where your team mandates `===`, an unreachable branch — and flags each one with a named rule. Formatters fix taste; linters catch mistakes. Most teams run both automatically on every save or commit.

The last name on the wall, TypeScript, is bigger than a tool — it's a whole layer on top of the language, and it gets a proper introduction in the next lesson.

::: tip
You don't need to memorize any of this to keep writing JavaScript — but when a tutorial says "run `npm install` and `npm run dev`", you now know exactly what's happening: restore the package list, then start Vite's dev server.
:::

```quiz
{
  "question": "What does `npm install dayjs` actually do?",
  "options": [
    "Downloads the package into the project's `node_modules` folder and records it in `package.json`",
    "Installs dayjs into the browser so every website can use it",
    "Adds dayjs to Node itself, making it available to all projects on the machine",
    "Compiles dayjs into your own source files"
  ],
  "answer": 0,
  "explain": "npm installs per-project: files go to that project's `node_modules`, and the dependency is recorded in `package.json` so anyone can rebuild the folder later with a bare `npm install`. Nothing is added to the browser, to Node itself, or to your source code."
}
```

```quiz
{
  "question": "What problem does a bundler like Vite solve?",
  "options": [
    "Browsers can't run JavaScript unless it's bundled first",
    "It follows your imports and combines many modules into a few optimized files, so the browser makes far fewer downloads",
    "It translates JavaScript into a faster language before shipping",
    "It removes the need for a `package.json`"
  ],
  "answer": 1,
  "explain": "Browsers run plain modules fine — the Modules lesson proved it. The problem is scale: hundreds of files means hundreds of requests. A bundler collapses the module graph into a few minified files. It's still JavaScript at the end, just packed for travel."
}
```

That's the workshop; the tools will feel obvious the first time a project makes you use them. One lesson remains — a map of the territory this course didn't cover, and how to choose your road through it. Next: Where to Go Next.
