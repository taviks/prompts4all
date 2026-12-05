---
id: tivkqqqtmgexd
dateAdded: '2026-12-05'
category: agent-audit
title: Test whether a skill changes the result
---

Test whether this skill or instruction file makes the work of the agent better: {path of the skill or file}

A skill that makes no measurable difference only uses context. Do not judge the skill from its text. Measure it.

1. Say what the skill claims to improve, as something that can get a score.

2. Select 3 to 5 real tasks from this repository of the type that the skill is for. A recent merged change is a good source: start at its parent commit, and use the description of the change as the task. Add one task of a different type, to see if the skill does harm there.

3. Before you run anything, write down how you will score and decide:
   - the automated checks (the tests pass, the build passes, a probe that you write);
   - a rubric with points for what a reviewer can see in the diff;
   - the decision rule, for example "keep the skill only if its median score is higher by 1 point or more".

4. Run each task in two conditions that are different only in the skill: with it, and without it. Use a new session with no history for each run, in a clean checkout (a new worktree for each run). Run each condition 3 times. One run proves nothing.

5. Confirm the conditions. In each run with the skill, find in the transcript that the skill was loaded and used. In each run without it, confirm that it was not available. A run that fails this check does not count.

6. Score blind. Remove from the results everything that shows the condition: branch names, notes, and each mention of the skill. Let a different session score the diffs with the rubric, with a different model if possible. Run the automated checks yourself.

7. Apply the decision rule. Do not change the rule after you see the scores.

Rules:

- If you cannot start separate sessions, stop. Give me the exact commands to run the conditions myself. Do not simulate the runs in this session.
- Report the cost of each condition (time and tokens) with its scores.
- Do not edit the skill during the test.

Output: a table with one row for each task and condition: the score of each run, the median, the checks that passed, the time, the tokens. Then the verdict from the decision rule: keep, change (say which parts the transcripts show were not used), or delete. Then say what limits this test: the number of tasks, the number of runs, and the quality of the rubric.
