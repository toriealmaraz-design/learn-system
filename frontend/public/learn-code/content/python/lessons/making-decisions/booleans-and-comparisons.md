---
title: Booleans and Comparisons
---

Every program you've written so far does exactly the same thing every time it runs. Real programs can't afford that. A checkout needs to know whether the order qualifies for free shipping. A sign-up form needs to know whether the password is long enough. A thermostat needs to know whether the room is too warm. All of these are yes-or-no questions, and before Python can act on the answers, it needs a way to represent them.

## Two values, one type

Python has exactly two values for yes and no: `True` and `False`. Capital first letter, no quotes — they're not strings, and they're not numbers. Together they form their own type, called `bool`, short for *Boolean*, after George Boole, the mathematician who worked out the algebra of true and false a century before anyone could build a computer to use it.

You'll rarely type `True` or `False` directly. Mostly they arrive as the answer to a question:

```python run
print(3 > 2)
print(3 > 5)
```

```output
True
False
```

`>` is a comparison operator. It takes the two values on either side, compares them, and produces a boolean. `3 > 2` isn't a statement of fact sitting in your code — it's an expression Python evaluates, exactly the way it evaluates `3 + 2`, except the result is `True` instead of `5`.

## The six comparisons

Python has six comparison operators:

| Operator | Question it asks |
| --- | --- |
| `==` | equal to? |
| `!=` | not equal to? |
| `<` | less than? |
| `>` | greater than? |
| `<=` | less than or equal to? |
| `>=` | greater than or equal to? |

They work on variables just as well as on literal values, and they'll happily compare an `int` to a `float`:

```python run
cart_total = 62.50
free_shipping_threshold = 50
print(cart_total >= free_shipping_threshold)
print(cart_total == free_shipping_threshold)
print(cart_total != free_shipping_threshold)
```

```output
True
False
True
```

::: warn
One equals sign stores; two ask. `cart_total = 50` puts 50 into the variable. `cart_total == 50` asks whether it's there. Typing `=` where you meant `==` is one of the most common beginner bugs — Python usually catches it with a SyntaxError, but the habit worth building now is to hear "gets" for `=` and "equals?" for `==` as you read.
:::

Strings compare too. Equality checks them character by character, and case counts:

```python run
print("Paris" == "paris")
```

```output
False
```

To Python, `"P"` and `"p"` are as different as `"P"` and `"Q"`. When a login system rejects a username you're sure you typed correctly, a stray capital letter is often the culprit.

## Combining questions: and, or, not

Real conditions are rarely single questions. A venue admits you if you're at least 18 *and* you hold a ticket. Python combines booleans with three operators — `and`, `or`, `not` — spelled as plain English words:

```python run
age = 34
has_ticket = True
print(age >= 18 and has_ticket)
print(age >= 65 or has_ticket)
print(not has_ticket)
```

```output
True
True
False
```

`and` produces `True` only when both sides are true. `or` produces `True` when at least one side is — including when both are, which is why the second line prints `True` even though 34 is nowhere near 65. `not` flips whatever it's given. Note the name `has_ticket`: booleans stored in variables read best when the name sounds like a question — `has_ticket`, `is_open`, `passed_review` — so the code that uses them later reads like a sentence.

## Chaining comparisons

For range checks — is this value between two others? — Python lets you write the comparison the way you'd write it in math:

```python run
temperature = 37.2
print(36.1 <= temperature <= 37.5)
```

```output
True
```

The chain `36.1 <= temperature <= 37.5` is shorthand for `36.1 <= temperature and temperature <= 37.5`, and Python evaluates it exactly that way. Few languages allow this; it's one of Python's small kindnesses.

## Checkpoint

```quiz
{
  "question": "You want to check that `password_length` is at least 8. Which expression asks that?",
  "options": [
    "`password_length = 8`",
    "`password_length > 8`",
    "`password_length >= 8`",
    "`password_length => 8`"
  ],
  "answer": 2,
  "explain": "\"At least 8\" includes 8 itself, so you need `>=`. A single `=` stores 8 rather than asking anything, `>` wrongly rejects exactly 8, and `=>` isn't a Python operator at all."
}
```

```quiz
{
  "question": "With `age = 15` and `has_ticket = True`, what does `age >= 18 and has_ticket` evaluate to?",
  "options": [
    "`True`, because one of the two sides is true",
    "`False`, because `and` needs both sides to be true",
    "An error, because you can't combine a comparison with a variable"
  ],
  "answer": 1,
  "explain": "`and` demands both. `age >= 18` is `False`, so the whole expression is `False` no matter what `has_ticket` holds. One-true-is-enough is how `or` behaves, not `and`."
}
```

A boolean sitting inside a `print` call is just trivia. The next lesson, *if, elif, else*, is where these answers start steering what your program actually does.
