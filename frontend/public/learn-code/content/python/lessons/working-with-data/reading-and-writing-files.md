---
title: Reading and Writing Files
---

Every program you've written so far has amnesia. It computes totals, builds lists, formats beautiful output — and the moment it exits, all of it evaporates. Run it again tomorrow and it starts from nothing. The cure is the file: a named place on disk where data outlives the program that made it, ready for the next run, another program, or a human with a text editor.

## Writing, then reading

Here's a complete round trip — a program that writes a guest list to disk and reads it back:

```python run
with open("guests.txt", "w", encoding="utf-8") as file:
    file.write("Amira\n")
    file.write("Jonas\n")
    file.write("Priya\n")

with open("guests.txt", encoding="utf-8") as file:
    text = file.read()

print(text)
```

```output
Amira
Jonas
Priya

```

`open` takes a path and a mode. `"w"` is write mode: it creates `guests.txt` if it doesn't exist, and if it does exist, erases its contents on the spot. The second `open` passes no mode, which means the default, `"r"` — reading. The `encoding="utf-8"` argument tells Python how to translate text to and from the bytes that actually live on disk; the default varies by operating system, so stating it explicitly is the habit that makes your files behave identically on every machine.

The `with` statement is the part worth staring at. It opens the file, makes it available under the name after `as`, and guarantees the file is properly closed when the indented block ends — even if an error strikes partway through. An unclosed file can lose writes that never made it out of memory. You could call `open` and `close` by hand, but `with` makes forgetting impossible, so every `open` in this course sits inside one.

Two smaller observations. `write` outputs exactly what you give it and nothing more — no newline unless you include `"\n"` yourself, which is why each guest ends with one. And `read` returns the entire file as a single string; the blank line in the output exists because that string already ends with a newline and `print` adds another.

::: warn
`"w"` erases the file before your first `write` runs. Open the wrong path in write mode — a day of notes, a config file — and its contents are gone at the moment of opening, whether or not you write anything afterward. Check the mode before you run, not after.
:::

## One line at a time

Reading a whole file into one string is fine when the file is small. The more common pattern processes one line at a time, and Python makes it direct: a file object can be looped over, yielding lines. This fragment assumes the `guests.txt` written above exists:

```python
with open("guests.txt", encoding="utf-8") as file:
    for line in file:
        print(line.strip())
```

```output
Amira
Jonas
Priya
```

Each line arrives with its trailing newline still attached — the file's `\n` characters belong to the text, after all. `strip`, from the String Methods lesson, removes it. Skip the `strip` and every `print` adds a second newline, double-spacing your output; it's the classic first symptom of forgetting that lines carry their endings with them.

## Adding without erasing

The third mode, `"a"`, is append: writes land at the end of the file and existing content stays put.

```python
with open("guests.txt", "a", encoding="utf-8") as file:
    file.write("Noor\n")
```

Nothing prints — the change happened on disk. To see it, read the file back. `splitlines` is a string method that cuts text into a list of lines with the newlines already removed, which pairs neatly with `read`:

```python
with open("guests.txt", encoding="utf-8") as file:
    guests = file.read().splitlines()

print(guests)
print(len(guests))
```

```output
['Amira', 'Jonas', 'Priya', 'Noor']
4
```

Noor made it in, the original three survived, and now the file's contents sit in a plain list — ready for sorting, membership tests, slicing, or anything else you learned in Collections. This is the standard shape of small-file work: get the data into an ordinary Python structure fast, do the real thinking there, write results back out.

Between `"w"`, `"a"`, and the default `"r"`, you can persist anything you can turn into text. The pattern is always the same: `with open(...)`, work inside the block, let the block end.

```quiz
{
  "question": "`notes.txt` already contains a week of notes. What happens the moment `open(\"notes.txt\", \"w\")` runs?",
  "options": [
    "New writes will be added after the existing notes",
    "The existing contents are erased immediately, even before any write call",
    "Python raises FileExistsError to protect the file",
    "Nothing changes until the first write call"
  ],
  "answer": 1,
  "explain": "Write mode truncates the file at the moment of opening. To keep existing content and add to it, open with \"a\" — append mode — instead."
}
```

```quiz
{
  "question": "What does the `with` statement guarantee when you open a file with it?",
  "options": [
    "The file is read faster",
    "The file exists, creating it if necessary",
    "The file is closed when the block ends, even if an error occurs inside it",
    "Other programs cannot open the file at the same time"
  ],
  "answer": 2,
  "explain": "`with` is about guaranteed cleanup. However the block ends — normally or mid-error — the file gets closed, so no writes are stranded in memory. Whether the file must already exist depends on the mode, not on `with`."
}
```

One question is still hanging: what happens when you open a file that doesn't exist in read mode? Python raises `FileNotFoundError` and your program stops dead. Surviving moments like that — and deciding what to do instead of crashing — is the subject of Exceptions.
