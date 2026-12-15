---
id: qzsuykolrrbzc
inspiredBy: https://x.com/poteto/status/2128224903812006072
dateAdded: '2026-12-15'
category: vocabulary
title: Words for interfaces that feel fast and responsive
---

Use the terms below when you build or review {the interface or interaction}. They name the details that make an interface feel fast and responsive. Some come from game design. For each term, decide whether it applies to this task, and use only the terms that apply.

**Speed that people feel**

- **Perceived latency:** how long a wait feels, not how long it is. Show a response immediately, even when the work continues.
- **Optimistic UI:** show the result of an action immediately. If the server rejects it, undo the change and show a clear message.
- **Undo, not confirm:** do the action and offer undo for a few seconds, in place of a confirmation dialog before the action.

**Input that forgives**

- **Coyote time:** accept an input for a short time after its exact window closes (in a game, a jump just after the player leaves the edge), because people react late. In an interface: keep a submenu open for a moment after the pointer leaves it.
- **Input buffering:** accept an input a short time before it becomes valid, and run it when it does. For example, keep keys that the user types while a field loads.

**Feedback that has weight**

- **Hitstop:** a very short pause, a few frames, at the moment of impact, so that the impact feels strong. In an interface: a short hold on the success state before the next screen.
- **Impact frame:** one strong frame at the moment of contact (a flash, a change of scale) that marks the event.

**Interfaces that guide**

- **Progressive disclosure:** show the common options first, and show the advanced ones when the user asks for them.
- **Information scent:** labels and links tell users what they will find before they click, so that they choose the correct path the first time.
- **Graceful degradation:** when a feature cannot work (no network, an old browser, no JavaScript), the rest of the interface continues to work.
- **Reduced motion:** obey the reduced-motion setting of the system. Replace movement with a fade or with no animation.

Output:

1. For each term that applies, give the place in the interface and the change.
2. Make the changes, then test each one by using the interface, not by reading the code.
3. List the terms that you did not use, with the reason, one line each.
