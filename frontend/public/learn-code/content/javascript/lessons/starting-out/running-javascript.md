---
title: Running JavaScript
---

A programming language you can't execute is trivia. To learn one, you need a tight loop: type an instruction, run it, see what happens, adjust. This lesson sets up that loop — and because JavaScript lives in the browser, you already own everything required.

## The runner on this page

Every code block in this course with a run button is live. Here is the traditional first program:

```javascript run
console.log("Hello, World");
```

```output
Hello, World
```

One line, three moving parts. `console.log` is a function — a named piece of behavior the language ships with, in this case "display something". The parentheses are how you invoke a function and hand it material to work on. And `"Hello, World"` is a string: a piece of text, wrapped in quotes so JavaScript knows exactly where the text begins and ends. Remove the quotes and it stops being text — it becomes a name JavaScript expects to recognize, and you get an error instead of output.

Give `console.log` several items, separated by commas, and it prints them all on one line with spaces between:

```javascript run
console.log("Estimated total:", 42);
```

```output
Estimated total: 42
```

Notice `42` carries no quotes. It's a number, a different kind of value from text — a distinction the next lesson makes precise.

These blocks are editable. Change the text, run again, break something on purpose and read what the error says. The run-observe-adjust loop is the whole craft in miniature, and this page is a free place to practice it.

## Programs run top to bottom

A program with several lines executes them in order, one at a time:

```javascript run
console.log("First");
console.log("Second");
console.log("Third");
```

```output
First
Second
Third
```

Deterministic and obedient. Nearly everything you'll learn later — conditions, loops, functions — is machinery for bending this one rule: making some lines run only sometimes, or repeatedly, or on demand.

## The console hiding in your browser

The name `console.log` isn't arbitrary. Every browser contains a panel called the console, part of its developer tools. Open it right now: press F12, or right-click any page and choose Inspect, then find the Console tab.

What you get is a live JavaScript prompt attached to whatever page you're on. Type `2 + 2` and press enter; the engine evaluates it and answers 4. Paste any runnable sample from this course and it works there too. And on real websites, this console is where `console.log` messages actually land — professional developers leave it open all day, watching their programs narrate what they're doing.

::: tip
Open the console on a big site like a news homepage. You'll often find log messages, warnings, and the occasional error left behind by the site's own developers. Reading over their shoulders is instructive.
:::

## How real pages load JavaScript

Websites are written in HTML, a language for describing a page's content. JavaScript gets into a page through an HTML tag called `script`:

```html
<!doctype html>
<html>
  <body>
    <h1>My first page</h1>
    <script>
      console.log("The page has loaded");
    </script>
  </body>
</html>
```

Save that as a file ending in `.html`, double-click it, and your browser opens the page, reaches the `script` tag, and runs the JavaScript inside — the message appears in that same developer console. Real sites usually keep their code in separate `.js` files and point the tag at them, but the principle is identical: the browser reads the page, hits a script, and executes it. This course won't need HTML again until the browser module, but it's worth knowing your samples aren't running in some special course-only way — this is just how the web works.

## Outside the browser: Node

The last environment worth naming now is Node.js, mentioned in the previous lesson: the browser's engine repackaged as a standalone program. Install it from nodejs.org, save a line of JavaScript in a file called `hello.js`, and run it from a terminal:

```bash
node hello.js
```

Nothing to do today — the runner on this page covers this entire course. But when you eventually see JavaScript running servers or command-line tools, it's Node underneath.

```quiz
{
  "question": "You open the developer console on a news website and type `2 + 2`. What happens?",
  "options": [
    "Nothing — the console only displays messages, it doesn't accept input",
    "An error, because you don't have permission to run code on someone else's site",
    "The engine evaluates it and shows `4`",
    "The page reloads with your code added to it"
  ],
  "answer": 2,
  "explain": "The console is a live prompt wired to the JavaScript engine running that page. Anything you type is evaluated on the spot, in your own browser — the site's servers never hear about it."
}
```

```quiz
{
  "question": "What does `console.log(\"Items:\", 3)` print?",
  "options": [
    "`Items:3` — the values run together",
    "`Items: 3` — the values, separated by a space",
    "Only `Items:`, because a number can't be printed",
    "An error, because `console.log` accepts exactly one item"
  ],
  "answer": 1,
  "explain": "`console.log` takes any number of comma-separated items and prints them on one line with a single space between each — text and numbers alike."
}
```

You can now run code in four places, which means it's time to write some worth running. That starts with keeping information around and naming it — the subject of the next lesson, Values and Variables.
