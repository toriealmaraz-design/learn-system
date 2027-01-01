---
title: Building a Widget
---

You've now met the DOM, element queries, and events as separate ideas. Real pages are those ideas composed, and composition is a skill of its own — knowing what to build first, how to check each step, where the pieces join. So this lesson builds one complete widget from an empty file: a packing list. Type an item, press Enter, and it appears; click an item, and it's gone. Small, but genuinely real — a to-do app, a shopping cart, and a comment box all have this exact skeleton.

## The skeleton

Create a file called `packing.html` with this in it, and open it in your browser:

```html
<!doctype html>
<html>
  <body>
    <h1>Packing list</h1>
    <form id="pack-form">
      <input id="item-field" placeholder="Add an item" />
      <button>Add</button>
    </form>
    <ul id="pack-list"></ul>
    <script>
    </script>
  </body>
</html>
```

Three working parts. The form wraps the text field and the button together, which buys us something from the last lesson: `"submit"` fires whether the user clicks Add or presses Enter in the field, so one listener will cover both. The `ul` is deliberately empty — the whole point is that JavaScript will fill it. And the `script` tag is where the rest of this lesson goes.

::: note
The script sits at the *bottom* of `body` on purpose. The browser executes a script the moment it reaches the tag, so a script placed above the form would run before the form exists — and `querySelector` would return `null`. Bottom-of-body is the simple, reliable placement: by then, every element above it is built.
:::

## Wire it up, then prove it

Professionals don't write twenty-five lines and then find out none of them work. They build the smallest step that can be verified, verify it, and repeat. Step one: grab the three elements and confirm the form event actually reaches us. Inside the `script` tag:

```javascript
const form = document.querySelector("#pack-form");
const field = document.querySelector("#item-field");
const list = document.querySelector("#pack-list");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("You typed:", field.value);
});
```

Reload the page, open the console (F12), type `socks`, press Enter. If `You typed: socks` appears, the plumbing works. The `preventDefault` call matters more here than ever: without it, submitting performs the browser's default form behavior — loading a new page — which would erase the list and restart the script on every single entry.

## Creating elements from nothing

Everything you've changed so far already existed in the HTML. This widget needs to grow new elements at runtime, and the DOM has a factory for that: `document.createElement("li")` builds a fresh `li` object. Freshly built means exactly that — the element exists only in memory, attached to nothing, invisible, until you mount it into the tree. `list.append(entry)` mounts it as the list's last child. Replace the listener with the real version:

```javascript
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = field.value.trim();
  if (text === "") {
    return;
  }
  const entry = document.createElement("li");
  entry.textContent = text;
  list.append(entry);
  field.value = "";
});
```

Two touches of polish before the main move. `trim` strips leading and trailing whitespace from the string, and the early `return` — the guard pattern you know from the functions module — bounces empty submissions, so mashing Enter can't fill the list with blank rows. After appending, we assign `""` back to `field.value`, clearing the field for the next item.

Reload and try it. Typing and pressing Enter now grows the list, live, item by item.

## Removing items

An element you created is an element like any other, which means it can carry listeners of its own. Add three lines inside the submit handler, right after `entry.textContent = text;`:

```javascript
entry.addEventListener("click", () => {
  entry.remove();
});
```

`remove` detaches an element from the tree — the reverse of `append`. Now clicking any item deletes it.

Pause on why this works when the list holds ten items. Each pass through the submit handler creates a *new* `entry` variable and a *new* arrow function, and that function closes over its own `entry` — the mechanism from Scope and Closures, doing quiet load-bearing work. Ten items means ten listeners, each remembering exactly which element it was born beside, so each click removes the right one.

## The finished file

Assembled, the whole program:

```html
<!doctype html>
<html>
  <body>
    <h1>Packing list</h1>
    <form id="pack-form">
      <input id="item-field" placeholder="Add an item" />
      <button>Add</button>
    </form>
    <ul id="pack-list"></ul>
    <script>
      const form = document.querySelector("#pack-form");
      const field = document.querySelector("#item-field");
      const list = document.querySelector("#pack-list");

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = field.value.trim();
        if (text === "") {
          return;
        }
        const entry = document.createElement("li");
        entry.textContent = text;
        entry.addEventListener("click", () => {
          entry.remove();
        });
        list.append(entry);
        field.value = "";
      });
    </script>
  </body>
</html>
```

Under thirty lines, and every one is something you've studied. Before moving on, bend it: show a live count of items next to the heading, add a Clear All button, or reject duplicates (the list's current entries are reachable through `list.children`, and each has a `textContent` to compare against). Extending working code is where the composition skill actually forms.

```quiz
{
  "question": "What happens if you delete `event.preventDefault()` from the submit listener?",
  "options": [
    "Nothing — it's an optional formality",
    "Each submission performs the browser's default form behavior, loading a new page and wiping the list",
    "The listener stops firing when the user presses Enter",
    "Items get added twice, once by your code and once by the browser"
  ],
  "answer": 1,
  "explain": "A form's built-in response to submission is to send its data and navigate — which destroys the current page's DOM and restarts the script. `preventDefault` cancels that so your listener's changes survive."
}
```

```quiz
{
  "question": "Right after `const entry = document.createElement(\"li\")` runs, where is the new element?",
  "options": [
    "At the end of the list, since the browser knows an `li` belongs in a `ul`",
    "On the page but invisible until you set its `textContent`",
    "Nowhere on the page — it exists in memory until something like `append` mounts it into the tree",
    "Inside the form, where the event fired"
  ],
  "answer": 2,
  "explain": "`createElement` only builds the object. It joins the document — and the screen — when you attach it to an element that's already in the tree, which is what `list.append(entry)` does."
}
```

One flaw remains, and you've probably hit it already: reload the page and your carefully typed list is gone, because the DOM is rebuilt from the HTML — and the HTML has an empty `ul`. Browsers keep a small per-site store for exactly this problem. That's the next lesson: localStorage.
