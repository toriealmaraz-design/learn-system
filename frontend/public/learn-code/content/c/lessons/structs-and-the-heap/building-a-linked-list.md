---
title: Building a Linked List
---

The dynamic array from the last lesson fixed one problem — its size can arrive at run time — but kept an older one: it's still a single contiguous block. Grow it and `realloc` may copy every element to a new home. Insert a value at the front and you must shift everything else one slot to the right. For a waitlist that people join and leave constantly, the array's defining virtue — everything side by side — becomes its cost.

A linked list makes the opposite bargain. Instead of one block, many: each value gets its own small heap allocation, called a node, holding the value and the address of the next node. Nothing is contiguous, so nothing ever needs shifting or wholesale copying — joining the list costs one `malloc` and two pointer assignments, no matter how long the list is. This is the first data structure you'll build with your own hands, and it's what the previous lessons were quietly setting up.

## A struct that points to its own kind

```c
struct node {
    int value;
    struct node *next;
};
```

A member of type plain `struct node` would be impossible — the struct would contain itself, which would contain itself, and its size would be infinite. A member of type `struct node *` breaks the recursion: a pointer's size is fixed no matter what it points to, so the compiler can lay the struct out. This trick — a struct holding a pointer to its own type — is called a self-referential struct, and it's the seed of every node-based structure in computing.

The other half of the design is the ending. `NULL`, the "points at nothing" value from Pointer Basics, gets a structural job here: the last node's `next` is `NULL`, and that's how every function that walks the list knows where to stop. A whole list is therefore represented by nothing more than a pointer to its first node, and an empty list is that pointer holding `NULL`.

## Growing at the front

```c
struct node *push_front(struct node *head, int value)
{
    struct node *fresh = malloc(sizeof *fresh);

    if (fresh == NULL) {
        return head;
    }
    fresh->value = value;
    fresh->next = head;
    return fresh;
}
```

Read the two middle assignments in order. `fresh->value = value` stores the payload. `fresh->next = head` points the new node at the current front of the list, whatever that is. Then the function returns `fresh`: the new node has become the front, and the caller records that by assigning the result back — `waitlist = push_front(waitlist, 412);`.

Notice what needed no special handling: the empty list. When `head` is `NULL`, `fresh->next` becomes `NULL`, making the new node correctly both first and last. Code that handles the empty case without an `if` is usually a sign the design is right. One compromise to be honest about: when `malloc` fails, this version quietly returns the list unchanged. A production version would signal the failure to its caller; the plumbing for that would bury the idea this lesson exists to show.

## Assembled and walking

```c run
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

struct node *push_front(struct node *head, int value)
{
    struct node *fresh = malloc(sizeof *fresh);

    if (fresh == NULL) {
        return head;
    }
    fresh->value = value;
    fresh->next = head;
    return fresh;
}

void print_list(const struct node *head)
{
    for (const struct node *cursor = head; cursor != NULL; cursor = cursor->next) {
        printf("%d -> ", cursor->value);
    }
    printf("end\n");
}

void free_list(struct node *head)
{
    while (head != NULL) {
        struct node *rest = head->next;

        free(head);
        head = rest;
    }
}

int main(void)
{
    struct node *waitlist = NULL;

    waitlist = push_front(waitlist, 412);
    waitlist = push_front(waitlist, 305);
    waitlist = push_front(waitlist, 118);

    print_list(waitlist);

    free_list(waitlist);
    return 0;
}
```

```output
118 -> 305 -> 412 -> end
```

`print_list` is the list-walking idiom you will write a hundred times: start a cursor at the head, follow `next` at every step, stop at `NULL`. Counting, summing, searching — each is this same loop with a different body. Note the printed order: ticket 118 comes first even though it was pushed last, because each `push_front` puts its node ahead of the others. The list remembers arrivals newest-first.

## Freeing without sawing off the branch

`free_list` contains one subtlety, and it's the whole reason the local `rest` exists. The tempting version — `free(head); head = head->next;` — frees the node and *then* reads `head->next` out of the memory it just released. That's use-after-free, the crime from malloc and free, committed once per node. So the loop saves the address of the rest of the list first, then frees, then steps. Every node freed exactly once, freed memory never touched.

A related habit carries over: after `free_list(waitlist)` returns, `waitlist` in `main` still holds the address of a freed node. This program ends immediately, so nothing goes wrong — in a longer one you'd assign `NULL` to it, restoring the honest empty-list state.

## Finding things, and the honest trade

```c
struct node *find(struct node *head, int wanted)
{
    for (struct node *cursor = head; cursor != NULL; cursor = cursor->next) {
        if (cursor->value == wanted) {
            return cursor;
        }
    }
    return NULL;
}
```

`find` returns a pointer to the first node holding `wanted`, or `NULL` — the same value doing sentinel duty yet again. But look at what the walk costs: reaching the fortieth node means visiting thirty-nine others, where an array answers `seats[39]` in a single step of pointer arithmetic. That's the trade in full. Arrays reach any element instantly but insert slowly; linked lists insert at the front instantly but reach slowly. Choosing a data structure is deciding which operation your program needs to be cheap.

::: note
Real programs use linked lists less often than courses imply — modern processors march through contiguous arrays far faster than they chase pointers scattered across the heap. Build the list anyway. It's the simplest node-and-pointer structure there is, and trees, graphs, and hash tables are all its descendants.
:::

```quiz
{
  "question": "Why is the member declared `struct node *next` rather than `struct node next`?",
  "options": [
    "A plain `struct node` member would make the struct contain itself, giving it infinite size — a pointer's fixed size breaks the recursion",
    "C forbids structs from containing any other struct",
    "Pointers copy faster, but `struct node next` would also compile",
    "Because the next node lives on the heap, and only pointers can refer to heap memory"
  ],
  "answer": 0,
  "explain": "A struct may contain other structs — just not itself, since its size would then be unbounded. A pointer to its own type is fine: the compiler knows a pointer's size without knowing the full layout it points to. Heap or stack has nothing to do with it — pointers refer to either."
}
```

```quiz
{
  "question": "In `free_list`, why must the loop copy `head->next` into `rest` before calling `free(head)`?",
  "options": [
    "Because `free` sets `head->next` to `NULL`, losing the rest of the list",
    "Because after `free(head)`, reading `head->next` touches memory that's been handed back — a use-after-free",
    "Because otherwise `free` would release the entire chain in one call",
    "It's only style — either order behaves identically"
  ],
  "answer": 1,
  "explain": "`free` releases the node's memory but doesn't rewrite it or follow anything. Reading `head->next` afterward means reading freed memory — undefined behavior that will often seem to work. Saving the address first means the freed node is never touched again."
}
```

Every claim this lesson made about freed nodes and untouched memory, you had to take on desk-checking and faith — use-after-free usually *looks* fine, which is exactly the problem. Debugging Memory is about the tools that check for real.
