---
title: Threads, Processes, and asyncio
---

Imagine a program that checks three stock prices over the network. Each check takes about a second — not because your machine is slow, but because the request crosses the internet and back while your CPU sits idle. Done one after another, three checks take three seconds, and thirty would take thirty. Nearly all of that time is *waiting*, and waiting is the first thing concurrency can claw back.

To experiment without a network, here's a stand-in: `time.sleep(1)` waits one second, which is exactly what a slow network call looks like from your program's point of view.

```python
import time

def fetch_price(ticker):
    time.sleep(1)
    return f"{ticker}: ok"

start = time.perf_counter()
for ticker in ["AAPL", "MSFT", "NVDA"]:
    print(fetch_price(ticker))
print(f"seconds elapsed: {time.perf_counter() - start:.0f}")
```

```output
AAPL: ok
MSFT: ok
NVDA: ok
seconds elapsed: 3
```

`time.perf_counter` is a stopwatch reading, and the arithmetic confirms the diagnosis: three sequential waits, three seconds. The waits don't overlap because a Python program normally has a single *thread* — one line of execution, doing one thing at a time. The fix is more of them.

## Threads: overlap the waiting

A thread is an independent line of execution inside your program, scheduled by the operating system. All threads in a program share the same memory — the same variables and objects. The standard library's friendliest interface is `ThreadPoolExecutor` from `concurrent.futures`:

```python
import time
from concurrent.futures import ThreadPoolExecutor

def fetch_price(ticker):
    time.sleep(1)
    return f"{ticker}: ok"

start = time.perf_counter()
with ThreadPoolExecutor() as pool:
    for result in pool.map(fetch_price, ["AAPL", "MSFT", "NVDA"]):
        print(result)
print(f"seconds elapsed: {time.perf_counter() - start:.0f}")
```

```output
AAPL: ok
MSFT: ok
NVDA: ok
seconds elapsed: 1
```

Same work, one second. `pool.map` is the `map` idea from the first-class functions lesson with a twist: each call runs on its own thread, so all three sleeps happen at once. The executor is a context manager, so `with` guarantees every thread finishes before the block ends, and `map` hands back results in the order you submitted the work — regardless of which thread finished first.

::: warn
Because threads share memory, two threads updating the same list or dictionary can interleave and corrupt each other's work — a *race condition*, and among the nastiest bugs to reproduce. The pattern above dodges it: give each thread its own inputs, take back return values, and mutate nothing shared.
:::

## The GIL, and when threads don't help

Now the catch. Change `fetch_price` to something that *computes* for a second — summing millions of numbers, say — instead of sleeping, and the threaded version takes just as long as the loop. The reason is the Global Interpreter Lock, the GIL: a lock inside the standard Python interpreter that lets only one thread execute Python code at any instant. Threads waiting on a network, a disk, or a `sleep` release the lock, which is why the demo above overlapped beautifully. Threads doing arithmetic all queue for the same lock and take turns.

So the question to ask is: is my program slow because it's *waiting* or because it's *computing*? Waiting — called I/O-bound — is thread territory. Computing — CPU-bound — needs *processes*: separate copies of the Python interpreter, each with its own memory and its own GIL, genuinely running on different CPU cores. The interface is deliberately familiar:

```python
from concurrent.futures import ProcessPoolExecutor

if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        counts = pool.map(count_primes, [2_000_000] * 4)
        print(sum(counts))
```

This is a sketch, not a complete program — it assumes some slow, pure-computation `count_primes` is defined above it. Swap `ThreadPoolExecutor` for `ProcessPoolExecutor` and the four calls run on four cores. The `__main__` guard is mandatory here: each worker process imports your file to find the function, and the guard keeps that import from launching yet more workers. Processes cost more than threads — starting one is slow, and every argument and result is copied between memories rather than shared — so they earn their keep only when there's real computation to split.

::: deep
The GIL belongs to CPython, the standard interpreter, not to the Python language itself. Recent releases ship an experimental "free-threaded" build without it. For code you write today, plan around the lock: threads for waiting, processes for computing.
:::

## asyncio: concurrency without threads

There's a third design, built for programs that are almost entirely waiting — chat servers, web scrapers, anything juggling thousands of connections. `asyncio` runs on a single thread and never races itself. Instead of the operating system interrupting threads whenever it pleases, your functions volunteer their pauses:

```python
import asyncio

async def fetch_price(ticker):
    await asyncio.sleep(1)
    return f"{ticker}: ok"

async def main():
    results = await asyncio.gather(
        fetch_price("AAPL"), fetch_price("MSFT"), fetch_price("NVDA")
    )
    for result in results:
        print(result)

asyncio.run(main())
```

```output
AAPL: ok
MSFT: ok
NVDA: ok
```

Total time: about one second again. `async def` declares a *coroutine* — a function that can pause partway through and resume later, a close cousin of the generators you've already written. `await` marks each pause point: "I'm about to wait; run something else meanwhile." `asyncio.gather` starts the three coroutines together and collects their results in order, and `asyncio.run` starts the event loop — the scheduler that hops between paused coroutines. One caution: only `await`-able operations cooperate. An ordinary `time.sleep(1)` inside a coroutine blocks the single thread and freezes everything; that's why the sample sleeps with `asyncio.sleep`.

Choosing between the three is less mysterious than it looks. Mostly waiting, a handful of tasks: threads, because ordinary functions and libraries work unchanged. Mostly waiting, thousands of tasks: asyncio, if your libraries support it. Mostly computing: processes. And if the program is fast enough already — the honest answer for most scripts — plain sequential code remains the easiest to write, test, and debug.

```quiz
{
  "question": "A function spends its time doing pure arithmetic. You split it across four threads on a four-core machine. What happens to the total runtime?",
  "options": [
    "It drops to roughly a quarter, one core per thread",
    "It stays about the same, because the GIL lets only one thread execute Python code at a time",
    "It halves — threads always give some speedup",
    "It fails, because Python forbids threads from doing arithmetic"
  ],
  "answer": 1,
  "explain": "Threads overlap waiting, not computing. CPU-bound threads take turns holding the GIL, so four of them run about as fast as one. To use four cores on computation, use `ProcessPoolExecutor` — each process has its own interpreter and its own GIL."
}
```

```quiz
{
  "question": "Inside an `async def` coroutine, what's the difference between `await asyncio.sleep(1)` and `time.sleep(1)`?",
  "options": [
    "None — both pause the coroutine for one second",
    "`asyncio.sleep` is less accurate but faster to call",
    "`await asyncio.sleep(1)` lets other coroutines run during the wait; `time.sleep(1)` blocks the whole event loop",
    "`time.sleep` raises an exception inside coroutines"
  ],
  "answer": 2,
  "explain": "asyncio's concurrency is cooperative: progress happens only at `await` points, where a coroutine hands control back to the event loop. `time.sleep` never hands anything back — it stalls the single thread, and every other coroutine stalls with it."
}
```

Environments, tests, and now concurrency — you're working the way professionals work. One lesson remains: a map of Where to Go Next.
