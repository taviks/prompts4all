---
id: kyjysmmvczikf
inspiredBy: https://x.com/poteto/status/2128224903812006072
dateAdded: '2026-12-15'
category: vocabulary
title: Words for correct concurrent code
---

Use the terms below when you design, build or review {the concurrent code, protocol or algorithm}. They name properties that you can state and check, in place of "make it reliable". For each term, decide whether it applies to this task, and use only the terms that apply.

**Properties to state**

- **Invariant:** a statement that must be true at each stable point (for example, the balance equals the sum of the entries). Write it down and check it in tests.
- **Safety:** something bad never happens. For example, two users never get the same seat.
- **Liveness:** something good happens eventually. For example, each request gets an answer. A system that does nothing is safe but not live, so state both.
- **Deadlock freedom:** no group of tasks waits for each other forever. Take locks in one fixed order, or use timeouts.

**Consistency models**

- **Atomicity:** an operation happens completely or not at all. No other part of the system sees it half done.
- **Linearizability:** each operation seems to take effect at one instant between its start and its end, so all clients see one order that agrees with real time.
- **Serializability:** the result of concurrent transactions is the same as the result of some order of them, one after another. This is not the same as linearizability.
- **Eventual consistency:** copies can disagree for a time, but they agree after the updates stop. Say what the user sees during that time.
- **Race condition:** the result depends on the timing of two operations that run at the same time, such as a read and a write of the same value without a lock.

**Checks that do not lie**

- **Vacuously true:** a statement about all members of an empty set is always true. "All tests passed" is vacuously true when no test ran. Make sure that the set is not empty.
- **Property-based testing:** generate many random inputs and check that an invariant holds for each, in place of a few examples that you chose.

Output:

1. State the invariants, the safety properties and the liveness properties of {the code}, one sentence each.
2. For each property, say how the code makes sure that it holds, and name the test or check that proves it.
3. Mark each property that has no check, and add a check or say why you cannot.
