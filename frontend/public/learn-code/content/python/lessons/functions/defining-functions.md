---
title: Defining Functions
---

At some point in the last two modules you copied a line of your own code, pasted it somewhere else, and changed one number. Here is that habit at its most honest — converting three temperatures from Celsius to Fahrenheit with only the tools you have so far:

```python
print("London:", 11 * 9 / 5 + 32)
print("Cairo:", 30 * 9 / 5 + 32)
print("Oslo:", -4 * 9 / 5 + 32)
```

It works, but the formula lives in three places. Mistype it once and one city is quietly wrong; decide later to round the results and you're making the same edit three times. The cure for duplicated computation is the function: a block of code you name once and invoke wherever you need it. You've been calling functions since your first program — `print`, `len`, `range`. This is the lesson where you start writing your own.

## def gives code a name

```python run
def to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32

print("London:", to_fahrenheit(11))
print("Cairo:", to_fahrenheit(30))
print("Oslo:", to_fahrenheit(-4))
```

```output
London: 51.8
Cairo: 86.0
Oslo: 24.8
```

The keyword `def` starts a function definition. After it comes the function's name, which follows the same rules as a variable name; then parentheses holding the parameters — names for the values each caller will supply; then a colon and an indented body, indented exactly the way an `if` or `for` body is. Calling your function looks just like calling `print`: name, parentheses, values inside. When `to_fahrenheit(11)` runs, the parameter `celsius` is assigned `11`, the body executes, and the result comes back to the caller. The formula now exists in exactly one place; change it there and all three cities change with it.

::: note
Reaching a `def` does not run the body. Python creates the function, attaches the name to it, and moves on; the body runs only when the function is called, once per call. A `def` you never call is code that never executes.
:::

## return hands a value back

The word `return` does the quiet, essential work in that definition: it delivers a value to whoever made the call. Wherever the call appears, the returned value takes its place — which means a call can sit anywhere a value can.

```python run
def double(n):
    return n * 2

result = double(21)
print(result)
print(double(double(5)))
```

```output
42
20
```

`double(21)` evaluates to `42`, and that value lands in `result` like any other assignment. The last line composes two calls: the inner `double(5)` produces `10`, which feeds straight into the outer call to make `20`. This is the real difference between returning and printing: `print` shows a value to a human and drops it, while `return` hands it back to the program so the computation can continue. A habit worth forming early: functions return, and the program prints at the edges.

## No return means None

What about a function that never returns anything?

```python run
def greet(name):
    print("Hello,", name)

outcome = greet("Ada")
print(outcome)
```

```output
Hello, Ada
None
```

`greet` does its printing, reaches the end of its body, and Python supplies a return value anyway: `None`, the special value that means "nothing here". `None` is a real value — you can assign it, compare with it, print it — but it is not the greeting and never will be. If you ever assign a function's result and find yourself staring at `None`, check whether that function actually returns something or merely prints.

## return ends the function immediately

`return` also stops the function on the spot, the way `break` stops a loop. That makes it the natural way to answer a question the moment the answer is known:

```python run
def first_negative(numbers):
    for n in numbers:
        if n < 0:
            return n
    return None

print(first_negative([8, 3, -5, 12, -2]))
```

```output
-5
```

The loop reaches `-5`, returns it, and the function is finished — `12` and `-2` are never examined. The final `return None` runs only if the loop completes without finding a negative. Python would return `None` there anyway, but writing it out tells the next reader that the empty-handed case was considered, not forgotten.

```quiz
{
  "question": "A function's entire body is `print(\"saved\")`. What does calling it return?",
  "options": [
    "The string `\"saved\"`",
    "`None`, because the body never uses `return`",
    "`True`, because the print succeeded",
    "Nothing — the call cannot be assigned to a variable"
  ],
  "answer": 1,
  "explain": "`print` displays text and hands nothing back; a function without a `return` returns `None`. Assigning the call to a variable is perfectly legal — the variable simply holds `None`."
}
```

```quiz
{
  "question": "Python reads a `def` statement at the top of a file. When does the function's body run?",
  "options": [
    "Immediately, as soon as the `def` is read",
    "Each time the function is called, and not before",
    "Once, when the file finishes loading",
    "Only if the function contains a `return`"
  ],
  "answer": 1,
  "explain": "A `def` creates the function and binds its name; the body waits. It executes from the top on every call — zero calls, zero executions."
}
```

Every function in this lesson took exactly one value in and handed one value out. The parentheses in a definition can carry far more — several parameters, defaults for callers who don't care, even room for any number of arguments. That machinery is next, in Parameters and Arguments.
