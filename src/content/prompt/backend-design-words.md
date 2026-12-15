---
id: imuqwlxdzlmnq
inspiredBy: https://x.com/swyx/status/2128495811449491895
dateAdded: '2026-12-15'
category: vocabulary
title: Words for better backend design
---

Use the terms below when you design and build {the feature or service}. Each term names a design choice. For each term, decide whether it applies to this task, and use only the terms that apply. Do not add a mechanism only because it is on this list: each one is more code to keep.

**Data and state**

- **Event-sourced:** store each change as an event, and build the current state from the events. You get the full history and can replay it.
- **Explicit state machine:** list the states and the allowed transitions in one place, and reject all other transitions. Do not spread status flags across the code.
- **Versioned schemas:** give each stored or sent data shape a version, so that old and new code can both read it during a change.
- **Expand and contract migrations:** add the new column or field first, move the readers and writers to it, and remove the old one last. No migration breaks the code that is running.
- **Preemptive pluralization:** where the product says "one" (one owner, one address, one plan), ask whether it will become "many". If the cost is small now, model it as many.
- **Local-first:** keep the main copy of the data on the device, so that the app works offline, and sync it with the server.

**Access and safety**

- **AuthN vs AuthZ:** authentication finds out who the caller is. Authorization decides what the caller can do. Check both, as separate steps, on each request.
- **Least privilege:** give each service, token and user only the access that its work needs.
- **Audit log:** an append-only record of who did what, to which object, and when. Write an entry for each change to money, access or data.
- **PII and secret redaction:** remove personal data and secrets from logs, traces, errors and analytics before they leave the process.
- **Crypto agility:** keep the choice of cryptographic algorithms in one place, so that you can change them without a rewrite. The NSA CNSA Suite 2.0 lists the algorithms to plan for, including post-quantum ones.

**Structure**

- **Composable primitives:** a few small operations that combine, in place of many large endpoints for special cases.
- **Control plane vs data plane:** keep the part that configures the system (slow, rare, careful) apart from the part that serves traffic (fast, frequent). A failure in the control plane must not stop the data plane.
- **Workflow orchestration:** run jobs that have many steps and can fail halfway on a durable workflow engine that records each step and resumes after a failure. Do not chain callbacks and cron jobs.
- **Single owner per entity:** send all writes for one entity (a document, a room, an account) to one process that owns it, so that writes to it never conflict. Cloudflare Durable Objects are one implementation.
- **Typed errors:** make the errors that a function can return part of its type, so that each caller must handle them. Effect is one TypeScript library for this.
- **Request context:** one object that carries the caller, the tenant, the trace id and the deadline through each call.
- **Feature flag:** ship code turned off, turn it on for some users, and turn it off fast if it fails.

**Performance**

- **I/O bound vs compute bound:** before you optimize, find out whether the time goes to waiting (network, disk, database) or to the CPU. The fixes are different.
- **Batched database queries:** load related rows in one query, not one query for each row (the N+1 problem).

**Operations**

- **Observability:** structured logs, metrics and traces, so that you can answer a new question about production without a new deploy.
- **Anomaly detection:** alert when a value moves away from its normal behavior (error rate, latency, signups, spend), not only when it crosses a fixed limit.
- **Chaos engineering:** cause failures on purpose (stop a process, slow a dependency) to prove that the system recovers.

Output:

1. Before you write code, list the terms that apply, with one sentence for each about how you will use it.
2. After the work, list the terms that you did not use, with the reason, one line each.
