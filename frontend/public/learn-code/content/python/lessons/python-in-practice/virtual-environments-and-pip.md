---
title: Virtual Environments and pip
---

Every program you've written in this course ran on what Python ships with. That was deliberate, and it's a fair picture of how far the standard library reaches — files, JSON, CSV, dataclasses, the whole toolkit so far came in the box. But the box has edges. The moment you want to fetch a web page, plot a chart, or talk to a database, you'll want code somebody else wrote, tested, and published. Watch what happens when you ask for the most downloaded package in the Python world:

```python
import requests
```

```output
ModuleNotFoundError: No module named 'requests'
```

Python searched the standard library and your own files and came up empty, because `requests` — a library that makes HTTP requests readable — isn't part of Python. It lives on the Python Package Index, PyPI, a public warehouse of several hundred thousand packages. The tool that fetches from it is `pip`, and it installed alongside Python on your machine. Before you use it, though, you need to answer a question most beginners don't know to ask: installed *where*?

## Why not install everything globally

You could run `pip install requests` right now, straight into your main Python. It would work — until the second project. Suppose an older project of yours depends on version 2 of some library, and a new project needs version 3, which changed behavior. A single shared Python can hold only one copy. Upgrading for the new project silently breaks the old one, and downgrading breaks the new one. Multiply that by every library and every project, and a global install becomes a machine where nothing quite works twice.

The fix is a *virtual environment*: a folder that holds a private package space for one project. Each project gets its own environment, its own packages, its own versions, and none of them can step on the others.

## Creating and activating one

From inside your project's folder, in the terminal:

```bash
python -m venv .venv
.venv\Scripts\activate
```

The first line creates the environment in a folder called `.venv` — the name is convention, and worth keeping. The second line activates it on Windows; on macOS or Linux the equivalent is `source .venv/bin/activate`. Activation does one visible thing and one important thing: your prompt gains a `(.venv)` prefix, and the commands `python` and `pip` now mean *this environment's* Python and pip. Everything you install lands inside the `.venv` folder and nowhere else. When you're done, the command `deactivate` puts the terminal back the way it was.

::: warn
The classic stumble: you install a package, `import` still fails, and the error looks like pip lied to you. It didn't — you installed into one environment and ran your program in another. Check the prompt for the `(.venv)` prefix before anything else. This one habit will save you hours.
:::

## Installing a package

With the environment active:

```bash
pip install requests
```

pip contacts PyPI, downloads `requests`, notices that `requests` itself depends on four other packages, downloads those too, and finishes with a `Successfully installed` line naming every package and its version. That cascade is normal — real libraries stand on other libraries. Run `pip list` any time to see everything the environment holds.

And now the import that failed at the top of this lesson works. On your machine, with the environment active and a network connection:

```python
import requests

response = requests.get("https://api.github.com")
print(response.status_code)
print(response.headers["content-type"])
```

```output
200
application/json; charset=utf-8
```

Two lines of code held a complete HTTP conversation with GitHub's servers: `200` is the web's code for "request succeeded", and the header confirms the reply is JSON — which you already know how to parse. That's the trade pip offers: someone else spent years handling redirects, encodings, and timeouts, and you get the result for one install command.

## The recipe file

The `.venv` folder is disposable and machine-specific. You never copy it to another computer — you copy the *recipe* for it:

```bash
pip freeze > requirements.txt
```

`pip freeze` prints every installed package pinned to its exact version, and the `>` redirects that listing into a file. Mine, today, reads:

```text
certifi==2026.6.17
charset-normalizer==3.4.9
idna==3.18
requests==2.34.2
urllib3==2.7.0
```

Yours will show whatever versions are current when you run it — that's the point of writing them down. Given this file, anyone (including you, next year, on a new laptop) can rebuild the environment exactly: create a fresh `.venv`, activate it, and run `pip install -r requirements.txt`. Environment folders come and go; `requirements.txt` is the part you keep with your code.

```quiz
{
  "question": "Two of your projects need different, incompatible versions of the same library. What's the standard solution?",
  "options": [
    "Install both versions globally and let Python pick the right one per project",
    "Give each project its own virtual environment, each holding its own copy",
    "Copy the library's source code into whichever project needs it",
    "Keep the older project on the old version by never running pip again"
  ],
  "answer": 1,
  "explain": "A single Python installation can hold only one version of a package, and Python has no per-project picking mechanism for globally installed code. Virtual environments exist precisely so each project's dependencies live in their own sealed folder."
}
```

```quiz
{
  "question": "What is `requirements.txt` for?",
  "options": [
    "It's a backup of the installed packages' source code",
    "It lists package names and exact versions so pip can recreate the environment anywhere",
    "It speeds up imports by telling Python where packages live",
    "It's required before pip will install anything"
  ],
  "answer": 1,
  "explain": "The file is a recipe, not the ingredients: names and pinned versions, one per line. `pip install -r requirements.txt` reads it and rebuilds the same environment on any machine. The `.venv` folder itself never travels."
}
```

The first thing worth installing into a fresh environment is a tool that tells you whether your code actually works — which is the business of Writing Tests.
