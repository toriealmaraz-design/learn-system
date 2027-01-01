---
title: Structs
---

Suppose you're building a small music player. Every track has a title, a duration in seconds, and a star rating. With the tools you have so far, a collection means three parallel arrays, where `titles[7]`, `seconds[7]`, and `ratings[7]` describe the same track — but only as long as nothing ever reorders one array without the others. Passing one track to a function means passing three arguments. The track is a single thing in your head, yet nothing in the program says its pieces belong together.

A struct fixes that. It's a type you define yourself: a bundle of named pieces, possibly of different types, handled as one value.

## Declaring the type

```c
struct track {
    char title[40];
    int seconds;
    int rating;
};
```

This declares a new type whose full name is `struct track` — both words, every time you use it. The declarations inside the braces are the members: every value of this type carries its own `title`, `seconds`, and `rating`. Note the semicolon after the closing brace; leaving it off produces some of GCC's least helpful error messages.

The declaration allocates nothing. Like a function prototype, it teaches the compiler a shape; memory arrives when you define a variable of the type. That's why the declaration usually sits at file scope, above the functions — or in a header, once a program spans several files — where everything can see it.

## Members and the dot

```c run
#include <stdio.h>

struct track {
    char title[40];
    int seconds;
    int rating;
};

int main(void)
{
    struct track opener = { "Airbag", 284, 4 };

    printf("%s: %d s, %d stars\n", opener.title, opener.seconds, opener.rating);

    opener.rating = 5;
    printf("%s again: %d stars\n", opener.title, opener.rating);
    return 0;
}
```

```output
Airbag: 284 s, 4 stars
Airbag again: 5 stars
```

The braced initializer fills members in declaration order, the way array initializers do. The dot operator selects one member, and it works on both sides of an assignment: `opener.rating` is read by the first `printf` and overwritten just after. Each member behaves exactly like a variable of its own type — `opener.seconds` is an `int` in every way that matters.

You can also initialize by name: `struct track quiet = { .title = "Pyramid Song", .seconds = 301 };`. Any member you don't mention starts at zero. Once a struct has more than two or three members, the named form is much harder to get wrong.

## Structs copy — all the way through

Assignment between two structs of the same type copies every member:

```c run
#include <stdio.h>

struct track {
    char title[40];
    int seconds;
};

int main(void)
{
    struct track studio = { "Weird Fishes", 318 };
    struct track live = studio;

    live.seconds = 344;

    printf("%s, %d s\n", studio.title, studio.seconds);
    printf("%s, %d s\n", live.title, live.seconds);
    return 0;
}
```

```output
Weird Fishes, 318 s
Weird Fishes, 344 s
```

`live` starts as a member-for-member copy of `studio`, and from then on the two are independent: changing one leaves the other alone. Look closely at what got copied — the title, a `char` array. Arrays refuse plain assignment on their own, as you found in the Arrays lesson; wrap one in a struct and it copies along with everything else. The struct is the unit.

The same by-value rule applies to function calls. Pass a struct to a function and the function receives a copy, exactly as an `int` parameter is a copy — modify it inside and the caller notices nothing.

## Pointers to structs, and the arrow

Copying a small struct is cheap, but structs grow — and copying defeats any function whose job is to modify the caller's data, the exact problem you solved in Pointers as Parameters. The habit transfers directly: functions that modify a struct take a pointer to it.

Given a `struct track *t`, member access is `(*t).seconds` — the parentheses are required because `.` binds tighter than `*`. C offers a shorthand that everyone uses instead: `t->seconds`, read as "follow the pointer, then select the member".

```c run
#include <stdio.h>

struct track {
    char title[40];
    int seconds;
};

void add_silence(struct track *t, int extra)
{
    t->seconds += extra;
}

int main(void)
{
    struct track closer = { "Videotape", 279 };

    add_silence(&closer, 4);
    printf("%s now runs %d s\n", closer.title, closer.seconds);
    return 0;
}
```

```output
Videotape now runs 283 s
```

`add_silence` receives the address of `closer`, reaches through it with `->`, and the caller's struct changes. From here on, this is the default shape of C code that works on records: the struct declared once at the top, functions taking a `struct track *`, the arrow doing the reaching.

::: deep
`sizeof (struct track)` is often larger than the sum of the members' sizes. Compilers insert invisible padding bytes between members so each lands on an address the processor can access efficiently, which means the order you declare members in can change the struct's total size. This matters when you store millions of them, and not before.
:::

```quiz
{
  "question": "You have `struct track *current`. How do you read its `seconds` member?",
  "options": [
    "`current.seconds` — the dot works on pointers too",
    "`*current.seconds` — dereference, then select",
    "`current->seconds`, or equivalently `(*current).seconds`",
    "`seconds(current)` — members are accessed like functions"
  ],
  "answer": 2,
  "explain": "`current` is a pointer, so it must be followed before a member can be selected. `(*current).seconds` spells that out, and `->` is the shorthand for it. `*current.seconds` fails because `.` binds tighter than `*` — it applies the dot first, to a pointer, which has no members."
}
```

```quiz
{
  "question": "After `struct track b = a;`, what is the relationship between `a` and `b`?",
  "options": [
    "`b` is another name for `a` — changes to one show up in the other",
    "`b` holds copies of all of `a`'s members and is independent from then on",
    "`b` shares `a`'s array members but copies the rest",
    "The line doesn't compile — structs can't be assigned"
  ],
  "answer": 1,
  "explain": "Struct assignment copies every member, arrays included. Afterward the two structs are separate values: writing to `b.seconds` leaves `a.seconds` alone. Nothing is shared unless a member is itself a pointer — and then only the address is copied, not what it points to."
}
```

A struct bundles several values into one. Just as often you need the opposite kind of type: a single value chosen from a fixed menu — an order that is pending, paid, or shipped, and nothing else. That tool and two more type-shaping tricks are next, in Enums, Typedefs, Unions.
