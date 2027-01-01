---
title: fetch
---

Every promise in this module so far had a timer inside, because timers are predictable enough to teach with. But nobody designed promises for kettles. They were designed for the network: your program asks a computer somewhere else for data, and the answer takes fifty milliseconds, or three seconds, or never arrives at all. Blocking the thread for that is out of the question — you learned why in the first lesson of this module.

`fetch` is the browser's built-in function for making an HTTP request — the same kind of request your browser makes for every page it loads. You give it a URL; it returns a promise. Everything you've built in the last three lessons was preparation for this function.

The samples below reach across the network to a third-party server, so they can't run inside the page here. They are real, though, and the outputs shown are what they print. The server they call, JSONPlaceholder, is a free practice API that serves fake but stable JSON data precisely so learners have something safe to request.

::: tip
To run these yourself, open your browser's developer tools (F12), click the Console tab, and paste a sample in. JSONPlaceholder accepts requests from any page, so it works wherever you are.
:::

## Two awaits

Here is the canonical shape — a request, then the body as data:

```js
async function loadTodo() {
  const response = await fetch("https://jsonplaceholder.typicode.com/todos/1");
  const todo = await response.json();
  console.log(todo.title);
  console.log(todo.completed);
}

loadTodo();
```

```output
delectus aut autem
false
```

Two awaits, and the second one surprises people. The promise from `fetch` fulfills as soon as the server's response *starts* arriving — status line and headers — which can be well before the body has finished downloading. So the `Response` object you get is not the data; it's a handle on an arriving reply. Its `.json()` method reads the body to the end and parses it with the same rules as the `JSON.parse` you met in the JSON lesson — and since that reading is itself slow work, `.json()` also returns a promise. Await it, and `todo` is a plain object you can dot into.

## The response knows how it went

HTTP replies carry a *status code*: a three-digit number where 200 means success, 404 means "no such thing here", and codes starting with 5 mean the server itself failed. The `Response` object exposes the code as `response.status`, and a convenience boolean, `response.ok`, that is `true` for any success code:

```js
async function probe(id) {
  const response = await fetch("https://jsonplaceholder.typicode.com/todos/" + id);
  console.log("todo " + id + ":", response.status, response.ok);
}

async function main() {
  await probe(1);
  await probe(9999);
}

main();
```

```output
todo 1: 200 true
todo 9999: 404 false
```

Read that second line carefully: the request for a todo that doesn't exist did *not* reject. The promise fulfilled, handing over a response whose status is 404. From `fetch`'s point of view the operation succeeded — a question was asked, an answer came back — and the answer happening to be "not found" is your business, not the network's. Rejection is reserved for the conversation failing entirely.

## Check before you trust

Because a failed lookup still fulfills, code that goes straight from `fetch` to `.json()` will happily try to parse an error page. Well-behaved fetch code checks `response.ok` first:

```js
async function loadUserName(id) {
  const response = await fetch("https://jsonplaceholder.typicode.com/users/" + id);
  if (!response.ok) {
    console.log("request failed with status", response.status);
    return null;
  }
  const user = await response.json();
  return user.name;
}

loadUserName(3).then((name) => console.log(name));
```

```output
Clementine Bauch
```

The guard clause gives callers a `null` to check instead of a crash, and logs the status so failures are diagnosable. Note the last line: `loadUserName` is an async function, so calling it yields a promise, and `.then` collects the name — the two styles you've learned interoperate freely.

## When there is no reply at all

The fetch promise does reject when the conversation itself is impossible: no network connection, a domain that doesn't exist, a server that never answers. Then the machinery from the last two lessons takes over — the rejection surfaces at the `await`, and a `.catch` at the call site receives it:

```js
async function loadFrom(url) {
  const response = await fetch(url);
  return response.status;
}

loadFrom("https://no-such-host.invalid/todos")
  .catch((problem) => console.log("network problem:", problem.message));
```

The logged message is deliberately vague — most browsers say only `Failed to fetch` — because the browser often can't know *why* the conversation failed, only that it did. Your handling usually amounts to telling the user and offering a retry.

::: note
Browsers also block requests to servers that haven't opted in to being called from other sites — a security policy named CORS. JSONPlaceholder opts in, which is why it works from anywhere; when a real API rejects your page's requests with a CORS error in the console, the fix belongs on the server, not in your JavaScript.
:::

```quiz
{
  "question": "A server responds to your `fetch` with status 404. What does the fetch promise do?",
  "options": [
    "Rejects — 404 is an error, so `.catch` runs",
    "Fulfills, with a response whose `ok` is `false` and `status` is `404`",
    "Fulfills with `null`",
    "Stays pending until the resource exists"
  ],
  "answer": 1,
  "explain": "`fetch` rejects only when the conversation itself fails — no connection, no such host. A 404 is a completed conversation with a disappointing answer, so the promise fulfills and checking `response.ok` is your job."
}
```

```quiz
{
  "question": "Why does reading the data take a second `await`, as in `await response.json()`?",
  "options": [
    "It doesn't — the second `await` is only a convention",
    "`.json()` returns a promise, because the body may still be downloading and parsing takes time",
    "JSON must be converted to a string before it can be used",
    "`await` can only unwrap one property per statement"
  ],
  "answer": 1,
  "explain": "The fetch promise settles when headers arrive; the body can still be in flight. `.json()` reads it to the end and parses it, and that slow work is wrapped in a promise of its own — hence the second `await`."
}
```

That closes the asynchronous module: you can schedule work, chain it, await it, and pull live data from across the network without ever freezing the page. What you fetch, though, lands in programs that so far live in a single file — and real programs outgrow that fast. Next: Modules.
