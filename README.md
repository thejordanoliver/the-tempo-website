# Tempo website

React and TypeScript website for Tempo, hosted on GitHub Pages. The source lives in `src/`; the root HTML files and `web-assets/` are generated output. See [the architecture guide](docs/architecture.md) for file ownership and conventions.

## Development

Use Node.js 22.18 or newer to run the TypeScript scripts and tests.

```sh
npm ci
npm run dev
```

Open the local URL printed by the server (default: `http://127.0.0.1:8766`). Source changes rebuild automatically; refresh the browser to see them.

## Backend

Set `TEMPO_API_URL` in `.env` before running `npm run dev` or `npm run build`:

```sh
TEMPO_API_URL=https://the-tempo-api.onrender.com
```

Both commands load `.env` automatically. An explicit environment variable overrides the file, for example:

```sh
TEMPO_API_URL=https://your-api.example npm run build
```

The API URL is public configuration embedded at build time. Never put secrets in it. `.env` is Git-ignored. A missing or invalid URL fails the build instead of silently selecting a local backend. HTTPS-hosted pages require an HTTPS API; an HTTP backend can be used with a local HTTP preview on the same network.

After changing the API URL, rebuild and publish the generated HTML and `web-assets/`. Editing `.env` alone does not update an already published website. Restart `npm run dev` after environment changes.

## Pages and sessions

React handles the homepage, sign-in, Home, profile, Support, Privacy Policy, games, articles, the league directory, and individual league pages. Navigation uses the browser history API, including Back/Forward. Every known route has a generated HTML entry so direct links and reloads work on GitHub Pages, under either a project path or a custom domain. Old `tempo-website/` links redirect to the canonical routes.

Browse `/leagues/` to search all 32 leagues across nine sports. League detail links use `/league/?league=nba`, with optional `tab`, `date`, `season`, `week`, and `page` parameters preserved by Back/Forward and reload. Scores, news, standings, and sport-specific sections use the existing backend and session request layer; league forums require sign-in.

Session tokens and basic account details use tab-only `sessionStorage` by default. Selecting Remember me on sign-in uses `localStorage` to restore sign-in across browser visits until sign-out or refresh-token expiry. Access tokens refresh when needed. Support and other page navigation preserve sign-in. Signing out clears the saved session immediately. Passwords are never persisted.

Sports data and articles come only from the backend. Article HTML is converted to text and safe links; untrusted HTML is never inserted into the page.

## Home and live scores

Home groups scores into named league sections, with favorite-team leagues and saved leagues first. Home shows at most 10 games per sport across those league sections. Each section has a theme-aware logo, game count and a link to that league’s full schedule on the selected date. Guest Home keeps its league selector.

Home scoreboards, league scores/fights and game details use the backend’s `/sports-live` Socket.IO namespace after the initial HTTP request. Subscriptions follow date, week and game selections, pause while the tab is hidden, and rejoin on return or reconnect. All sports data continues to come from the Tempo backend.

## Explore

`/explore/` brings the app's search and widget board to the website. Search players, teams and fans with category filters, debounced requests and recent sports searches. Results open supported player, team and public fan profiles; unavailable web profiles are labeled instead of linking to a broken route. User results are not persisted in browser storage.

Add, remove, resize and reorder six widget types: Favorite Games, Favorite Teams, My Picks, Standings, College Polls and Create Post. Guest layouts are saved locally. Signed-in layouts read and save the app's schema-v2 account settings, preserve existing widget options, and use revision checks to prevent overwriting another device's layout. Public standings and polls work without signing in; personal widgets and posting require an account. The web board uses readable lists and tables in place of the app's autoplay sliders.

Favorite games receive live backend game snapshots. The post widget opens a text composer for league discussions. No posts are created until the user submits the form.

## Verify and publish

```sh
npm run format
npm run format:check
npm run typecheck
npm test
npm run build
```

The production build runs the TypeScript check before bundling the browser assets.

Commit the source, package lockfile, generated root route HTML and `web-assets/`, then push. GitHub Pages should remain configured to publish `main` → `/(root)`. No separate build service or hosting subscription is needed. Font files and their licenses are self-hosted.

The privacy policy remains a draft; see `PRIVACY-REVIEW.md` before treating it as final. Its content and the existing homepage copy were preserved during the React migration.
