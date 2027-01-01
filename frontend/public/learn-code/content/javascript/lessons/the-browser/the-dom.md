---
title: The DOM
---

Every program you've written in this course prints to the console and stops. That was the right training ground, but nobody visits a website to read its console. The page itself — the headings, the buttons, the text — is the real output surface of browser JavaScript, and to change a page from code you first need to know what a page actually *is* once the browser has loaded it.

It is not the HTML text. The browser reads the HTML once, builds a structure of objects from it, and works from that structure ever after. The structure is called the DOM — the Document Object Model — and everything JavaScript does to a page, it does by changing DOM objects.

## From text to tree

Here is a small page, the kind you first saw back in Running JavaScript:

```html
<!doctype html>
<html>
  <body>
    <h1>Tide times</h1>
    <p>High tide at 14:32.</p>
    <ul>
      <li>Bring the kayak in</li>
      <li>Check the mooring</li>
    </ul>
  </body>
</html>
```

Look at the nesting. `body` contains three things: a heading, a paragraph, and a list. The list in turn contains two list items. Nesting like that forms a *tree*: one root (`html`) that contains everything, branching down through containers to the leaves. Each piece — `body`, `h1`, `li` — is called an *element*. The `ul` is the *parent* of the two `li` elements; they are its *children*, and each other's *siblings*. Documentation about the DOM uses these family-tree words constantly, so it's worth letting them settle now.

## You could build this tree yourself

A tree of objects sounds exotic until you notice you already own every part needed to make one: an object for each element, an array for its children.

```javascript run
const page = {
  tagName: "BODY",
  children: [
    { tagName: "H1", text: "Tide times" },
    { tagName: "P", text: "High tide at 14:32." }
  ]
};
for (const child of page.children) {
  console.log(child.tagName, "-", child.text);
}
```

```output
H1 - Tide times
P - High tide at 14:32.
```

This is a toy, but it's an honest one. The real DOM is this idea taken seriously: every element on the page is an object, each child could carry a `children` array of its own, and alongside `tagName` and the text there are dozens more properties — styling, size, position, attributes. Walking the real tree feels exactly like the loop above.

## Meet document

The browser hands every script a global object called `document`: the root of the tree, prebuilt and waiting before your first line runs. These lines read from it:

```javascript
console.log(document.title);
console.log(document.body.children.length);
console.log(document.body.children[0].tagName);
```

There's no run button on that block, and there won't be for most samples in this module — the course runner gives you a console but no page to attach `document` to. You don't need one, though, because every browser ships a live console: open it on any website (F12, then the Console tab) and paste the lines. `document.title` is the text shown in the browser tab. `document.body` is the `body` element as an object, and `children` holds its child elements — an array-like collection you can index and measure like the arrays you know.

## The tree is live

Reading the tree is half the story. The DOM is *live*: assign to a property and the browser redraws the page to match, immediately.

```javascript
document.title = "Quiet news day";
document.body.style.background = "lavender";
```

Paste those into the console on any site and watch the tab rename itself and the page turn lavender. Notice what didn't happen: no save step, no refresh. The tree is not a description of the page — the tree *is* the page, and the pixels follow it around.

::: note
You've changed your browser's copy and nothing else. The site's server never hears about it, and nobody else sees it. Reload, and the browser re-reads the original HTML and builds a fresh tree — your lavender is gone.
:::

This is the whole model of browser programming. HTML declares the starting shape of the tree; JavaScript reads and rewrites the tree while the page is open; the browser keeps the screen in sync. Every interactive page you've ever used — collapsing menus, live search results, the number on a shopping-cart icon — is a script editing this tree.

```quiz
{
  "question": "What is the DOM?",
  "options": [
    "The HTML file stored on the website's server",
    "The tree of objects the browser builds from the HTML when it loads a page",
    "A special JavaScript syntax for writing HTML inside scripts",
    "The panel in the developer tools where log messages appear"
  ],
  "answer": 1,
  "explain": "The browser parses the HTML text once, builds a tree of objects from it, and works from that tree ever after. JavaScript changes the page by changing those objects; the console panel is a separate tool for messages."
}
```

```quiz
{
  "question": "You open the console on a news site and run `document.title = \"Fixed it\"`. What happens?",
  "options": [
    "The text in your browser tab changes, until you reload the page",
    "The change is saved to the news site for every visitor",
    "An error — pages are read-only from the console",
    "Nothing visible until you refresh the page"
  ],
  "answer": 0,
  "explain": "The DOM is live, so the tab updates the moment you assign — but only in your browser's copy of the tree. Reloading re-parses the site's original HTML and rebuilds the tree without your change."
}
```

`document.body.children[1]` does reach the tide-times paragraph, but counting your way through a tree is brittle — add one element above it and every index shifts. What you want is to *describe* the element you're after and let the browser go find it. That's next: Finding and Changing Elements.
