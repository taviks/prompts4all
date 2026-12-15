---
id: ejsthdxfcewne
inspiredBy: https://x.com/vineerpasam/status/2128862314304823655
dateAdded: '2026-12-15'
category: vocabulary
title: Words for better UI design
---

Use the terms below when you design or change {the screen or component}. A vague request such as "make it look clean" gives a generic result. These terms name what to change. For each term, decide whether it applies to this task, and use only the terms that apply.

**Layout**

- **Visual hierarchy:** one element is the most important on each screen (one headline, one primary button), and everything else is quieter.
- **Whitespace:** empty space around and between elements is part of the design, not space that is left over. Give sections enough space to separate them.
- **Proximity:** put related items close together and unrelated items farther apart, so that the groups are clear without borders.
- **8-point grid:** each margin, padding and gap is a multiple of 8 (or of 4 for small parts).
- **Optical alignment:** move a shape until it looks centered or aligned, not until the numbers match. For example, a play triangle needs a small move to the right.

**Type and color**

- **Type scale:** a small fixed set of font sizes, each one a fixed ratio larger than the last (for example 1.25). Use 5 or 6 sizes at most.
- **Line length:** 45 to 75 characters for each line of body text.
- **One accent color:** neutral colors for most of the interface, and one accent color only for actions and the current state.
- **Contrast ratio:** body text at least 4.5:1 against its background. Large text and icons at least 3:1 (WCAG AA).
- **Design tokens:** one named set of colors, sizes, radii and shadows that the whole interface uses, in place of values written directly in the code.

**States and feedback**

- **Affordance:** an element looks like what it does. A button looks like you can press it, and a link looks like you can click it.
- **Interaction states:** each interactive element has the states that it needs: default, hover, focus, pressed, disabled, loading and error.
- **Visible focus:** keyboard users can always see which element has focus. Do not remove the outline without a replacement.
- **Touch target:** each control on a touch screen is at least 44 by 44 pixels, even when it looks smaller.
- **Empty state:** what a screen shows before there is data: one sentence that says what goes here, and one action to start.
- **Skeleton screen:** gray shapes in the layout of the real content while it loads, not a spinner on a blank page.
- **Micro-interaction:** one small response to one action, for example a 150 ms ease-out when a button is pressed. Do not animate everything.

**Restraint**

- **Restraint:** remove effects (shadows, gradients, glows, badges) until each effect that stays has a reason. Too many effects is the most common sign of a generated interface.

Output:

1. Before you change the code, list the problems in the current design, each with the term that names it.
2. Make the changes.
3. Check the result in a browser at desktop and phone widths, and list what you checked.
