---
title: localStorage
---

The packing list from the last lesson has an embarrassing weakness: refresh the page and it's empty. Nothing you did was wrong — that's simply what pages are. Every variable, every element you created, lives inside the page's JavaScript environment, and navigating away demolishes the whole environment. The next load starts from the original HTML, which contains an empty `ul`.

For state that should outlive the page, browsers give each site a small key–value store on the user's machine called `localStorage`. It survives reloads, closed tabs, and switching the computer off.

## setItem and getItem

```javascript
localStorage.setItem("theme", "dark");
console.log(localStorage.getItem("theme"));
localStorage.removeItem("theme");
```

No run button here or on the other storage samples — the course runner has no site to attach a store to. Paste them into the developer console on any page instead. `setItem` writes a value under a key, `getItem` reads it back, `removeItem` deletes one entry, and `localStorage.clear()` wipes the site's whole store. Reading a key that was never set returns `null` — quietly, like `querySelector` with no match.

Two properties make this different from an ordinary object. It persists: close the browser, come back tomorrow, and `getItem("theme")` still says `"dark"`. And it's fenced per site: each origin gets its own store, and no site can read another's.

::: tip
The developer tools show the store live: the Application tab in Chrome and Edge, Storage in Firefox, under "Local storage". Keep it open while you experiment and watch keys appear as `setItem` runs.
:::

## Everything becomes a string

`localStorage` stores strings and nothing else. Hand `setItem` any other value and it gets converted to a string on the way in — and what you get back out is that string. Store the number `7`, and you'll be handed `"7"`. Whether that matters depends entirely on what you do next:

```javascript run
const stored = String(7);
console.log(stored + 1);
console.log(Number(stored) + 1);
```

```output
71
8
```

`"7" + 1` concatenates, exactly the string-glue behavior you met back in the Strings lesson, so a counter read straight from storage climbs 7, 71, 711. For numbers the fix is a `Number()` call on the way out. For arrays and objects there is no such easy rescue — an array stuffed into `setItem` comes back as something like `"socks,head torch,map"`, its structure flattened into a comma-glued string.

## JSON: structure in, structure out

You already know a format built to carry structure through a strings-only channel: JSON. `localStorage` is exactly such a channel, and `JSON.stringify` and `JSON.parse` are the ends of the pipe:

```javascript run
const items = ["head torch", "water filter", "map"];
const saved = JSON.stringify(items);
console.log(saved);
console.log(typeof saved);
const restored = JSON.parse(saved);
console.log(restored.length);
```

```output
["head torch","water filter","map"]
string
3
```

`stringify` turns the array into one string that preserves its shape; `parse` turns that string back into a real array. The storage pattern is always this sandwich — stringify going in, parse coming out, with one guard for the very first visit, when the key doesn't exist yet and `getItem` returns `null`:

```javascript
localStorage.setItem("packing-list", JSON.stringify(items));

let loaded = [];
const raw = localStorage.getItem("packing-list");
if (raw !== null) {
  loaded = JSON.parse(raw);
}
```

## Making the packing list stick

Back to the widget. Persistence needs two additions: save the list whenever it changes, and load it when the page opens. Saving is a function that reads the current entries out of the DOM and stores them:

```javascript
const saveList = () => {
  const texts = [];
  for (const entry of list.children) {
    texts.push(entry.textContent);
  }
  localStorage.setItem("packing-list", JSON.stringify(texts));
};
```

Call `saveList()` in the two places the list changes: at the end of the submit handler, and inside each entry's click listener right after `entry.remove()`.

Loading takes one small refactor. The submit handler currently both *decides* to add an item and *builds* it. Move the building lines — `createElement` through `append` — into their own function, `addEntry(text)`, and have the submit handler call it. Now startup can reuse the same function:

```javascript
const raw = localStorage.getItem("packing-list");
if (raw !== null) {
  for (const text of JSON.parse(raw)) {
    addEntry(text);
  }
}
```

Wire those in, reload, add some items, reload again — and the list is still there. That refactor is worth doing with your own hands rather than reading a finished listing; if the page comes up blank, the Application tab will tell you whether the saving half or the loading half is at fault.

::: warn
`localStorage` is a convenience store, not a database. It lives in one browser on one machine — the same list won't follow the user to their phone. The user can erase it by clearing site data, private windows discard it on close, and anyone at the keyboard can read it through the developer tools, so never put passwords or anything secret in it.
:::

```quiz
{
  "question": "After `localStorage.setItem(\"visits\", 3)`, what is `localStorage.getItem(\"visits\") === 3`?",
  "options": [
    "`true` — you get back exactly what you stored",
    "`false` — `getItem` returns the string `\"3\"`, and a string is never `===` a number",
    "An error, because `setItem` only accepts strings",
    "`null`, because numbers can't be stored"
  ],
  "answer": 1,
  "explain": "`setItem` converts every value to a string on the way in rather than erroring, and `getItem` always returns strings (or `null`). Strict equality between `\"3\"` and `3` is `false`; convert with `Number()` when you need the number back."
}
```

```quiz
{
  "question": "On a user's first-ever visit, what does `localStorage.getItem(\"packing-list\")` return?",
  "options": [
    "An empty string",
    "`undefined`",
    "`null`",
    "It throws, because the key doesn't exist"
  ],
  "answer": 2,
  "explain": "A missing key is not an error — `getItem` returns `null`. That's why the loading code checks for `null` before calling `JSON.parse`; skipping the guard is the classic first-visit bug."
}
```

Step back and look at what your widget does now: it draws itself from storage, then spends the rest of its life waiting — for a submit, for a click — springing to work only when the browser calls your listeners. JavaScript does all of this on a single thread, and yet the page never freezes while it waits. How that trick works is the subject of the next module, starting with The Event Loop.
