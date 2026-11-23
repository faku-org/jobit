# Working with Claude on this — what the model actually needs

Distilled from Anthropic's own guidance for the current Opus-generation models
(*Prompting Claude Opus 5.5*, *Prompting best practices* → Frontend design,
and *Improving frontend design through Skills*). Every rule below is there
because it changes the output of *this* kind of task.

## Name the patterns to avoid; do not say "avoid generic"

Anthropic is explicit: asked for design work without direction, the model falls
back on a few default styles, and *"a general instruction such as 'avoid a generic
AI look' mostly swaps one default for another. It responds well to instructions
that name specific patterns to avoid."* The banlist in `SKILL.md` is that list,
in the form the guidance asks for: concrete, checkable, no adjectives.

**And it is expected to grow.** The guidance continues: *"Work iteratively: check
which styles the first result used instead, and extend the list if needed."* So
after the first render, look at what the piece defaulted to and add it. A banlist
that has not changed since the first render means the inspecting step did not
happen.

## Prompt at the right altitude

Two failure modes, both named by Anthropic: hardcoding low-altitude detail, and
vague high-altitude guidance that assumes shared context. Here that means:

- **Do not** restate hex values, sizes and easings in the prompt. They live in
  `theme.ts` and the ladder, and repeating them creates two sources of truth.
- **Do not** say "make it beautiful and modern". Say which columns the title
  occupies, which scene carries the aura, and what the piece is about.
- **Do** name the token, not the value: "section rule on the 4th baseline, title
  rung, aura on the match panel".

## Say what done looks like, and when to stop

The strongest single instruction for this work is a finish line with a checkable
condition:

> Done means: `out/promo.mp4` exists, `ffprobe` reports 1920×1080, 30fps, the
> exact duration in the brief; the stills at the declared checkpoints have been
> rendered and looked at; and the palette gate passes.

Long renders and multi-scene builds are exactly the "keeps working, reports
progress" case the guide covers. So:

- Keep the task list in a **file**, not in the scrollback (`PLAN.md` next to the
  composition): scene, status, the frame numbers to check. Read the file to see
  where a long run got to.
- Tell it when to keep going: *"when a step does not need my input, keep going and
  put the status note with the next action; stop only when blocked or before
  anything destructive."*
- Never leave the render host alone with a destructive instruction; keep the
  confirmation step for deletes and force-pushes.

## Effort is a runtime control, not a prompt

Current models think before every reply and decide how much themselves; effort is
the setting that governs it, and its default is not the highest one. So:

- Delete *"think carefully"*, *"think step by step"* and similar lines from
  prompts and saved instructions. In Anthropic's testing, removing such a line
  made replies start sooner with no clear drop in quality.
- To make it think more about a piece, raise effort — in Claude Code, change the
  model/effort setting rather than writing more adjectives into the prompt.
- Do not ask it to reproduce its internal reasoning in the reply. Ask for the
  product of the reasoning instead: *"explain why you chose that grid placement in
  three sentences"*.

## Verification is part of the job, not a courtesy

The model reads rendered frames accurately — charts, diagrams and screenshots
included, including meaning that depends on position (which box an arrow
connects, what changed between two versions). That capability is why the
inspect-the-stills step is mandatory here rather than aspirational: rendering a
frame and looking at it is a cheaper loop than watching a video and guessing.

Two instructions make it honest:

- **Mark what could not be confirmed**, and say where it looked. *"I could not
  verify the last frame's text against the brief because the words are set in the
  logo asset"* is worth more than a confident summary.
- For dense checks, crop and zoom rather than squinting at a whole frame: render
  the still, then re-inspect a region at full resolution.

## The loop, restated for one piece

1. Brief (duration, format, theme, subject, where it is watched).
2. Beat sheet — scenes, durations in frames, focal element each, aura placement.
3. Compose the poster state with `GridGuide` on.
4. Build the assembly backwards from the poster.
5. Render the declared checkpoint stills; look at them; fix.
6. Render the MP4; run the gates; look at the poster still again.
7. Extend the banlist with what step 5 or 6 revealed.
8. Report: what was built, what passed, what could not be confirmed.
