# Pacific ’65

Share `/pacific-65/` directly. The homepage omits the game, and both the landing page and playable build use `noindex` and stay out of the sitemap. Anyone with the link can open it without signing in. The Bixby Creek Bridge image and social preview image are in `public/pacific-65/media/`.

**Just cruise** uses `/pacific-65/play/?view=cockpit&direction=north` to start in Big Sur at sunset with the Driver camera. 96.5 FM shuffles on each visit and plays by default unless switched off. The game protects any existing checkpoint. Use **Main menu** on the landing page or **Pause → Main menu** in the car to continue a saved drive or choose a different starting point.

## Local preview

With both repositories checked out side by side and dependencies installed in each, run `npm run preview:pacific` in this repository. It checks and builds Astro, runs the game's `build:site`, copies the playable build into `dist/pacific-65/play/`, and serves the combined site on loopback. Set `PACIFIC_65_DIR` if the game lives elsewhere. No FTP credentials are used. For a faster repeat preview of the current build use `npm run preview`.

Astro's ordinary build and dev server cover the homepage and landing page. Use the combined preview to test Just cruise. Changing either project's source requires rebuilding the preview. Avoid running a website-only build while previewing the game because Astro replaces its local dist directory.

## Route illustration

The landing page reads `src/components/pacific/route.json`. To update it when the game route changes, run `node scripts/pacific-route.mjs` with the game checkout alongside this repository or set `PACIFIC_65_DIR`. Commit the updated JSON with the website. Ordinary website builds need no game checkout.

The drawing uses the game’s Highway 1 centerline, rotated so Carmel and Big Sur line up horizontally. The dots use landmark locations from the game planner, including the actual bridge crossings. The northbound map reads left to right. Miles are measured from Big Sur. Elevations are the in-game road heights converted to feet. Route data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Terrain heights are based on USGS 3DEP.

## Release boundaries

Pushing to the website's main branch deploys the portfolio, landing page and media to Hostinger. Both mirror passes exclude `pacific-65/play/`, including the delete pass. The game has its own GitHub Actions release and rollback workflow in [pacific-65](https://github.com/therealmukul/pacific-65/actions/workflows/game.yml). Publishing a game release needs no website changes. Keep the shared media and analytics script available to older builds.

## Measurement

The production hostname loads the existing PostHog project. Local previews send no events. Filter by the prefix `pacific65_`. The main path is play_clicked → game_ready → drive_started → quarter_mile → drive_finished. The quarter-mile event measures new travel even on a resumed drive. The author_clicked and portfolio_clicked events measure visits back to the personal site. Opening the route, reading the story, controls, sharing and in-game photo actions have separate events. A share button click does not prove a link was sent.
