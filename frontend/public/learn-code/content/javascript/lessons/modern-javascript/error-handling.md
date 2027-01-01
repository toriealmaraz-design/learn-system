---
title: Error Handling
---

The JSON lesson warned you that `JSON.parse` is unforgiving: one malformed character and it refuses everything. Now think about where your data actually comes from — `localStorage` a user can clear mid-session, network responses from servers you don't control, text typed by humans. In real programs, bad input isn't a rare disaster; it's a Tuesday. What you need is a way to *plan* for failure, and so far you don't have one: a single bad value stops your whole program.

## What throwing looks like

When JavaScript hits something impossible, it *throws* an error. Normal top-to-bottom execution is abandoned on the spot:

```js
const saved = '{"temp": 21';
const reading = JSON.parse(saved);
console.log("we never get here");
```

```output
SyntaxError: Expected ',' or '}' after property value in JSON at position 11 (line 1 column 12)
```

The last line never runs. A thrown error abandons the current function and travels up through its callers, looking for someone prepared to deal with it; if nobody is, the program halts and the error lands in the console. You've been reading these since your first lessons — what's new today is the "someone prepared to deal with it" part.

## try and catch

Wrap the risky code in `try`, and put the recovery plan in `catch`:

```js run
const saved = '{"temp": 21';

try {
  const reading = JSON.parse(saved);
  console.log(reading.temp);
} catch (error) {
  console.log("could not read saved data:", error.message);
}

console.log("the program carries on");
```

```output
could not read saved data: Expected ',' or '}' after property value in JSON at position 11 (line 1 column 12)
the program carries on
```

When anything inside the `try` block throws, execution jumps straight to `catch` — the `console.log(reading.temp)` line is skipped, because `reading` never came to exist. The `catch` block receives the error as an ordinary object with useful properties: `message`, the human-readable description, and `name`, the error's type, like `SyntaxError` or `TypeError`. The exact message wording comes from the engine, so it varies a little between browsers. The important line is the last one: the program *carried on*. Handled errors are conversations, not crashes.

This works identically around `await`. A rejected promise inside a `try` block becomes a caught error — which is half of why `async`/`await` felt so much more natural than callback chains: your error handling is the same in both worlds.

## Throwing your own

`throw` is a statement you can use yourself, and `new Error("...")` builds the object to throw. Do this whenever your function is asked something it cannot honestly do:

```js run
function bookSeats(requested, available) {
  if (requested > available) {
    throw new Error(`only ${available} seats left`);
  }
  return available - requested;
}

try {
  bookSeats(5, 2);
} catch (error) {
  console.log("booking failed:", error.message);
}
```

```output
booking failed: only 2 seats left
```

Why throw rather than return some signal value like `null`? Because a return value is easy to ignore, and ignored failures corrupt data quietly. A throw is impossible to ignore: either a caller handles it deliberately, or the program stops and tells you exactly where. Throw when your function can't keep its promise; catch at the level that knows what to do about it — often several calls up, where there's a user to inform or a retry to attempt.

## finally

A `try` can carry one more block. Whatever `finally` holds runs on *both* paths — after the `try` succeeds, or after the `catch` handles a failure — and it even runs on the way out of a `return`:

```js run
function idFrom(text) {
  try {
    return JSON.parse(text).id;
  } catch (error) {
    return null;
  } finally {
    console.log("parse attempt finished");
  }
}

console.log(idFrom('{"id": 7}'));
console.log(idFrom("not json"));
```

```output
parse attempt finished
7
parse attempt finished
null
```

Both calls log the `finally` message before their return value comes back. That guarantee is the point: `finally` is where cleanup lives — closing a connection, hiding a loading spinner — work that must happen whether things went well or badly. You'll use it rarely, but nothing else can make that promise.

## Errors with types

Since JavaScript's error types are classes, you can `extends Error` to make your own — and then use `instanceof` in `catch` to tell your expected failures apart from genuine bugs:

```js run
class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function saveProfile(profile) {
  if (!profile.email.includes("@")) {
    throw new ValidationError("email", "email needs an @");
  }
  return "saved";
}

try {
  saveProfile({ email: "rosa.example.com" });
} catch (error) {
  if (error instanceof ValidationError) {
    console.log(`fix the ${error.field} field: ${error.message}`);
  } else {
    throw error;
  }
}
```

```output
fix the email field: email needs an @
```

The subclass calls `super(message)` so the standard `message` machinery keeps working, then adds its own `field` property carrying exactly what a caller needs to react well. The `catch` block handles the failure it understands and *re-throws* anything else — a `TypeError` from a typo in `saveProfile` would pass straight through to crash loudly, which is what you want. Bugs should be fixed, not absorbed.

::: warn
The classic mistake is the empty catch: `catch (error) {}`. It doesn't handle errors — it hides them, including the ones pointing at real bugs, and the program limps on with corrupt state. Catch what you have a plan for; let everything else escape.
:::

```quiz
{
  "question": "Inside a `try` block, line 2 throws. Does line 3 of the block run?",
  "options": [
    "Yes — the whole `try` block always finishes before `catch` runs",
    "No — execution jumps to `catch` immediately, skipping the rest of the block",
    "Only if line 3 doesn't depend on line 2",
    "Yes, but its result is discarded"
  ],
  "answer": 1,
  "explain": "A throw abandons normal execution on the spot. Everything after it in the `try` block is skipped, which is why code that depends on the risky line belongs inside the same block."
}
```

```quiz
{
  "question": "In a `catch` block, why re-throw errors that aren't the kind you expected?",
  "options": [
    "Re-throwing retries the `try` block a second time",
    "Because `catch` can legally handle only one error type",
    "So unexpected errors — likely real bugs — surface loudly instead of being silently absorbed",
    "To free the memory the error object occupies"
  ],
  "answer": 2,
  "explain": "`catch` receives every error from its `try` block, expected or not. Handling only what you planned for and re-throwing the rest keeps genuine bugs visible — an absorbed bug just resurfaces later, further from its cause."
}
```

That closes out modern JavaScript's toolkit: modules, classes, richer collections, lazy sequences, and errors you plan for. One module remains — the machinery underneath it all, starting with where an instance's methods actually live. Next: Prototypes.
