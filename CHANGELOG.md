# Changelog

All notable changes to makeideploy.today. From 2.4.0 on, new entries are
written by the release workflow from the commit messages (see
[Releases](README.md#releases)).

## [2.4.1](https://github.com/IamPrime/makeideploy/compare/v2.4.0...v2.4.1) (2026-11-29)


### Docs

* restore the demo video removed by the previous commit ([713766d](https://github.com/IamPrime/makeideploy/commit/713766d891194402d0dbfbb87ee6537c459aec07))
* show the FOSSA badges and fix the README's reference links ([d5c2520](https://github.com/IamPrime/makeideploy/commit/d5c2520048da0a4a063aa0104448549acc23569a))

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
