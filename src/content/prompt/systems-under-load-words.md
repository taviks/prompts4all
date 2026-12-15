---
id: uvzeyyrwwvorz
inspiredBy: https://x.com/eulerfx/status/2128507750099685589
dateAdded: '2026-12-15'
category: vocabulary
title: Words for systems that stay up under load
---

Use the terms below when you design or change {the service or job}, so that it stays correct and available under heavy load and when a dependency fails. For each term, decide whether it applies to this task, and use only the terms that apply.

**Control the work that comes in**

- **Admission control:** decide at the entrance whether to accept a request. Reject it early when the system cannot finish it in time.
- **Rate limiting:** set a maximum number of requests for each caller in each time window. Return a clear error that says when to try again.
- **Prioritization:** label work by importance (a user who waits, a background job, a retry) and serve the most important class first.
- **Load shedding:** when the system is overloaded, drop the least important work first, on purpose, so that the rest does not slow down.
- **Backpressure:** let a slow consumer tell the producer to slow down. Use bounded queues and buffers, not ones that grow without a limit.
- **Adaptive throttling:** measure the errors and latency of a dependency, and send fewer calls to it automatically when it has problems.

**Handle a slow or failed dependency**

- **Timeouts and deadlines:** give each call a timeout, and pass the remaining deadline down, so that no work continues after the caller has stopped waiting.
- **Retries with exponential backoff and jitter:** wait longer after each failed attempt, plus a random amount, so that all clients do not retry at the same time.
- **Retry budget:** limit retries to a small part of the normal traffic, so that retries do not make an outage worse.
- **Circuit breaker:** after repeated failures, stop calls to the dependency for a time and fail fast. Then send a few test calls before you send all traffic again.
- **Bulkhead:** give each dependency or tenant its own pool of connections or workers, so that one slow part cannot use all the capacity.
- **Graceful degradation:** when a part fails, give a reduced result (cached data, fewer features), not an error.

**Make repeated and partial work safe**

- **Idempotency:** doing an operation two times has the same effect as doing it one time. Use an idempotency key for each request that changes state.
- **At-least-once delivery:** expect that a message can arrive more than one time, and make each handler idempotent.
- **Dead-letter queue:** move a message that fails again and again to a separate queue for review, so that it does not block the other messages.
- **Transactional outbox:** write the state change and the outgoing message in the same database transaction, and send the message from there. Then no message is lost, and no message is sent for a change that did not happen.
- **Compensation:** when a later step of an operation with many steps fails, undo each completed step with a separate action (for example, a refund for a charge). This is the base of the saga pattern.

Output:

1. Before you write code, list the terms that apply, with one sentence for each about how you will use it.
2. For each code path that you change, say what happens when the dependency is slow, when it fails, and when traffic is 10 times the normal level.
3. After the work, list the terms that you did not use, with the reason, one line each.
