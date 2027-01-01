---
title: Events
---

Every program you've written so far has had the same lifespan: start at the top, run to the bottom, stop existing. A page can't work that way. It loads, your script finishes in a few milliseconds, and then — possibly for minutes — nothing happens, until a person clicks something. You can't write a loop that spins until the click arrives; a spinning loop would freeze the whole page.

The browser's answer inverts the arrangement. You don't wait for the user — you leave a function behind and ask the browser to call it when something happens. Each "something" — a click, a keypress, text changing in a field — is called an *event*.

## addEventListener

Suppose the page contains a button and a hidden paragraph:

```html
<button id="reveal">Show the answer</button>
<p id="answer" hidden>42</p>
```

The `hidden` attribute keeps the paragraph off the screen. This script arranges for a click to reveal it:

```javascript
const button = document.querySelector("#reveal");
const answer = document.querySelector("#answer");

button.addEventListener("click", () => {
  answer.hidden = false;
});
```

`addEventListener` takes two arguments: the event's name as a string, and a function. You've been passing functions to functions since `map` and `filter` — this is the same move with a different schedule. `map` calls your function immediately, once per element; `addEventListener` *stores* your function and the browser calls it later, every time the event fires on that element. A function handed over to be called later is a *callback*; when it's registered for an event, it's also called a *listener* or a *handler*. All three words mean the function in that second slot.

Read the script's lifetime carefully: it runs top to bottom, registers the listener, and ends. But the page stays open, and the browser keeps the listener on file. Click the button five minutes later and the arrow function runs — five clicks, five runs.

::: warn
`addEventListener("click", reveal())` — with parentheses — is the classic mistake. The parentheses call `reveal` *right now*, during setup, and pass its return value (probably `undefined`) as the listener. Nothing errors, and nothing happens on click. Hand over the function itself: `addEventListener("click", reveal)`, no parentheses, or write an inline arrow function.
:::

## The event object

The browser doesn't just call your listener — it passes it one argument: an object describing what happened. Given an `<input id="city-field">` on the page, this reports every edit:

```javascript
const cityField = document.querySelector("#city-field");

cityField.addEventListener("input", (event) => {
  console.log(event.target.value);
});
```

The `"input"` event fires each time the field's contents change — every keystroke, every paste. The `event` object's most useful property is `target`: the element the event happened on. Input elements carry a `value` property holding their current text, so `event.target.value` is whatever the field says right now — the machinery behind every live search box you've ever typed into.

Other names you'll use soon: `"submit"` fires on forms, `"change"` fires when a field's edit is finished, and `"keydown"` fires on any key, with `event.key` naming which one.

## Listeners keep state with closures

One listener, firing many times, usually needs to remember something between firings. Given a `<button id="add-cup">` and a `<p id="cup-count">` showing `0`, here is a coffee counter:

```javascript
let cups = 0;
const cupButton = document.querySelector("#add-cup");
const cupCount = document.querySelector("#cup-count");

cupButton.addEventListener("click", () => {
  cups = cups + 1;
  cupCount.textContent = String(cups);
});
```

`cups` lives outside the listener, so it survives between clicks, and the listener can reach it because of the mechanism you met in Scope and Closures: a function keeps access to the variables of the place it was created. Click three times and the paragraph reads 3. Nearly every interactive page is this pattern scaled up — some state, and listeners that update it and repaint the relevant elements.

## Canceling built-in behavior

Some elements come with behavior already attached. The big one: when a form is submitted, the browser's default response is to send the form's data off and load a new page — which, for a script-driven page, means wiping your program and starting over. Take this form:

```html
<form id="signup-form">
  <input id="email-field" placeholder="you@example.com" />
  <button>Notify me</button>
</form>
```

A `"submit"` listener can cancel the built-in response and handle the moment itself:

```javascript
const signupForm = document.querySelector("#signup-form");

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("Signing up:", document.querySelector("#email-field").value);
});
```

`event.preventDefault()` tells the browser: skip your default reaction, my code has this. Forms are worth the ceremony because `"submit"` fires both when the button is clicked *and* when the user presses Enter in the field — one listener covers both, for free.

```quiz
{
  "question": "What's wrong with `button.addEventListener(\"click\", celebrate())`?",
  "options": [
    "Nothing — this is the standard way to register a listener",
    "The parentheses call `celebrate` immediately and register its return value, so nothing runs on click",
    "`addEventListener` needs the event name second, not first",
    "You can't use a named function as a listener, only arrow functions"
  ],
  "answer": 1,
  "explain": "The second argument must be a function for the browser to call later. `celebrate()` runs now and evaluates to its return value — usually `undefined` — so the click gets a non-function and does nothing. Pass `celebrate` without parentheses."
}
```

```quiz
{
  "question": "Inside a listener, what is `event.target`?",
  "options": [
    "The name of the event, like `\"click\"`",
    "The element the event happened on",
    "The function that was registered as the listener",
    "The text the user typed"
  ],
  "answer": 1,
  "explain": "`target` is the element where the event fired — a button, an input, whatever. For inputs, the typed text is one more step away, at `event.target.value`."
}
```

You can now find elements, change them, and run code the instant a user acts. The next lesson stacks all three into a complete, working piece of software — plus one last trick, conjuring new elements from nothing — in Building a Widget.
