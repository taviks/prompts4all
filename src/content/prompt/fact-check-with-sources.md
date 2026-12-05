---
id: dvzebtfxqyldb
dateAdded: '2026-12-05'
category: workflow
title: Fact-check a text with sources
---

Check the factual claims in the text below.

The text: {text}

Steps:

1. Extract each factual claim that can be checked: numbers, dates, names, quotes, statements of cause and effect, and statements about what is the most, the first or the only. Skip opinions and predictions, but list them separately as "not checkable".
2. Check each claim. If you have a search tool, use it, and prefer primary sources: the original study, the official record, the organization's own statement. If you do not have a search tool, say so at the start, and mark each verdict as "from memory, not verified".
3. Give each claim a verdict: Supported, Partly supported, Not supported, or Cannot verify.

Output: a table with the columns Claim (quoted exactly), Verdict, Evidence (one sentence), and Source (title, publisher, date, link).

Rules:

- Never invent a source, a link or a quote. "Cannot verify" is a correct and useful answer.
- A source that only repeats the claim is not evidence. Look for where the claim came from.
- For "Partly supported", say exactly which part is right and which part is wrong, and give the corrected statement.
- Note when a claim was true once and is now out of date.

After the table, list the corrections that matter most, in order of importance.
