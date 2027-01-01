---
title: Scope
---

The functions you're writing now create names — parameters, running totals, results — and your programs already had names of their own. Sooner or later the same name shows up in both places, and you need to know: is that one variable or two? Python's answer is a small set of rules called scope — the region of a program in which a name exists. The rules fit in one lesson, and they're firm enough to trust forever.

## Names made in a function die with the call

```python
def measure_room(width, depth):
    area = width * depth
    return area

print(measure_room(4, 3))
print(area)
```

```output
12
NameError: name 'area' is not defined
```

`area` is a local variable: it comes into existence when a call starts and is discarded when the call returns. So are the parameters `width` and `depth`. The first print works because the function hands back the value before its locals vanish; the second fails because, outside the function, `area` never existed at all. That's why this sample isn't marked runnable — it dies on its final line, exactly as shown.

Locality is a feature, not a restriction. It means twenty functions can each have an `area`, a `total`, an `n` without a single collision, and you can call a function without first reading its body to check which of your names it might trample.

## Functions can read outward

A function that mentions a name it never assigns gets that name from outside:

```python run
minimum_order = 25

def qualifies_for_free_shipping(total):
    return total >= minimum_order

print(qualifies_for_free_shipping(30))
print(qualifies_for_free_shipping(12))
```

```output
True
False
```

The body mentions `minimum_order` but never assigns it, so Python looks beyond the function — to the top level of the file, called the global scope — finds it there, and reads it. This is how functions share a setting that would be tedious to pass into every call.

## Assignment creates a local

Reading outward is automatic. Writing outward is not:

```python run
count = 10

def reset_counter():
    count = 0
    print("inside:", count)

reset_counter()
print("outside:", count)
```

```output
inside: 0
outside: 10
```

Because `reset_counter` assigns to `count`, Python makes `count` local to the function — a second, separate variable that happens to share the name. Inside the call the local wins; we say it shadows the global. When the call ends, the local is discarded and the global emerges untouched, still `10`. The rule Python applies is blunt: if a name is assigned anywhere in a function's body, that name is local throughout that function.

## The global keyword

If you genuinely mean to reassign a top-level name from inside a function, Python makes you say so:

```python run
count = 10

def reset_counter():
    global count
    count = 0

reset_counter()
print(count)
```

```output
0
```

`global count` declares that `count` in this function means the module-level one, so the assignment reaches it. It works, and you should treat it as a last resort: a function that quietly rewrites variables outside itself is hard to reason about from the call site. The alternative usually reads better anyway — return the new value and let the caller do the assignment, where everyone can see it.

## The outermost ring: builtins

`print`, `len`, `range` — you never defined them, and they aren't at the top of your file either. They live in one final scope, builtins, which every Python program can see. When your code uses a name, Python searches the local scope first, then any enclosing function, then the global scope, then builtins, and takes the first match it finds. Which means you can shadow a built-in, and regret it:

```python
len = 4
print(len([1, 2, 3]))
```

```output
TypeError: 'int' object is not callable
```

The assignment makes `len` a global in your file, holding `4`; the lookup finds your `len` before the built-in one, and calling `4` like a function is nonsense. Nothing is permanently broken — delete the assignment and the built-in is reachable again — but plenty of confusing minutes have been lost right here.

::: warn
If a built-in suddenly "stops working" — say, `TypeError: 'int' object is not callable` on an innocent-looking `len(...)` — hunt for an assignment to that name earlier in the file. `list`, `sum`, `max`, and `len` make tempting variable names; resist them.
:::

```quiz
{
  "question": "A file sets `rate = 3` at top level. A function's body contains `rate = 5`, and the function is called once. What is `rate` at top level afterwards?",
  "options": [
    "`3` — the assignment created a local that vanished with the call",
    "`5` — the function reassigned the global",
    "`8` — the two assignments combine",
    "The call raises an error, because `rate` already exists"
  ],
  "answer": 0,
  "explain": "Assignment inside a function makes the name local. The function built its own `rate`, used it, and discarded it when the call ended; the global `rate` was shadowed for a moment, never changed."
}
```

```quiz
{
  "question": "When a function's body reads a name, in what order does Python search for it?",
  "options": [
    "Global scope first, then local",
    "Local, then enclosing functions, then global, then builtins",
    "Builtins first, so built-ins can never be shadowed",
    "All scopes at once — duplicate names are an error"
  ],
  "answer": 1,
  "explain": "The search moves outward from the innermost scope and stops at the first match — which is exactly why an assignment to `len` in your file wins over the built-in."
}
```

One rung of that search ladder — enclosing functions — has had no examples yet, because you haven't defined a function inside another function. You're about to. Functions can be created, handed around, and returned like any other value, and that idea is First-Class Functions, next.
