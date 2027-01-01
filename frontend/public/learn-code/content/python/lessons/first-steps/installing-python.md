---
title: Installing Python
---

The previous lesson ended with three lines of code that convert a temperature. On the page they are inert — nothing happens until an interpreter reads them. This lesson puts that interpreter on your machine.

One honest note before you start: you don't strictly have to. Every runnable sample in this course links to an online Python environment, and you could complete the whole course in a browser tab. But a local install costs about ten minutes, works on a train, and is how you'll run Python for the rest of your programming life. Ten minutes is a good price.

## First, find your terminal

Everything below happens in the terminal: a program where you type commands as text and read the replies as text. It looks austere, and it is — but it's also where programmers spend more time than anywhere else, so consider this the first visit of many.

On Windows, open the Start menu and search for Terminal (or Windows PowerShell — either works). On macOS, it's called Terminal, found in Applications under Utilities, or through Spotlight search. On Linux, you very likely know where yours is.

## Windows

Go to python.org/downloads, where the site offers an installer for the current release. Download and run it. On the installer's first screen, before clicking anything else, tick the checkbox labeled Add python.exe to PATH, then choose Install Now and let it finish.

::: warn
That checkbox is the most-skipped step in beginner Python. PATH is the list of folders your terminal searches when you type a command; leave the box unticked and the terminal will insist `python` doesn't exist even though the install succeeded. If that happens to you, rerun the installer — its Modify option lets you add the PATH entry after the fact.
:::

Now open a fresh terminal window — one opened before the install won't see the change — and ask Python to identify itself:

```bash
py --version
```

The reply should look like `Python 3.14.2`. Your exact digits will differ, and anything from 3.12 upward is fine for this course. `py` is a small launcher program installed alongside Python on Windows; plain `python --version` should work as well.

## macOS

Download the macOS installer from python.org/downloads and run it, accepting the defaults. Then, in a fresh terminal:

```bash
python3 --version
```

Note the 3. On macOS and Linux the command is traditionally spelled `python3`, a leftover from the years when version 2 and version 3 lived side by side. When this course says to run `python`, use whichever spelling your system answers to — they start the same program.

## Linux

You almost certainly have Python already, because most distributions ship it. Check with `python3 --version`. If it's genuinely missing, or older than 3.12, install it with your package manager — on Debian or Ubuntu:

```bash
sudo apt install python3
```

Other distributions use their own package managers (dnf, pacman, zypper), each with a similarly named package.

## Your first conversation

Once the version check passes, run the command again with nothing after it — just `py`, `python`, or `python3`. This time, instead of replying and returning you to the terminal, Python starts up, prints a line or two about itself, and waits for you with a prompt. Type some arithmetic at it and press Enter:

```python
>>> 2 + 2
4
>>> 6 * 7
42
```

The `>>>` means the interpreter is listening. You type an expression, it evaluates the expression and shows the result, then it listens again. This mode has a name — the REPL, for read, evaluate, print, loop, which is exactly the cycle it runs forever. To leave, type `exit()` and press Enter; Ctrl-D also works on macOS and Linux, and Ctrl-Z then Enter on Windows.

The REPL is a scratchpad, and it stays useful long after today. Whenever you catch yourself wondering what Python would do with some expression, the cheapest way to find out is to ask it directly.

```quiz
{
  "question": "You installed Python on Windows, but typing `python` in the terminal produces \"command not found\". What is the likeliest cause?",
  "options": [
    "The download was corrupted and needs to be fetched again",
    "The Add python.exe to PATH box wasn't ticked, so the terminal doesn't know where to look",
    "On Windows the command must be typed as `python3`, not `python`",
    "Python can only be run from the python.org website"
  ],
  "answer": 1,
  "explain": "PATH is the list of folders the terminal searches for commands, and the installer only adds Python to it when that box is ticked. Rerun the installer and use Modify to fix it. (Also make sure the terminal window was opened after the install — old windows keep the old PATH.) The `python3` spelling is a macOS and Linux tradition, not a Windows requirement."
}
```

You now have a working interpreter and a place to type. Next you'll put both to work on the traditional first program — Hello, World.
