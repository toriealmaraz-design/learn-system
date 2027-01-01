---
title: Strings
---

Most of what programs handle is text. Usernames, search queries, street addresses, error messages, the contents of every field in every form ever submitted — all strings. You've been printing them since your first program; this lesson is where you start working with them: building them out of pieces, inspecting them, and transforming them.

## Three kinds of quotes

JavaScript accepts single quotes and double quotes interchangeably — a string just has to end with the kind it started with. That freedom exists for a practical reason: text often contains quote characters of its own.

```javascript run
console.log("It's a trap");
console.log('She said "wait here"');
```

```output
It's a trap
She said "wait here"
```

The apostrophe in `It's` would have ended a single-quoted string early, so double quotes carry it. The spoken quote marks in the second line would have ended a double-quoted string, so single quotes carry that one. When the text contains both kinds, put a backslash before the troublesome character — `'It\'s'` — which tells JavaScript "this one is part of the text". The backslash is called an escape character, and choosing the right outer quotes is usually easier than escaping.

The third kind of quote is the backtick, and it's the interesting one — two sections from now.

## Gluing strings together

The `+` operator, applied to strings, joins them end to end:

```javascript run
const user = "Ada";
console.log("Welcome back, " + user + ".");
```

```output
Welcome back, Ada.
```

This is called concatenation, and it works, but notice the bookkeeping: the space after `back,` lives inside the first string, and the period is a string of its own. Concatenating more than two or three pieces turns into a fiddly exercise in counting spaces and matching quotes.

## Template literals

The modern alternative uses backticks. A backtick string may contain slots, written `${...}`, and JavaScript fills each slot with the value of whatever expression is inside:

```javascript run
const user = "Ada";
const unread = 4;
console.log(`Welcome back, ${user}. You have ${unread} unread messages.`);
console.log(`Half of your messages: ${unread / 2}`);
```

```output
Welcome back, Ada. You have 4 unread messages.
Half of your messages: 2
```

This is a template literal, and it reads the way the finished sentence will: the fixed text is fixed, the variable parts sit exactly where their values will land, and the second line shows the slots take full expressions — arithmetic included — not just variable names. Template literals are the default way to build text in modern JavaScript; `+` concatenation survives mostly in older code.

::: tip
On most keyboards the backtick key sits above Tab, sharing a key with `~`. It is not the single-quote key — the two characters look alike at small font sizes, and mixing them up is a classic early typo.
:::

## A string knows things about itself

Every string carries its own length, and every character in it has a numbered position — starting from zero, so the first character is position 0. Square brackets after the string pull out the character at a position:

```javascript run
const password = "correct horse";
console.log(password.length);
console.log(password[0]);
console.log(password[8]);
```

```output
13
c
h
```

The space counts as a character — it sits at position 7 — which is why the length is 13 and position 8 is the `h`. Counting from zero feels wrong for about a week and then becomes permanent instinct; every position-numbered thing in JavaScript counts the same way.

## Strings come with behavior

Strings carry built-in functions, called methods, invoked with a dot — the same pattern as `console.log`:

```javascript run
const address = "  ada@example.com ";
console.log(address.trim());
console.log(address.includes("@"));
console.log("please stop shouting".toUpperCase());
```

```output
ada@example.com
true
PLEASE STOP SHOUTING
```

`trim` strips whitespace from both ends — the first thing done to almost every value a user types, because stray spaces sneak in constantly. `includes` reports whether one string appears inside another, and note what it hands back: `true`, a boolean. `toUpperCase` does what it says, and works on any string, even a literal one. There are many more methods — `toLowerCase`, `slice`, `replaceAll` — and as with `Math`, you look them up as needed.

One property of strings matters enough to demonstrate: no method ever changes the string it's called on. Methods hand back a new string and leave the original alone.

```javascript run
const city = "lisbon";
city.toUpperCase();
console.log(city);
console.log(city.toUpperCase());
```

```output
lisbon
LISBON
```

The second line computes `"LISBON"` and throws it away, because nothing stored the result. Strings are immutable — unchangeable — so transforming one always means capturing what the method returns, usually by assigning it to a variable.

```quiz
{
  "question": "What does `console.log(\"rain\"[1])` print?",
  "options": [
    "`r`",
    "`a`",
    "`ra`",
    "An error, because square brackets only work on variables"
  ],
  "answer": 1,
  "explain": "Positions start at 0, so `\"rain\"[0]` is `r` and `\"rain\"[1]` is `a`. Reading `[1]` as \"first character\" is the classic off-by-one mistake — and brackets work on any string, literal or stored."
}
```

```quiz
{
  "question": "After this runs, what does `console.log(town)` print?\n\n`const town = \"leeds\";`\n`town.toUpperCase();`",
  "options": [
    "`LEEDS`, because the method changed the string",
    "`leeds`, because methods return a new string and the original is untouched",
    "A TypeError, because you can't call methods on a `const`",
    "`undefined`"
  ],
  "answer": 1,
  "explain": "Strings are immutable: `toUpperCase` produced `\"LEEDS\"` and handed it back, but nothing captured it. Calling a method isn't reassignment, so `const` is no obstacle — to keep the result, store it: `const shoutedTown = town.toUpperCase();`."
}
```

You've now seen `includes` answer a question with `true` — a boolean, doing exactly the job booleans exist for. The next module opens by taking those yes-or-no answers seriously: how JavaScript compares values, and its famously loose idea of what counts as true. Next: Comparisons and Truthiness.
