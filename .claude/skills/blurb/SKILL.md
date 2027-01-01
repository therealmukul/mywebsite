---
name: blurb
description: Publish a short "blurb" (a micro-post, like a tweet) to the Blurbs section of the website. Use when the user says "/blurb ...", "blurb this", "post a blurb", "add a blurb", or otherwise asks to publish a small thought to their site. Also use to edit or delete an existing blurb.
---

Blurbs are short markdown files in `src/content/blurbs/`. They show up at `/blurbs`, in the "Recent blurbs" section on the homepage, at their own link `/blurbs/<id>`, and in `/blurbs/rss.xml`. When a commit lands on `main`, `.github/workflows/deploy.yml` builds the site and deploys it to Hostinger, so committing to `main` is publishing.

## 0. Read the voice profile

Before anything else, read the voice profile at `~/.claude/blurb-voice.md`. It's a private file on Mukul's own computer, kept **outside the repo and never committed**. It describes Mukul's sentence structure, tone, word choices, recurring slips, and past decisions about suggestions. Use it in step 1b:
- Always check the **recurring slips** it lists.
- Don't re-suggest anything listed under **Preferences** as declined.
- Make every suggested fix sound like the profile, not like you: keep hedges, contractions, conjunction openers, and favourite words.

**If the file isn't there:**
- **On Mukul's computer:** ask whether to start a new profile there. Don't create one silently.
- **In a cloud session or on another machine:** the profile isn't reachable. Do the grammar check without it, and tell Mukul that the profile wasn't used or updated this time. If Mukul's computer can be attached to the session, offer that instead. Never create, copy, or commit the profile inside the repo.

## 0b. Start from the latest `main`

Follow step 1 of the `update-site` skill (`.claude/skills/update-site/SKILL.md`) so the blurb is built on what's live and doesn't land in an already-merged or unrelated PR.

## 1. Get the text

The blurb is whatever the user wrote after `/blurb`, or the thought they asked you to post. **Publish their words, not yours.** Don't rewrite, expand, or "improve" the text. If they ask you to draft or tighten it, show the draft and wait for their OK before publishing.

## 1b. Grammar check (before writing anything)

Read the text for grammar and spelling before you create the file, commit, or open a PR.

**What to suggest (minor tweaks only):**
- spelling mistakes and truncated words ("characterist" → "characteristic")
- missing apostrophes ("thats" → "that's", "its" → "it's" when it means "it is")
- a clearly missing small word ("better act" → "better to act")
- subject–verb agreement ("urgency and agency is" → "are")
- doubled words, and stray or missing punctuation that changes how a sentence reads
- capitalization and end punctuation: a capital letter at the start and a full stop at the end, even for a one-line blurb (Mukul asked for this on 2026-12-16; they can still decline it per blurb)

**What not to touch:**
- the user's voice and style: casual phrasing, hedges ("I suppose"), sentence length and rhythm, and word choice
- the structure, the order of ideas, or the argument itself; don't cut, merge, or reorder sentences
- anything that is a style preference rather than an error (e.g. "right now", "increasingly becoming"); leave it alone, even if you would write it differently
- links, markdown, `#tags`, names, and technical terms

**How to present it:**
- **If you find nothing:** say "Grammar looks good" and continue to step 2 without waiting.
- **If you find issues:** stop and show:
  1. the text with your tweaks applied
  2. a short numbered list of each change, as `original → suggested`, with a few words of reason if it isn't obvious

  Then ask which to apply: all, some (by number), or none. Wait for the answer. Publish exactly the version the user picks, including the original wording if they say none.

Only suggest at this stage; don't give feedback on the idea unless the user asks for it.

**Optional style note:** after the suggestions (or after "Grammar looks good"), you may add **one** short line labelled *Style note*. It should point out something about how this blurb uses or departs from the voice profile: a strength worth leaning into, or a habit worth noticing. It is never an edit and never applied, and it doesn't hold up publishing. Skip it when there's nothing genuinely useful to say. The goal is to help Mukul develop their own voice, not to steer it toward yours.

Blurbs should be short (a few sentences). If the text is longer than about 600 characters, point out that it might work better as a post under `src/content/blog/`, but publish it as a blurb if they still want that.

Markdown is supported: links, *emphasis*, `code`, and multiple paragraphs.

## 2. Write the file

- **id / filename:** the current time in New York, as `YYYY-MM-DD-HHmm`, e.g. `src/content/blurbs/2026-12-13-0942.md`. Get it with `TZ=America/New_York date +%Y-%m-%d-%H%M`. If that file already exists, add `-2`, `-3`, and so on.
- **date:** the full timestamp with offset, from `TZ=America/New_York date +%Y-%m-%dT%H:%M:%S%:z`.
- **tags:** optional. Only add them if the user gives them, e.g. `/blurb #ml some thought`: take the leading `#tags` out of the text and put them in `tags`.

```md
---
date: 2026-12-13T09:42:00-05:00
tags: [ml]
---
The text of the blurb.
```

Leave out `tags` when there are none. `draft: true` hides a blurb without deleting it.

## 3. Check it builds

If `node_modules/` exists (or installing is quick), run `npm run build`. If the build fails, fix the blurb's frontmatter. Don't publish a broken build. If you can't build at all, at least check that the frontmatter matches the schema in `src/content/config.ts` (`date` required; `tags` is a string array; `draft` is a boolean).

## 4. Publish

Commit only the blurb file (never the voice profile), with a message like `Blurb: <first ~50 chars of the text>`.

Then use the first of these that applies:

1. **You can push to `main`** (e.g. Claude Code on the user's own machine, on `main`): `git pull --rebase origin main`, commit, `git push origin main`. The deploy workflow puts it live in a couple of minutes.
2. **You can't push to `main`** (e.g. a cloud session limited to its own branch): push the commit to your working branch and open a pull request into `main`, titled `Blurb: <excerpt>`. Give the user the PR link. Merging it publishes the blurb.
3. **The user asks to deploy right away from their machine** (or the workflow isn't set up): after committing, `npm run deploy` uploads straight to Hostinger using the local `.env.deploy`.

Don't push to `main` or merge a PR unless the user asked you to publish, and say which route you used.

## 4b. Update the voice profile

Do this once the text is final, including any later decisions Mukul makes about suggestions. The profile is a local file: save it, don't commit it. If it isn't reachable (see step 0), skip this step and say so in the report.

Edit `~/.claude/blurb-voice.md`:
1. **Blurb log:** add one line at the top, with the id, the suggestions made, which were accepted or declined, and anything new you learned.
2. **Preferences:** if Mukul declined a suggestion, or asked for a specific kind of change, record it as a preference so it isn't offered again.
3. **Traits:** add or strengthen observations from this blurb's sentence structure, tone, diction, and themes. Update the evidence level (tentative → emerging → established) as more blurbs back a trait up. If the blurb contradicts a trait, soften or revise it; the latest writing wins.
4. **Recurring slips:** add new mechanical slips, and note repeat occurrences. A slip Mukul keeps on purpose is a preference, not a slip.
5. **Craft notes:** update them only when something has clearly changed, e.g. a habit has faded or a new strength has appeared.

Keep it concise: describe, don't prescribe. Quote short fragments as evidence rather than whole blurbs, and keep the file under ~150 lines by merging similar points. Use Mukul's name or they/them, never other pronouns.

## 5. Report

Tell the user:
- the text as published, and its tags
- the URL it will live at: `https://www.mukulsurajiwale.com/blurbs/<id>/`
- how it goes live: pushed to `main` (deploying now), a PR link waiting for a merge, or deployed directly

## Editing or deleting

- **Edit:** change the text in the existing file. Keep the filename and `date` so the link stays the same.
- **Delete:** remove the file (or set `draft: true` to hide it). Then publish the same way as above.

To find a blurb, `grep -ril "<words>" src/content/blurbs/`.
