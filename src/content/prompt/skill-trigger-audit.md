---
id: zfrnotmxrszcz
dateAdded: '2026-12-05'
category: agent-audit
title: Audit skills for overlap and wrong triggers
---

Audit the skills, slash commands and rule files that are installed for this repository and for my user account. Find the ones that do not start when they must, that start when they must not, or that do no useful work.

1. Inventory. For each item give its name, its path, the description that the agent sees before it loads the body, the size of the body, and the date of the last change.

2. Check each description. An agent selects a skill from its name and its description only. The description must say what the skill does and when to use it, in the words that a user types. Mark a description that is vague, that describes the implementation, or that matches almost any request.

3. Trigger test. For each skill write three requests that must select it, and two similar requests that must not. Then decide which skill each request selects, with only the list of names and descriptions as input.
   - If you can start a new subagent, give it only that list and the requests, and let it select. This is a better test than your own judgment, because you have read the bodies.
   - Record each wrong or uncertain selection, and each pair of skills that compete for the same request.

4. Check each body:
   - Does it refer to a file, command, tool or flag that does not exist now? Verify each one.
   - Does it contradict the root instructions or another skill?
   - Does it tell the agent something that is specific to me or to this project? Or does it only repeat general practice that the agent knows without it?
   - Can a script, a lint rule or a test do the same work with no text?

5. Use. If the session history is available, count how many times each skill ran in the last 30 days. If it is not available, say so and ask me.

Rules:

- Do not edit, merge or delete anything until I approve.
- Give the evidence for each finding: the line, the missing path, or the request that selected the wrong skill.

Output: a table with one row for each skill and these columns: verdict (keep, rewrite the description, merge with another skill, convert to code, delete), evidence, and the new description if you propose one. Then list the pairs that compete, and how to separate them.
