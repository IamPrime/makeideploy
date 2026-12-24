# [makeideploy.today]

[![FOSSA licence check][fossa-license-badge]][fossa-url] [![FOSSA security check][fossa-security-badge]][fossa-url]

## Wetin Dis Repo Be About 🚀

Dis na Pidgin English version of "shouldideploy" repo. We dey try make developers, designers, and tech people laugh small before dem deploy code.

### See Am For Yourself 👀

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/makeideploy-desktop.png" alt="makeideploy.today on desktop: the page is green and 'Make I Deploy Today?' is answered YES, with the reason 'DO AM WELL WELL' for Lagos"></td>
    <td width="32%" rowspan="2"><img src="docs/screenshots/makeideploy-mobile.png" alt="makeideploy.today on a phone in dark mode: a deep green YES day, 'NO FEAR!', with the round share button in the corner"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/makeideploy-no.png" alt="A public holiday: New York on Thanksgiving, the page is red and the answer reads ✕ THANKSGIVING DAY, 'HOLIDAY MODE: ON. DEPLOY: OFF'"></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/makeideploy-language.png" alt="The site in Yoruba: 'Ṣé Kí N Gbé E Jáde Lónìí?' answered BẸ́Ẹ̀NI, 'JẸ́ KÁ ṢE É!'"></td>
  </tr>
</table>

E go answer you straight, YES or NO, then give you reason wey go make you laugh. YES turn the whole page green, NO turn am red. For public holiday (Thanksgiving, Eid, Independence Day...) the holiday name go show instead, and the weekend follow your timezone country. Light or dark (e go follow your phone setting), phone or laptop, and e dey speak seven languages: Pidgin, Swahili, Yoruba, Igbo, Hausa, Zulu and Amharic. Press the round button for corner to share your answer with your people. 🎬 [Watch the short demo](docs/screenshots/makeideploy-demo.mp4), or go try am live for [makeideploy.today].

### How We Dey Roll 💻

- We dey speak pure pidgin
- We dey welcome contributions wey dey speak pidgin
- No serious grammar, just vibes and code 😎

### You Fit Contribute? 🤝

- Fork the repo
- Add your pidgin magic
- Make pull request
- Make everybody laugh small 😂

### Rules Wey Simple

- Write code wey work
- Use pidgin wey everybody go understand
- No form grammar, just flow

**Abeg, come join us make we laugh and code!** 🇳🇬🖥️

## Getting started

- Run dis tin:
  - `npm i` — make dependencies enter.
  - `npm run dev` start dev server. E go use port 3000, and if another app don hold am, Next go find the next free port (look the terminal for the URL). You fit choose your own: `PORT=4000 npm run dev` (PowerShell: `$env:PORT=4000; npm run dev`).
  - `now dev` if you want use local serveless function (you go need "now")

  ## Vercel Analytics (Next.js) — Quick setup

  To start counting visitors and page views with Vercel Analytics:

  1. Install the package:

  ```bash
  npm i @vercel/analytics
  ```

  2. Add the Analytics component to your app layout (we added it to `pages/_app.tsx`):

  ```ts
  import { Analytics } from '@vercel/analytics/next'

  function App({ Component, pageProps }) {
    return (
      <>
        <Component {...pageProps} />
        <Analytics />
      </>
    )
  }
  ```

  3. Deploy to Vercel and visit your site. Data should appear in the Vercel Analytics dashboard within ~30 seconds.

  Notes:
  - If you don't see data, check content blockers and navigate between pages to trigger pageviews.
  - Vercel Analytics is designed for quick dashboards and insights — it does not provide raw event exports from the Vercel dashboard.

  ## Retrieving or exporting analytics data

  There is no official public API or raw-event export for Vercel Analytics that you can query outside the Vercel app. If you need exportable, event-level data for a case study, use one of these options instead:

  - **GA4 + BigQuery** — let GA4 collect events and enable BigQuery export for raw events and SQL analysis.
  - **PostHog** (self-hosted or cloud) — event-level tracking with CSV/SQL export and product analytics features.
  - **Plausible** — privacy-friendly with CSV exports for simple reports.
  - **Custom collector** — add a small tracking script that sends events to your own serverless API (Supabase/Postgres/BigQuery). This gives you full control and immediate CSV/SQL export.

  If you want, I can add a minimal serverless `/api/track` handler and a small client script to persist `clientId` and events for export-ready data.

## 🧩 Chrome Extension

Na quick way to check if you suppose deploy without opening browser website.

### Setup for Development

```bash
npm run generate:icons  # Create extension icons
```

Then:

1. Go to `chrome://extensions/`
2. Enable Developer mode (toggle top right)
3. Click "Load unpacked"
4. Select the `extension` folder
5. Done! Icon go appear for you

### Package for Chrome Web Store

```bash
npm run build:extension  # Create ZIP file for submission
```

See full documentation: [extension/README.md](extension/README.md) and [extension/QUICKSTART.md](extension/QUICKSTART.md)

## Add your reasons

Reasons dey inside the locale JSON files for `locales/` folder (e.g. `locales/pcm.json`, `locales/sw.json`). Edit the file wey match your language.

## API endpoint

We get API wey you fit use for your CI or just for fun at [api-endpoint].

You fit add some optional parameters wey go customize API response:

- `tz`: Timezone wey you want use. Put correct timezone string, like `Africa/Lagos` or `America/Chicago`. If you no put am, the API use the timezone wey your IP show (same as the site), and `UTC` if e no fit tell. If `tz` no be real timezone, you go get error 400.

- `r`: The key of one reason (the `reason` wey the API return, or the `r` for Share link). If e fit today rule, you go get that same reason back; otherwise na random one.

- `date`: Date wey you want check. Default na today. Put correct date string for this format `YYYY-MM-DD`, like `2024-11-18`. The answer na for 12 noon that day (so the 4PM rule no count); the site `?date=` preview do the same.

- `lng`: Language/locale wey you want. Supported values: `pcm`, `sw`, `yo`, `ig`, `ha`, `zu`, `am`. Default na `pcm`.

### Examples

Get the default API response using the current date and time in your own timezone (from your IP; `UTC` if e no fit tell):

```url
https://makeideploy.today/api
```

Get the API response for a specific timezone (e.g., Africa/Lagos):

```url
https://makeideploy.today/api?tz=Africa/Lagos
```

Get the API response for a specific date (e.g., 2024-11-18) in the UTC timezone:

```url
https://makeideploy.today/api?tz=UTC&date=2024-11-18
```

Get the API response for a specific date (e.g., 2024-11-18) in a specific timezone (e.g., America/Chicago):

```url
https://makeideploy.today/api?tz=America/Chicago&date=2024-11-18
```

Get the API response in Swahili:

```url
https://makeideploy.today/api?tz=Africa/Nairobi&lng=sw
```

Check one public holiday (Kenya's Jamhuri Day, named in Swahili):

```url
https://makeideploy.today/api?tz=Africa/Nairobi&date=2026-12-12&lng=sw
```

### Holidays

The site and API dey check the public holidays of the country wey your timezone belong to, for about 200 countries (Thanksgiving, Bastille Day, Eid, Independence Day and the rest; Puerto Rico, the US Virgin Islands, Guam and American Samoa get their own). Timezone wey many countries share, like `Africa/Lagos`, na for the city own country (Nigeria). If na day off, the answer na **no** and the page turn red, with the holiday name instead of YES/NO and a small ✕ (or ✓ for yes) so the answer no depend on colour alone. Observances like Valentine's Day just show their name. `UTC`, generic zones like `CET`, and the few countries wey no get data only get the worldwide days (Christmas Eve, Christmas, Boxing Day, New Year's Eve and New Year, and Good Friday to Easter Monday), and the pill name those ones too, for your language.

Some seasons get their own look, for every timezone: 1–30 December (Santa for no, the Cheetah Web Services cheetah for yes, with snow), New Year's Eve (all of 31 December) to 7 January (stars and confetti), Palm Sunday to Easter Monday (bunny and chick), and 12–13 February (cake and balloon). The gold pill, the tab icon, the share picture and the Slack icon all follow, and so does the page colour on no days (yes days stay green). On 13 February a Ko-fi **Buy me a coffee** button show beside the Space hint, for the page only (no for the share picture, API or Slack); the footer get a plain Ko-fi link every day. Regenerate the logos with `node scripts/build-logos.mjs`.

Holiday names come for the country own language when e dey (Swahili for Kenya, Amharic for Ethiopia); otherwise na the official English name.

**Upkeep:** `helpers/holidays-data.json` hold the holiday _rules_ ("fourth Thursday of November", "Easter Monday", the lunar calendar for Eid), no be dates, so every new year work by itself. E only need update when government add, move or rename holiday: the **holiday data** workflow check [date-holidays](https://github.com/commenthol/date-holidays) every month and open pull request if anything change. Moon-sighting holidays (Eid, Mawlid) dey calculated, so the official date fit differ by one day from wetin government announce.

### Weekends

No be everywhere weekend na Saturday and Sunday. For countries wey rest Friday–Saturday (Saudi Arabia, Egypt, Israel, Bangladesh, Algeria and others), Thursday–Friday (Afghanistan, Iran), only Friday (Djibouti), only Saturday (Nepal) or Friday and Sunday (Brunei), the answer follow the local weekend: Sunday fit be work day, and the "no deploy before weekend" day move to the last work day (Thursday for Riyadh). The page show the local weekend under the answer, like `Weekend na Fri–Sat`. The list dey for `helpers/weekends.ts`.

### Share image

`/api/og` draw the link preview (1200×630). E take `tz`, `lng` and `date` like the API, plus two wey the Share button add: `at` (the moment you press Share, milliseconds since 1970) and `r` (the reason wey you see). So the preview show exactly wetin you see: your timezone, language, YES/NO or holiday, and your reason. Whoever open the link still see the live answer.

```text
https://makeideploy.today/api/og?tz=America/New_York&lng=pcm&at=1795701600000&r=reason_holiday_0
```

## API Response

The API go give you JSON object wey get these keys:

- `timezone`: Timezone wey the answer follow.
- `timezoneSource`: Where the timezone come from: `query` (your `tz`), `ip` (your IP) or `default` (`UTC`).
- `date`: Date wey you provide for ISO format (YYYY-MM-DDTHH:mm:ss.sssZ).
- `lng`: Language/locale wey dey active.
- `tagline`: App tagline for that locale.
- `makeideploy`: Boolean value wey go show if you suppose deploy today.
- `verdict`: The answer as word for that language (`Yes`/`No`, `Ndiyo`/`Hapana`, ...).
- `holiday`: Today holiday for the timezone country, as `{ "name", "dayOff", "country" }`, or `null`. `dayOff: true` means public holiday (so `makeideploy` na `false`).
- `color`: Hex color wey match current deploy status.
- `message`: String/Message wey explain why you go or no go deploy.
- `reason`: The key of that message. Send am back as `r` to get the same one.

Example response:

```json
{
  "timezone": "Africa/Lagos",
  "timezoneSource": "query",
  "date": "2026-11-28T00:00:00.000Z",
  "lng": "pcm",
  "tagline": "Make I Deploy Today?",
  "makeideploy": false,
  "verdict": "No",
  "holiday": null,
  "color": "#b4221b",
  "message": "How about Monday?",
  "reason": "reason_weekend_1"
}
```

### Slack

`/api/slack` answer Slack slash command. Put the timezone after the command (`/makeideploy Africa/Lagos`), or `?tz=` for the URL; Slack dey call from their own servers, so e no fit guess your timezone and the default na `UTC`. If the timezone no correct, only you go see the answer, for `UTC`, with note wey talk say e no know that timezone.

## Credits

Favicon created by **emilegraphics** from the NOUN Project at [favicon-credit]

Season logos use [Twemoji](https://github.com/jdecked/twemoji) art © Twitter, Inc and other contributors, licensed [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). December yes logo na the Cheetah Web Services cheetah.

Public holiday data from [date-holidays](https://github.com/commenthol/date-holidays) © its contributors, licensed [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/). The countries wey get timezone, plus which country each timezone belong to, dey for `helpers/holidays-data.json`; regenerate am with `node scripts/build-holidays.mjs`.

## Releases

Versions follow [semver](https://semver.org) and come from the commit messages ([Conventional Commits](https://www.conventionalcommits.org)): `feat:` na new minor version, `fix:` na patch, `feat!:` or `BREAKING CHANGE` na major. `docs:` and `chore:` no trigger release.

Every push to `master` update one **release pull request** (from [release-please](https://github.com/googleapis/release-please)) wey bump `package.json` and write [CHANGELOG.md](CHANGELOG.md). Merge am when you ready to ship: e go tag the commit (`v2.5.0`, ...) and publish a [GitHub release](https://github.com/IamPrime/makeideploy/releases) with the Chrome extension zip attached.

## 🔐 Privacy Policy

We respect your privacy. **There are no accounts, and our code stores no data about you on our servers.**

See our complete [PRIVACY_POLICY.md](PRIVACY_POLICY.md) for details on:

- What data is used and why
- How API calls work
- Your data rights and our security practices

## License

Abeg check am for [license-link] || WTFPL - You fit do anytin wey you want with dis code!

[makeideploy.today]: https://makeideploy.today
[fossa-security-badge]: https://app.fossa.com/api/projects/git%2Bgithub.com%2FIamPrime%2Fmakeideploy.svg?type=shield&issueType=security
[fossa-url]: https://app.fossa.com/projects/git%2Bgithub.com%2FIamPrime%2Fmakeideploy
[fossa-license-badge]: https://app.fossa.com/api/projects/git%2Bgithub.com%2FIamPrime%2Fmakeideploy.svg?type=shield&issueType=license
[reasons.ts]: https://github.com/IamPrime/makeideploy/blob/master/helpers/reasons.ts
[api-endpoint]: https://makeideploy.today/api
[favicon-credit]: https://thenounproject.com/search/?q=dot&i=1359410
[license-link]: https://github.com/IamPrime/makeideploy/blob/master/LICENSE

<!-- End of README.md -->
