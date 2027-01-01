---
title: Hello, World
---

Every programming language course since 1978 has opened with the same two-word program, and this one won't break the streak — but we're going to actually look at it, because those two words demonstrate the entire loop you'll live in as a programmer: write an instruction, hand it to the machine, observe what happens.

Here it is in Python:

```python run
print("Hello, World")
```

```output
Hello, World
```

One line, three moving parts. `print` is a function — a named piece of behavior Python ships with, in this case "display something". The parentheses are how you invoke a function and hand it material to work on. And `"Hello, World"` is a string: a piece of text, marked off with quotes so Python knows where the text starts and stops.

Run it yourself. This course links each runnable sample to an online Python environment — copy the code, paste it there, and press run. If you installed Python in the previous lesson, you can also save the line in a file called `hello.py` and run it from your terminal:

```bash
python hello.py
```

## The quotes matter

Take the quotes away and Python no longer sees text — it sees a name it's supposed to know, and it panics precisely. Python's complaint arrives as a few lines of context called a traceback, and the line that matters is the last one:

```python
print(Hello)
```

```output
NameError: name 'Hello' is not defined
```

Read that error message closely, because you'll be reading thousands of its relatives. Python isn't saying "something went wrong". It's saying exactly what went wrong — it met the name `Hello` and had never been introduced. Error messages are the machine holding up its end of a conversation. Programmers who read them fix bugs in minutes; programmers who don't, in hours.

## print takes more than one thing

Give `print` several items, separated by commas, and it prints them all on one line with spaces between:

```python run
print("The answer is", 42)
```

```output
The answer is 42
```

Notice `42` has no quotes. It's not text — it's a number, a different kind of value entirely. Python happily prints both, but as you'll see in the coming lessons, it treats them very differently: you can multiply `42` by two, while multiplying text by text is nonsense.

::: note
`print` adds an invisible newline character after everything it prints. That's why two `print` calls produce two lines, not one long one.
:::

## A program is a sequence

A program with several lines runs them top to bottom, one at a time:

```python run
print("First")
print("Second")
print("Third")
```

```output
First
Second
Third
```

Deterministic, obedient, in order. Everything else you'll learn — conditions, loops, functions — is machinery for bending this one rule: making some lines run only sometimes, or many times, or on demand.

```quiz
{
  "question": "What happens if you run `print(Bonjour)` — no quotes?",
  "options": [
    "Python prints the word Bonjour",
    "Python prints an empty line",
    "Python raises a NameError, because without quotes it looks for a name called Bonjour",
    "Python asks you to define the word first"
  ],
  "answer": 2,
  "explain": "Quotes are what make text text. Without them, Python treats `Bonjour` as a name — like `print` itself — and reports that no such name exists."
}
```

```quiz
{
  "question": "In `print(\"The answer is\", 42)`, what is `42`?",
  "options": [
    "A string, because everything passed to print is text",
    "A number — a different kind of value from the quoted text beside it",
    "A syntax error waiting to happen",
    "The line number"
  ],
  "answer": 1,
  "explain": "Values come in kinds. `\"The answer is\"` is a string; `42` is a number. print displays both, but Python never confuses the two."
}
```

Next: values are more useful when you can keep them around and refer to them by name. That's what variables are for.
