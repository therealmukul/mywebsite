# Pacific ’65

Share `/pacific-65/` directly. The homepage omits the game, and both the landing page and playable build use `noindex` and stay out of the sitemap. Anyone with the link can open it without signing in. The photos and trailer are in `public/pacific-65/media/`. The trailer is loaded on demand. It uses game footage and the local surf, idle and edited V8 recordings. The credit and license links are in the trailer dialog.

## Local preview

With both repositories checked out side by side and dependencies installed in each, run `npm run preview:pacific` in this repository. It checks and builds Astro, runs the game's `build:site`, copies the playable build into `dist/pacific-65/play/`, and serves the combined site on loopback. Set `PACIFIC_65_DIR` if the game lives elsewhere. No FTP credentials are used. For a faster repeat preview of the current build use `npm run preview`.

Astro's ordinary build and dev server cover the homepage and landing page. Use the combined preview to test Play now. Changing either project's source requires rebuilding the preview. Avoid running a website-only build while previewing the game because Astro replaces its local dist directory.

## Release boundaries

Pushing to the website's main branch deploys the portfolio, landing page and trailer to Hostinger. Both mirror passes exclude `pacific-65/play/`, including the delete pass. The game has its own GitHub Actions release and rollback workflow in [pacific-65](https://github.com/therealmukul/pacific-65/actions/workflows/game.yml). Publishing a game release needs no website changes. Keep the shared media and analytics script available to older builds.

## Measurement

The production hostname loads the existing PostHog project. Local previews send no events. Filter by the prefix `pacific65_`. The main path is play_clicked → game_ready → drive_started → quarter_mile → drive_finished. The quarter-mile event measures new travel even on a resumed drive. The author_clicked and portfolio_clicked events measure visits back to the personal site. The trailer, controls, sharing and photo actions have separate events. A share button click does not prove a link was sent.
