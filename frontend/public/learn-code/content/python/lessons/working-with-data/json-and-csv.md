---
title: JSON and CSV
---

You can write files now, but only text — hand `write` a dictionary and Python raises a `TypeError`. Yet your interesting data *is* dictionaries and lists: settings, records, tallies. What you need is an agreed way to flatten structures into text and rebuild them later, one that other programs — a web service, a spreadsheet, code written in another language entirely — also understand. Two formats carry most of that traffic. JSON is the language of web APIs and configuration; CSV is the language of spreadsheets and data exports. Python ships a module for each.

## From dictionary to JSON text

The `json` module comes with Python; `import` it the way you imported `math`. Its `dumps` function — dump to string — turns a Python structure into JSON text:

```python run
import json

movie = {"title": "Arrival", "year": 2016, "seen": True, "rating": None}
text = json.dumps(movie, indent=2)
print(text)
```

```output
{
  "title": "Arrival",
  "year": 2016,
  "seen": true,
  "rating": null
}
```

The result looks eerily like Python source, but look closely at the spellings: `True` became `true`, `None` became `null`. JSON is its own small language — born from JavaScript, now spoken by everything — with its own rules: lowercase booleans, `null` instead of `None`, and strings always in double quotes. `indent=2` adds the line breaks and indentation; leave it out and you get one compact line, fine for machines, unkind to humans.

## Reading JSON you didn't write

The more common direction is inbound: some other system hands you JSON — say, a weather service's reply — and you want Python values back. That's `loads`:

```python run
import json

reply = '{"city": "Lisbon", "temp_c": 19.5, "windy": false}'
weather = json.loads(reply)
print(weather["city"])
print(weather["temp_c"] + 1)
print(type(weather))
```

```output
Lisbon
20.5
<class 'dict'>
```

`loads` parses the text and rebuilds real Python values: a JSON object becomes a dict, an array becomes a list, `false` becomes `False`, numbers become `int` or `float`. After the call, `weather` is an ordinary dictionary — the arithmetic on `temp_c` proves the number came back as a number, and everything you know about dictionaries applies unchanged.

## JSON in files

`dump` and `load` — no `s` — do the same job directly on open files, which combines this lesson with the last one into the standard save-and-restore pattern:

```python run
import json

settings = {"theme": "dark", "font_size": 14}
with open("settings.json", "w", encoding="utf-8") as file:
    json.dump(settings, file)

with open("settings.json", encoding="utf-8") as file:
    loaded = json.load(file)

print(loaded["font_size"])
```

```output
14
```

Mnemonic: the `s` versions work on strings; the bare versions work on files. Four functions, one idea.

## CSV: tables as text

CSV — comma-separated values — is the humbler format: one row per line, commas between columns, usually a header row naming them first. It's what spreadsheets export and import. The `csv` module writes rows from lists and reads them back:

```python run
import csv

rows = [
    ["name", "distance_km"],
    ["Amira", "5.2"],
    ["Jonas", "3.8"],
]

with open("runs.csv", "w", newline="", encoding="utf-8") as file:
    csv.writer(file).writerows(rows)

with open("runs.csv", newline="", encoding="utf-8") as file:
    for row in csv.reader(file):
        print(row)
```

```output
['name', 'distance_km']
['Amira', '5.2']
['Jonas', '3.8']
```

`csv.writer` handles the commas; `csv.reader` splits each line back into a list. The unfamiliar `newline=""` in the `open` calls hands control of line endings to the `csv` module, which manages them itself — omit it and on Windows you'll find a blank line after every row. It's a wart worth memorizing as part of the pattern.

::: warn
Everything that comes out of a CSV file is a string. `'5.2'`, not `5.2` — the reader has no way to know which columns are meant to be numbers. Sum a column without converting and you'll get a `TypeError`, or worse, silently concatenated text. Convert explicitly with `int` or `float` at the moment you read.
:::

## Rows as dictionaries

Position-based rows get fragile — `row[1]` breaks the day someone adds a column. `DictReader` uses the header row as keys, so each row arrives as a dictionary you index by name. This sample reads the `runs.csv` written above:

```python
import csv

total = 0.0
with open("runs.csv", newline="", encoding="utf-8") as file:
    for row in csv.DictReader(file):
        total += float(row["distance_km"])

print(f"Total distance: {total:.1f} km")
```

```output
Total distance: 9.0 km
```

`row["distance_km"]` says what it means, `float` performs the conversion the warning above demanded, and the f-string rounds the report. This one loop touches nearly everything the module has taught: files, string-to-number conversion, dictionaries, formatted output.

```quiz
{
  "question": "What's the difference between `json.load` and `json.loads`?",
  "options": [
    "load reads from an open file; loads parses a string",
    "loads is the plural form, for lists of objects",
    "load parses strictly; loads tolerates minor syntax errors",
    "They are aliases for the same function"
  ],
  "answer": 0,
  "explain": "The trailing s stands for string. `loads` parses JSON text you already have in a string; `load` reads and parses directly from an open file. `dumps` and `dump` mirror them on the writing side."
}
```

```quiz
{
  "question": "`csv.reader` reads the row `Amira,5.2`. What is the second value in the resulting list?",
  "options": [
    "The float 5.2",
    "The string '5.2'",
    "The int 5",
    "It depends on the column's type in the header"
  ],
  "answer": 1,
  "explain": "CSV has no type information — headers name columns but say nothing about types, so every field comes back as a string. Converting '5.2' to a number is your job, with `float`."
}
```

Look at what this module kept circling: a dictionary of fields here, a cluster of functions that operate on it there, the two always traveling together. Python has a construct for formally bundling data with the behavior that owns it, and it opens the next module — Defining Classes.
