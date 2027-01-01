---
title: Enums, Typedefs, Unions
---

An order in a shop system is in exactly one state: awaiting payment, paid, shipped, or delivered. With the tools so far you'd code that as an `int` and a convention you keep in your head — 0 means pending, 1 means paid, and so on. Six weeks later, `if (status == 2)` means nothing to anyone, including you. Magic numbers rot.

C has three more type-shaping tools beyond structs, and this lesson covers all of them: `enum` gives names to a fixed menu of values, `typedef` gives a shorter name to any existing type, and `union` — the strange one — lets several members share the same bytes.

## enum: a menu of named values

```c run
#include <stdio.h>

enum order_status { PENDING, PAID, SHIPPED, DELIVERED };

const char *describe(enum order_status status)
{
    switch (status) {
    case PENDING:
        return "awaiting payment";
    case PAID:
        return "paid, in the warehouse";
    case SHIPPED:
        return "on a truck";
    case DELIVERED:
        return "delivered";
    }
    return "unknown";
}

int main(void)
{
    enum order_status current = SHIPPED;

    printf("order 7031 is %s\n", describe(current));
    printf("underneath, that state is the int %d\n", current);
    return 0;
}
```

```output
order 7031 is on a truck
underneath, that state is the int 2
```

An `enum` declaration lists enumerators — named integer constants. Unless you say otherwise they count from zero: `PENDING` is 0, `PAID` is 1, `SHIPPED` is 2. You can assign values explicitly when the numbers themselves matter, as in `enum http_status { OK = 200, NOT_FOUND = 404 };`.

The second `printf` tells you the honest truth: an enum variable is an integer wearing a name tag. C won't stop you assigning 42 to `current`, and the enumerators mix freely with ordinary arithmetic. What you gain is source code that says `SHIPPED` where it means shipped — and a partnership with `switch`, which reads exactly like the state diagram you'd sketch on paper.

::: tip
When you `switch` over an enum, write a case for every enumerator and leave `default` out. With `-Wall`, GCC then warns whenever a `switch` misses one — so the month you add a `RETURNED` state, the compiler lists every switch you forgot to update.
:::

## typedef: a new name for an old type

Writing `struct track` — both words — at every declaration gets old, and C offers a rename tool. `typedef` declares an alias for an existing type, and it folds neatly around a struct declaration:

```c
typedef struct track {
    char title[40];
    int seconds;
} Track;
```

From here on, `Track` and `struct track` name the same type, and functions can take a `Track *` without the keyword. The same trick works on enums, and on plain types too: `typedef long track_id;` lets a parameter announce itself as `track_id`, which documents intent where a bare `long` says nothing.

Be clear about what `typedef` doesn't do: it creates no new type. `track_id` *is* `long`; the compiler will let you pass any `long` where a `track_id` is expected without a murmur. It's naming, not protection.

## union: one space, several interpretations

A struct with an `int` and a `double` member has room for both, side by side. A union declares its members the same way but gives them all the same starting address — the union is as big as its largest member, and writing one member overwrites the bytes of the others.

```c run
#include <stdio.h>

union payload {
    int count;
    double ratio;
    char text[8];
};

int main(void)
{
    printf("int %zu, double %zu, char[8] %zu\n",
           sizeof (int), sizeof (double), sizeof (char[8]));
    printf("union holding any of them: %zu\n", sizeof (union payload));
    return 0;
}
```

```output
int 4, double 8, char[8] 8
union holding any of them: 8
```

Those are the sizes on the course's Compiler Explorer machine; the exact numbers can differ elsewhere, but the relationship holds: the union is the size of its largest member, not the sum. Read the member you last wrote and you get what you stored. Read a different one and you get the same bytes reinterpreted as another type — occasionally deliberate systems trickery, usually a bug.

Which member is currently live is something the union itself does not track. That's why the standard pattern pairs a union with a tag — an enum recording the interpretation in force:

```c
struct config_value {
    enum { AS_FLAG, AS_LIMIT, AS_LABEL } kind;
    union {
        int flag;
        long limit;
        char label[16];
    } as;
};
```

A configuration setting might be an on/off flag, a numeric limit, or a short label — never more than one at a time, so a struct holding all three would waste the space of two. Here the union holds whichever is live, and `kind` records which that is. Every read checks `kind` first — a `switch`, naturally — before touching `as.flag` or its siblings. C does not enforce this discipline; the tag is a promise your code keeps to itself, which is why unions rank as the least-used of the three tools and the one to reach for last.

```quiz
{
  "question": "Given `enum weekday { MON, TUE, WED, THU, FRI };`, what is the value of `WED`?",
  "options": [
    "The string \"WED\"",
    "2",
    "3",
    "A value of a distinct type that C refuses to mix with `int`"
  ],
  "answer": 1,
  "explain": "Enumerators count from zero unless assigned explicitly, so `MON` is 0 and `WED` is 2. And it is an ordinary integer constant — C will happily let it mix with any `int` arithmetic, which is both the convenience and the limitation of enums."
}
```

```quiz
{
  "question": "After `union payload p; p.ratio = 0.5;`, what does reading `p.count` give you?",
  "options": [
    "0 — the double 0.5 is converted to an int",
    "The bytes of the double reinterpreted as an int: some number with no arithmetic relationship to 0.5",
    "Always 0, because `count` was never written",
    "Nothing — the program won't compile"
  ],
  "answer": 1,
  "explain": "No conversion happens, because union members share the same storage. Writing `ratio` filled those bytes with a double's representation, and reading `count` reinterprets some of them as an int — a value that looks like noise. This is exactly why tagged unions track which member is live."
}
```

Structs, enums, and unions let you shape data to fit the problem — but every variable you've made with them still has its size and lifetime fixed before the program runs. The next lesson, malloc and free, is where you start asking for memory while it runs.
