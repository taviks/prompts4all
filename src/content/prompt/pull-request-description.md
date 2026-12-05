---
id: wrczioijrgtbe
dateAdded: '2026-12-05'
category: workflow
title: Write a pull request description
---

Write a pull request description for the change below. A reviewer who has no context must be able to understand what to check in two minutes.

- The diff, or a summary of it: {diff}
- Why I made the change (issue, bug report, goal): {reason}
- How I tested it: {testing}

Format:

- **Title:** a short changelog line of 4 to 9 words that starts with a verb (Add, Fix, Remove, Update, Improve, Migrate, Prevent). For a bug, name the broken thing and its symptom.
- **What changed:** 2 to 5 bullet points about behavior, not a list of files.
- **Why:** the problem that this solves, in one short paragraph. Link the issue if I gave one.
- **How to verify:** the exact steps or commands, and the expected result.
- **Risk:** what could break, who is affected, and how to roll back. Write "Low", with a reason, if that is true.
- **Not included:** related work that is deliberately not in this change.

Rules:

- Use only facts from the diff and from what I told you. If testing information is missing, write "Not tested" and do not guess.
- Describe what the code does now. Do not tell the story of how I got there.
- Use plain words. No praise for the change, and no filler.
