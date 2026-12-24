# Changelog

All notable changes to makeideploy.today. From 2.4.0 on, new entries are
written by the release workflow from the commit messages (see
[Releases](README.md#releases)).

## [2.6.0](https://github.com/IamPrime/makeideploy/compare/v2.5.2...v2.6.0) (2026-12-24)


### Features

* seasonal looks, day previews and Prime's birthday ([266debc](https://github.com/IamPrime/makeideploy/commit/266debc05a8b3e95aa97454121769a8c1f4ac9e3))

## [2.5.2](https://github.com/IamPrime/makeideploy/compare/v2.5.1...v2.5.2) (2026-12-04)


### Fixes

* **extension:** start the background script and drop an unused permission ([2030cb9](https://github.com/IamPrime/makeideploy/commit/2030cb9300dc86dc8eb17fa817b4614ac6d3f563))

## [2.5.1](https://github.com/IamPrime/makeideploy/compare/v2.5.0...v2.5.1) (2026-12-02)


### Fixes

* change the city, verdict and reason together when the timezone changes ([f05f3fc](https://github.com/IamPrime/makeideploy/commit/f05f3fc7a18c1c4002de3e5548ef86599387e789))

## [2.5.0](https://github.com/IamPrime/makeideploy/compare/v2.4.0...v2.5.0) (2026-11-29)


### Features

* answer for the visitor's own timezone, in better Pidgin, on every screen ([5bbaf74](https://github.com/IamPrime/makeideploy/commit/5bbaf74f3d453f327c92ed79508581b61329d83a))
* **extension:** your own timezone, the site's verdict and proper Pidgin ([8b5a912](https://github.com/IamPrime/makeideploy/commit/8b5a9124f3163ebaff75ca6d955b324771c74a09))

## [2.4.0](https://github.com/IamPrime/makeideploy/releases/tag/v2.4.0) (2026-11-28)

### Features

- The whole page takes the answer: green for YES, red for NO, with deeper night colours in dark mode.
- Public holidays for Nigeria, Kenya, Tanzania, South Africa, Ethiopia, the US and the UK, plus Puerto Rico, the US Virgin Islands, Guam and American Samoa. A day off is a NO; the pill shows the holiday's name with a ✓ or ✕.
- Local weekends: Friday–Saturday, Thursday–Friday, Friday-only, Saturday-only and Friday + Sunday countries follow their own weekend and last work day.
- The share preview shows what the sharer saw: their timezone, language, answer (or holiday) and reason at the moment they pressed Share.
- Naijá is always the default language; a language picked from the menu is remembered in an `lng` cookie and the server renders the page in it.
- Chrome install dialog translated; timezone picker grouped by region with UTC first.
- `/api` returns a `holiday` field; `/api` and `/api/slack` follow holidays and local weekends.

### Security

- Dependencies updated: Next.js 16.4 and React 19, Jest 30, and patched `glob`/`minimatch` (pinned through `overrides`). `npm audit` reports no known vulnerabilities.
- Removed unused packages (`date-fns`, `@vercel/og`); the formatter (`prettier-eslint-cli`) moved to dev dependencies.

### Fixes

- Accessibility: the answer never rests on colour alone, page landmarks, clearer theme button, no broken words at large text sizes.
- Yoruba tone marks render correctly in the share image.

## 2.3.0

- Clear YES/NO answer in every language; the red "no" page passes contrast checks.
- Round share button (phone share menu or copy link).
- Footer settings on one row, developer links under "For developers", languages shown in their own names.
- Keyboard focus outline, screen reader support, page language follows the selected language.

## 2.2.0

- `lng` parameter on all APIs (`/api`, `/api/slack`, `/api/og`).
- Share image supports Yoruba diacritics and Amharic.
- Birthday reasons for February 12–13.
- API response includes `lng`, `tagline` and `color`.

## 2.1.0

- Multi-language support: Naijá, Kiswahili, Yorùbá, Igbo, Hausa, isiZulu, Amharic.

## 2.0.0

- Pidgin English rewrite with timezone support.
