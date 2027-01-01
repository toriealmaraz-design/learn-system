---
title: Variables
---

In Hello, World, every value appeared, got printed, and was gone. Real programs can't live like that. Picture a program that prints receipts for a cinema: the ticket price shows up in the line for your seat, in the total, and in the refund policy at the bottom. Write `20` in all three places and the day the price rises, you have to find every copy — miss one and the program starts lying. What you want is to state the price once, give it a name, and use the name everywhere.

## Assignment

```python run
ticket_price = 20
print("Ticket for you:", ticket_price)
print("Ticket for your friend:", ticket_price)
```

```output
Ticket for you: 20
Ticket for your friend: 20
```

The first line is an assignment: the `=` sign takes a name on its left and a value on its right, and means "make the name `ticket_price` refer to the value 20". From that line on, writing `ticket_price` anywhere in the program means 20. A name introduced this way is a variable. When the price rises, you edit one line and every use of the name follows.

Be careful with what `=` means. In mathematics, an equals sign states a fact. In Python it issues an instruction, performed at the moment its line runs: point this name at this value. The difference sounds small and will matter within the hour.

## Names can be given new values

```python run
ticket_price = 20
print(ticket_price)
ticket_price = 25
print(ticket_price)
```

```output
20
25
```

The second assignment doesn't create a second variable — it points the existing name at a new value, and the old one is simply gone. Each `print` shows whatever the name refers to at the moment that line runs, which is why one program prints two different numbers. This is the "variable" in variable: what a name refers to can change over the life of a program.

## A name must exist before you use it

Programs run top to bottom, one line at a time. That rule now has a consequence:

```python
print(city)
city = "Lisbon"
```

```output
NameError: name 'city' is not defined
```

By the time the first line runs, the assignment below it hasn't happened yet, so `city` doesn't exist and Python says so — the same `NameError` you met in Hello, World, for the same underlying reason: a name was used that Python had never been introduced to. The fix is always the same shape: assign first, use after.

## Any value, and the rules for names

Variables hold strings just as happily as numbers:

```python run
name = "Ada"
greeting = "Hello,"
print(greeting, name)
```

```output
Hello, Ada
```

The rules for what counts as a legal name are short. A name may contain letters, digits, and underscores; it can't begin with a digit; it can't contain spaces. And capitalization counts — `Speed` and `speed` are two unrelated names:

```python
Speed = 88
print(speed)
```

```output
NameError: name 'speed' is not defined. Did you mean: 'Speed'?
```

Python even guesses what you probably meant, which is generous, but the lesson stands: to the interpreter these are strangers.

Within the legal names, Python programmers follow one convention almost universally: lowercase words joined by underscores, as in `ticket_price` — a style called snake_case. Spellings like `TicketPrice` or `ticketPrice` are legal but signal other languages' habits; write snake_case and your code will look like Python.

::: tip
Name variables after what they mean, not what they are. The interpreter accepts `x` as happily as `ticket_price`, but the person debugging the receipt program at midnight — most likely you — will not. A good name is the cheapest documentation there is.
:::

```quiz
{
  "question": "A program runs `total = 10`, then later `total = 3`, then `print(total)`. What does it print?",
  "options": [
    "13, because assignments add up",
    "10, because the first assignment wins",
    "3, because a name refers to the value it was given most recently",
    "An error, because a name can only be assigned once"
  ],
  "answer": 2,
  "explain": "Assignment points the name at a new value and discards the old one — nothing accumulates and nothing is locked. `print` shows whatever the name refers to at the moment it runs."
}
```

```quiz
{
  "question": "What does `=` mean in `price = 20`?",
  "options": [
    "A claim that `price` and 20 are equal, which Python verifies",
    "An instruction: make the name `price` refer to the value 20",
    "A question that produces a yes-or-no answer"
  ],
  "answer": 1,
  "explain": "In Python, `=` is an action performed when its line runs, not a statement of fact to be checked. Asking whether two things are equal is a different operation, with different syntax, coming in a later module."
}
```

Naming values is half the job; computing with them is the other half. Next: Numbers and Math.
