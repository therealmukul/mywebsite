---
name: blurb
description: Publish a short "blurb" (a micro-post, like a tweet) to the Blurbs section of the website. Use when the user says "/blurb ...", "blurb this", "post a blurb", "add a blurb", or otherwise asks to publish a small thought to their site. Also use to edit or delete an existing blurb.
---

Blurbs are short markdown files in `src/content/blurbs/`. They show up at `/blurbs`, in the "Recent blurbs" section on the homepage, at their own link `/blurbs/<id>`, and in `/blurbs/rss.xml`. When a commit lands on `main`, `.github/workflows/deploy.yml` builds the site and deploys it to Hostinger, so committing to `main` is publishing.

## 1. Get the text

The blurb is whatever the user wrote after `/blurb`, or the thought they asked you to post. **Publish their words, not yours.** Don't rewrite, expand, or "improve" the text. Fixing an obvious typo is fine, but say that you did. If they ask you to draft or tighten it, show the draft and wait for their OK before publishing.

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

Commit only the blurb file, with a message like `Blurb: <first ~50 chars of the text>`.

Then use the first of these that applies:

1. **You can push to `main`** (e.g. Claude Code on the user's own machine, on `main`): `git pull --rebase origin main`, commit, `git push origin main`. The deploy workflow puts it live in a couple of minutes.
2. **You can't push to `main`** (e.g. a cloud session limited to its own branch): push the commit to your working branch and open a pull request into `main`, titled `Blurb: <excerpt>`. Give the user the PR link. Merging it publishes the blurb.
3. **The user asks to deploy right away from their machine** (or the workflow isn't set up): after committing, `npm run deploy` uploads straight to Hostinger using the local `.env.deploy`.

Don't push to `main` or merge a PR unless the user asked you to publish, and say which route you used.

## 5. Report

Tell the user:
- the text as published, and its tags
- the URL it will live at: `https://www.mukulsurajiwale.com/blurbs/<id>/`
- how it goes live: pushed to `main` (deploying now), a PR link waiting for a merge, or deployed directly

## Editing or deleting

- **Edit:** change the text in the existing file. Keep the filename and `date` so the link stays the same.
- **Delete:** remove the file (or set `draft: true` to hide it). Then publish the same way as above.

To find a blurb, `grep -ril "<words>" src/content/blurbs/`.
