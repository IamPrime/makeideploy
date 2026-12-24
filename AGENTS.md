<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## makeideploy: notes for agents

"Make I Deploy Today?" answers YES or NO with a funny reason, for the visitor's timezone. Next.js pages router. Product context is in `PRODUCT.md`, the user-facing behaviour in `USER_GUIDE.md`, the API in `README.md`.

### Checks

- `npx jest`, `npx tsc --noEmit`, `npx eslint pages component helpers tests`, `npx prettier --check .`
- `.prettierignore` lists files that tools write (coverage, test reports, `.impeccable/`, `helpers/holidays-data.json`, `CHANGELOG.md`, `next-env.d.ts`). Don't format or hand-edit them.
- Commits follow Conventional Commits: release-please writes `CHANGELOG.md` and bumps the version from them.

### Languages

- The default is Naijá Pidgin (`pcm`); `sw`, `yo`, `ig`, `ha`, `zu` and `am` are also served. English is never served: `locales/en.json` is a reference only.
- Every served locale needs every key. Write the Pidgin first; the others are translated from it.
- Dates the page shows come from the locale's `weekday_*` and `month_*` keys (`dayLabel` in `helpers/time.ts`), not `Intl`. The server's and browser's ICU data differ for some languages, which causes hydration mismatches.
- `README.md` and `USER_GUIDE.md` are written in Pidgin; keep that voice.

### Seasons and days

- `seasonFor` and `stageFor` in `helpers/constants.ts` pick the season (December, New Year's Eve to 7 January, Palm Sunday to Easter Monday, 12–13 February). `STAGE_COLORS` there must match the `--*-bg` variables in `style.css`.
- The season colour shows on NO days only; YES days in a season stay green. 13 February is always NO; 12 February follows the normal rules with birthday reasons.
- `?date=YYYY-MM-DD` (page and API) answers for 12 noon that day.
- Seasonal tab icons and share logos: `node scripts/build-logos.mjs` writes `public/logos/` and `helpers/logos.json`.
- Holiday rules: `node scripts/build-holidays.mjs` writes `helpers/holidays-data.json`.

### Share card (`pages/api/og.tsx`)

The renderer (Satori) has quirks that the code works around; read the comments before changing them:

- The pill and reason use Noto Sans (`TEXT_FACES`), because General Sans spaces capitals unevenly there.
- Text with combining tone marks (Yorùbá) keeps its own case, because capitals would put the accents on the letters.
- A closing emoji is glued to its last word (no-break space plus a zero-width no-break space). An opening emoji gets an en space after it, which its picture would otherwise cover.

### Decisions already made

- The footer stays pinned to the bottom on every screen; don't centre it with the answer.
- Keep the YES/NO pill's size.
- Seasonal decorations pass behind the text; don't add a clear zone around it.
- Nothing loads from third parties on page load (the Ko-fi button image is self-hosted). If what the site sends changes, update `PRIVACY_POLICY.md`.
- Keep the device's own share panel (`navigator.share`). The button blocks repeat clicks while the panel opens.
