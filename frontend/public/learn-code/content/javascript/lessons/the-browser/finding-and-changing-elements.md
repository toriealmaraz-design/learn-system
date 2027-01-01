---
title: Finding and Changing Elements
---

In the last lesson you reached a paragraph by walking the tree: `document.body.children[1]`. It worked, but it's a trap. The moment anyone adds an element above that paragraph, every index shifts and your code silently grabs the wrong thing. Counting positions is how you *store* a tree, not how you *use* one. What you want is to describe an element — "the heading with the id `headline`", "every paragraph" — and let the browser do the finding.

Browsers already have a description language for elements: CSS selectors, the same notation stylesheets use to decide what gets styled. JavaScript borrows it wholesale through one method.

## querySelector

Suppose the page contains this:

```html
<h1 id="headline">Storm warning</h1>
<p class="lead">Winds up to 90 km/h expected tonight.</p>
<p>Ferries are cancelled until morning.</p>
```

`document.querySelector` takes a selector string and returns the first element that matches it:

```javascript
const headline = document.querySelector("#headline");
const lead = document.querySelector(".lead");
const firstParagraph = document.querySelector("p");
```

Three selector forms cover most everyday work. A `#` prefix matches by *id* — the `id` attribute is meant to be unique on a page, so `#headline` names one specific element. A `.` prefix matches by *class* — the `class` attribute is designed to be shared, so `.lead` means "anything wearing the `lead` label". A bare name like `p` matches by tag. When several elements match, you get the first one in page order; `firstParagraph` here is the winds paragraph, not the ferries one.

When *nothing* matches, `querySelector` returns `null` — quietly, with no error.

::: warn
The error arrives later, at the point of use: `document.querySelector("#hedline").textContent` throws `TypeError: Cannot read properties of null`. When you see that message, the line it points at is rarely the culprit — the real bug is the misspelled or mistimed selector that produced the `null`. Check the query first.
:::

## Reading and writing textContent

Once you hold an element, its `textContent` property is the text inside it. Read it like any property; assign to it and the page updates on the spot, exactly as `document.title` did:

```javascript
console.log(headline.textContent);
headline.textContent = "Storm downgraded to a stiff breeze";
```

Assigning replaces everything inside the element, including any nested tags. You'll also meet a sibling property called `innerHTML`, which treats the string you assign as HTML to be parsed. It has real uses, but reaching for it with text a user typed is a classic security hole — the user's text gets executed as markup. `textContent` treats everything as plain text, which is almost always what you want.

## Many at once: querySelectorAll

`querySelector` stops at the first match. Its plural, `querySelectorAll`, returns *all* matches in a collection called a NodeList:

```javascript
const paragraphs = document.querySelectorAll("p");
console.log(paragraphs.length);
for (const paragraph of paragraphs) {
  paragraph.style.color = "darkred";
}
```

A NodeList behaves like an array for the things you'll usually do — it has a `length`, and `for...of` walks it — though it lacks most array methods, so convert with `Array.from` if you ever need `map` or `filter`.

The loop body shows the second changing tool: `style`. Every element's `style` property is an object of its inline CSS, one property per CSS property, with names converted from CSS's `background-color` style to JavaScript's `backgroundColor`, since hyphens can't appear in property names.

## Classes beat inline styles

Setting `style` directly works, but it scatters design decisions through your JavaScript. The tidier habit: define the look once in a CSS class, and use JavaScript only to decide *who is wearing the class*. Every element has a `classList` object for exactly this:

```javascript
headline.classList.add("urgent");
headline.classList.remove("urgent");
headline.classList.toggle("urgent");
```

`add` and `remove` do what they say and are safe to repeat — adding a class the element already has is a no-op, not an error. `toggle` flips: on if off, off if on, which is the natural shape for dark-mode switches, collapsing menus, and anything else with two states.

## Practice on pages you didn't write

Everything above works in the developer console on any website, because every website is made of the same movable parts. Open the console on a news site and run:

```javascript
document.querySelector("h1").textContent = "Quiet news day";
```

The headline changes — in your browser only, until you reload. Five minutes of this kind of vandalism teaches more than an hour of reading: query something, change it, watch the page obey.

```quiz
{
  "question": "What's the difference between `querySelector(\"#total\")` and `querySelector(\".total\")`?",
  "options": [
    "None — `#` and `.` are interchangeable prefixes",
    "`#total` matches by id, which should be unique; `.total` matches by class, which many elements can share",
    "`#total` finds all matches while `.total` finds only the first",
    "`#total` searches the whole page while `.total` searches only the body"
  ],
  "answer": 1,
  "explain": "The prefix picks the attribute being matched: `#` for the `id` attribute, `.` for the `class` attribute. Both forms return only the first matching element — the plural search is `querySelectorAll`."
}
```

```quiz
{
  "question": "No element on the page has the id `sidebar`. What does `document.querySelector(\"#sidebar\").textContent` do?",
  "options": [
    "Returns `undefined`",
    "Returns an empty string",
    "Throws a TypeError, because the query returned `null` and `null` has no properties",
    "Returns `null`"
  ],
  "answer": 2,
  "explain": "A failed query returns `null` without complaint. The crash comes one step later, when you read `.textContent` off that `null`. When you see `Cannot read properties of null`, suspect the selector, not the property."
}
```

You can now find any element and change it — but only while your script is running, top to bottom, once, at page load. Real pages change when *the user* does something, at times your script can't predict. Arranging for code to run at those moments is the subject of the next lesson: Events.
