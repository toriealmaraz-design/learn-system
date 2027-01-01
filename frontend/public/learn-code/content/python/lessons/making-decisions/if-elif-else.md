---
title: if, elif, else
---

You can now ask Python questions and get `True` or `False` back — but so far the answers change nothing. The program still marches through every line, top to bottom, every time. A checkout that prints "Free shipping" for every order, qualified or not, is worse than no checkout at all. What you need is a way to say: run these lines *only if* the answer is yes.

## The if statement

```python run
cart_total = 62.50
if cart_total >= 50:
    print("Free shipping")
print("Order placed")
```

```output
Free shipping
Order placed
```

Four pieces of syntax. The keyword `if`. A condition — any expression that produces a boolean. A colon, which announces that a block of code is coming. And then the block itself: one or more lines, indented under the `if`.

That indentation is not decoration. In Python, indentation is how you tell the interpreter which lines belong to the branch. `print("Free shipping")` is indented, so it runs only when the condition is `True`. `print("Order placed")` is back at the left margin, so it's outside the block and runs no matter what. Change `cart_total` to `34.00` and run it again: the first print vanishes, the second survives.

The convention is four spaces per level of indentation, and essentially all Python code follows it. Your editor will insert them when you press Tab.

::: warn
Python insists that lines in the same block are indented identically. Indent one line with four spaces and the next with three — or mix tabs and spaces — and you'll get an IndentationError before your program runs a single line. Pick four spaces and never think about it again.
:::

## else: the other road

`if` on its own is "do this or skip it". Often you want "do this or do that" — every order either ships free or costs something:

```python run
cart_total = 34.00
if cart_total >= 50:
    print("Free shipping")
else:
    print("Shipping costs 4.99")
print("Order placed")
```

```output
Shipping costs 4.99
Order placed
```

`else` takes no condition of its own; it's the catch-all for when the `if` condition was `False`. Exactly one of the two blocks runs — never both, never neither.

## elif: more than two roads

Some decisions have more than two outcomes. A museum charges by age: under 5 free, under 18 pays 8, under 65 pays 15, everyone older pays 10. Chaining decisions like this is what `elif` — short for "else if" — is for:

```python run
age = 70
if age < 5:
    price = 0
elif age < 18:
    price = 8
elif age < 65:
    price = 15
else:
    price = 10
print("Ticket price:", price)
```

```output
Ticket price: 10
```

Python walks the chain from the top and runs the first branch whose condition is `True`, then skips everything below it. Here, 70 fails all three tests, so the `else` catches it. You can chain as many `elif` branches as you need; the final `else` is optional, but a chain that assigns a variable — like `price` here — usually wants one, so the variable is guaranteed to exist afterward.

Notice something subtle: the second branch says `age < 18`, not `5 <= age < 18`. It doesn't need the lower bound, because anyone under 5 was already claimed by the first branch. Each condition in a chain is checked only after all the ones above it have failed.

## Order matters

"First true branch wins" cuts both ways. Consider this fragment of a rearranged chain — don't run it, just read it:

```python
if age < 65:
    price = 15
elif age < 18:
    price = 8
```

A twelve-year-old satisfies `age < 65`, so the first branch fires, the child pays the adult price, and the `elif` never gets a look. The condition isn't wrong — it's just standing in front of a more specific one. When branches overlap, put the narrowest condition first. With thresholds like these, that means ordering them smallest to largest.

## Checkpoint

```quiz
{
  "question": "In the museum chain above, `age` is 4. What does Python assign to `price`?",
  "options": [
    "`0` — the first true condition wins and the rest are skipped",
    "`8`, because 4 is also less than 18",
    "`15`, because 4 is also less than 65",
    "Python raises an error because three conditions are true at once"
  ],
  "answer": 0,
  "explain": "Python checks conditions top to bottom and runs only the first branch that passes. `4 < 5` is `True`, so `price` becomes 0 and the `elif` conditions are never even evaluated."
}
```

```quiz
{
  "question": "What does indentation do in a Python `if` statement?",
  "options": [
    "Nothing — it just makes the code easier to read",
    "It tells Python which lines belong to the branch",
    "It must be exactly one tab, or Python rejects the file"
  ],
  "answer": 1,
  "explain": "Indentation is structure in Python, not style. Indented lines under the `if` run only when the condition holds; the block ends where the indentation does. Four spaces is the universal convention, but what Python enforces is consistency."
}
```

Branches decide *whether* a line runs. The other half of controlling a program is making lines run *again* — as many times as it takes. That's the job of *while Loops*.
