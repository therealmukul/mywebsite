---
name: update-site
description: Make and publish any specific update to Mukul's website (mukulsurajiwale.com), e.g. change some wording, update a job or role, add a book, press mention, blog post, or photo, tweak the nav or a page's layout or style, or fix a bug. Use when the user says "/update-site ...", "update my site/website", "change X on my site", "add Y to my site", or asks for any edit that should end up live. For blurbs use the `blurb` skill instead; for a zip to upload by hand use `package-for-hostinger`.
---

The site is a static Astro site. Committing to `main` is publishing: `.github/workflows/deploy.yml` builds the site and deploys it to Hostinger over FTPS a couple of minutes after every push to `main`.

## 1. Start from the latest `main`

Before touching anything, make sure you're building on what's live:

- **On Mukul's computer, on `main`:** `git pull --rebase origin main`.
- **In a cloud session limited to its own branch:** check whether that branch has an open PR (`gh api "repos/therealmukul/mywebsite/pulls?state=open"`).
  - **No open PR (the last one was merged):** start fresh with `git fetch origin main && git checkout -B <branch> origin/main`, then force-push with lease when publishing. This is safe because the old branch's commits are already in `main`.
  - **An open PR exists:** ask whether to add this change to it or wait until it's merged. Never mix unrelated changes into a PR without asking.

Run `npm ci` if `node_modules/` is missing.

## 2. Work out exactly what to change

Find the right file using the site map below, then `grep -rn "<words from the page>" src/` to find the exact spot. If the request could mean more than one place or more than one wording (e.g. "update my title" could be the homepage byline, the Etsy role, or both), ask **one** short question before editing.

### Site map

| What | Where |
|---|---|
| Name, email, social links, page titles and meta descriptions, homepage counts | `src/consts.ts` (types in `src/types.ts`) |
| Homepage intro, byline, "I've worked at" logos, "Where I studied", "Say hi" | `src/pages/index.astro` (homepage logos: the `homepageCompanies` list) |
| Header nav | `src/components/Header.astro` |
| Footer (copyright years, theme buttons) | `src/components/Footer.astro` |
| Blog posts | `src/content/blog/<slug>/index.md` (`title`, `description`, `date`, optional `draft: true`; images in `<slug>/images/`) |
| Jobs and roles | `src/content/work/<company>.md` (`company`, `role`, `dateStart` and `dateEnd` as `MM/DD/YYYY`, or `dateEnd: "Current"`, `icon`, `url`); logos in `public/work/` |
| Books | `src/lib/books.ts` (`{ title, author }`, author is the surname) |
| Press / "Featured in" | `src/lib/press.ts` (`publication`, `title`, `href`, `date` as ISO `YYYY-MM-DD`) |
| Photos | the image goes in `src/assets/photos/`; then in `src/lib/photos.ts` add an `import pNN from "@assets/photos/<file>"` and an entry in `rawPhotos` (`{ src: pNN, file: "<file>", caption?, location? }`). Date and camera details come from EXIF automatically. |
| Photos page intro | `src/pages/photos.astro` |
| Blurbs page and feed | `src/pages/blurbs/`, `src/components/BlurbCard.astro`, `src/lib/blurbs.ts` (individual blurbs: use the `blurb` skill) |
| Books page | `src/pages/books.astro` |
| RSS feeds | `src/pages/rss.xml.ts` (blog), `src/pages/blurbs/rss.xml.ts` |
| Global styles, colours, fonts, prose | `src/styles/global.css`, `tailwind.config.mjs` |
| Shared layout, `<head>`, analytics | `src/layouts/`, `src/components/Head.astro`, `src/components/posthog.astro` |
| Static files (PDFs, icons) | `public/` (served from the site root) |
| Site URL, integrations | `astro.config.mjs` |
| Deploy | `.github/workflows/deploy.yml`, `scripts/deploy.sh` |

If something isn't in this table, find it with grep, then add it to the table in this file as part of the change.

## 3. Make the change

- **Make the smallest change that does what was asked.** Match the surrounding code style and the site's existing look. Don't refactor or "tidy" nearby code.
- **Use Mukul's words exactly.** When Mukul supplies wording, use it as given. For new prose they wrote (a bio line, a post, a role description), do the same minor-tweak grammar check as the `blurb` skill's step 1b: suggest fixes as a numbered `original → suggested` list, change nothing else, and wait for their pick. If `~/.claude/blurb-voice.md` exists, use it to keep fixes in their voice. Don't write new prose for them unless asked, and show any drafted prose for approval first.
- **Removing text:** remove only what was named, and check the surrounding punctuation and spacing still read right.
- **Watch out for these:**
  - In markdown, anything in angle brackets like `<insert your favorite LLM>` is treated as HTML and disappears. Write it as `&lt;insert your favorite LLM&gt;`.
  - Collection frontmatter must match `src/content/config.ts`, or the build fails.
  - A new page must also be linked from somewhere (nav, homepage, or another page), or nobody will find it. Ask where if it isn't clear.
  - Refer to Mukul by name or they/them in any text you write.

## 4. Check it

1. `npm run build`. It must report `0 errors`. Fix anything this change broke; don't publish a broken build. (`npm run lint` already fails on `main` because of quote-style errors in the homepage's inline script; only make sure you don't add new lint errors.)
2. **For anything visible beyond a one-word text swap** (layout, styles, new sections, images): run `npx astro preview` and screenshot the affected page with Playwright (scroll first: sections fade in on scroll), then look at the screenshot. Check light and dark themes if colours changed.
3. Review `git diff` and make sure it contains only this change.

## 5. Publish

Commit only the files for this change, with a short message saying what changed (e.g. `Update Etsy role title`, `Add "Shoe Dog" to books`).

Then use the first route that applies:

1. **You can push to `main`** (e.g. on Mukul's computer): push only if Mukul asked to publish. Otherwise show the diff and ask first, because pushing to `main` puts it live straight away.
2. **You can't push to `main`** (e.g. a cloud session): push to the working branch and open a PR into `main` with a clear title and a short body listing each change as before → after. Merging it publishes the change.
3. **Mukul wants it live immediately from their computer, or the workflow is down:** `npm run deploy`.

**Once you've given Mukul a PR link, push nothing more to that PR** unless they ask. Tell them explicitly when a PR is ready to merge. If Mukul asks for more changes after that, check whether the PR was merged (step 1) and use a new PR if it was, so no commit gets left behind.

## 6. Report

Tell Mukul:
- **What changed**, as before → after for text, or a sentence plus a screenshot for visual changes.
- **Which pages are affected,** with live URLs (`https://www.mukulsurajiwale.com/...`).
- **How it goes live:** pushed to `main` (deploying now), a PR link that's ready to merge, or deployed directly.
- Anything related you noticed but didn't change (e.g. the same wording also appears in a meta description). Offer it; don't do it.

## 7. Confirm it's live (when asked, or after pushing to `main` yourself)

- **Deploy run:** `gh api "repos/therealmukul/mywebsite/actions/runs?per_page=3" --jq '.workflow_runs[] | [.status, .conclusion, .head_sha[0:7], .html_url] | @tsv'`. Wait for `completed success`.
- **Then check the page:** `curl -s https://www.mukulsurajiwale.com/<path> | grep -o "<new text>"`.
- If the run failed, read the failing step's log (`gh api repos/therealmukul/mywebsite/actions/runs/<id>/jobs`) and report what broke.
