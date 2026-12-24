# Privacy Policy

## Overview

Make I Deploy Today? is committed to protecting your privacy. This Privacy Policy explains our data practices for the browser extension (Chrome and Edge), mobile app, and web application at makeideploy.today.

## Data Collection

### What We Collect

Make I Deploy Today? has no accounts and does not ask who you are. To answer you, it uses:

- **Your timezone** (e.g., "Africa/Lagos"), which shows roughly which region you are in. The browser extension sends it automatically: your browser's timezone, until you pick another. How the website gets it is explained below.
- **Your language choice** (e.g., "pcm", "sw").
- **Your IP address**, which our host, Vercel, receives as with any web request.
- **Other API parameters**, such as `date`, only if you send them to the API yourself.

The website, but not the browser extension, also uses [Vercel Analytics](https://vercel.com/docs/analytics/privacy-policy) to count visits. For each visit it records the page address, the site you came from, your approximate location (country, region and city), and your device and browser type. It uses no third-party cookies.

The browser extension does not read or change the web pages you visit.

### What We Do NOT Collect

Make I Deploy Today? does **not** ask for or collect:

- ✓ Personal identification information (name, email, address, etc.)
- ✓ Your browsing history on other sites
- ✓ Precise location, such as GPS
- ✓ Authentication credentials
- ✓ Health or financial information
- ✓ Tracking or advertising cookies
- ✓ Device identifiers

### Stored On Your Device

The website remembers two preferences so they persist between visits:

- `lng` cookie - the language you picked, only once you pick one. It is sent with your page requests so the page arrives in your language, and is used for nothing else. Without it the page is in Nigerian Pidgin.
- `theme` in local storage - light or dark, only once you change it yourself. It never leaves your device.

The browser extension remembers your timezone and language in its own local storage, only once you change them. Each is sent with the extension's requests, as described above.

None of these identifies you or tracks you. You can clear them by clearing your browser's site data, or by removing the extension.

The page answers for your own timezone. Our host, Vercel, tells the page which timezone your connection appears to be in, worked out from your IP address; where it can't, your browser's timezone setting is used. Only the timezone name (such as `Africa/Lagos`) is used, to pick the answer, public holidays and weekend. It is not stored or logged by this site. A `?tz=` in the link always takes precedence.

The **Share** button's link carries the timezone shown, so whoever opens it sees the same place's answer.

The **Ko-fi** link under "For dem developers", and the **Buy me a coffee** button shown on 13 February, are plain links to Ko-fi. The button's picture is served by this site, so your browser contacts Ko-fi only if you click one.

The **Share** button uses your device's own share menu, or copies a link to your clipboard. Nothing about what you share, or where, is sent to us.

## How Your Data Is Used

Your timezone, language and any API parameters are used solely to:

1. Determine the correct timezone for deployment decision logic
2. Return deployment advice in your preferred language
3. Calculate the decision based on the date you specify

**API requests are stateless.** Our code does not store or log the parameters you send. Vercel may keep its own request logs; see [Vercel's privacy policy](https://vercel.com/legal/privacy-policy).

## External Services

### API Calls

The browser extension makes requests to:

- **Endpoint:** `https://makeideploy.today/api`
- **Purpose:** Fetch deployment decision and advice
- **Data Sent:** Timezone and language. The browser extension starts with your browser's timezone until you pick another.

## Data Sharing & Third Parties

We **do not:**

- Sell user data
- Share user data with third parties, other than Vercel, which hosts the site and provides its visit counts
- Use data for advertising or tracking
- Transfer data for credit evaluation or lending purposes
- Use data for any purpose unrelated to providing Make I Deploy Today?'s functionality

## Security

Your data is only transmitted over HTTPS to our secure API endpoint. We recommend:

- Keep your browser updated
- Use the latest Chrome version
- Report security issues to the repository maintainers

## User Rights

You have the right to:

- Not use our service (web application, browser extension, or mobile app)
- Stop using our service at any time
- Know what data is being collected (listed above)
- Request clarification about our data practices

## Open Source

Make I Deploy Today? is open-source under the WTFPL license. You can:

- Review the complete source code
- Verify what data is used
- Contribute improvements
- Fork for personal use

**Repository:** [MakeIDeploy](https://github.com/IamPrime/makeideploy)

## Contact

For privacy-related questions or concerns:

- Open an issue on [GitHub](https://github.com/IamPrime/makeideploy/issues)
- Check the [README](https://github.com/IamPrime/makeideploy)

## Changes to This Policy

We may update this Privacy Policy from time to time. Major changes will be documented in the repository. Your continued use of any Make I Deploy Today? service constitutes acceptance of the updated policy.

## GDPR Compliance

Our code keeps no record of you, so we hold nothing to look up, export or delete. For any request or concern about your data, please contact us via the GitHub repository.

## California Privacy Rights

We do not sell your personal information. For any request, please contact us via the GitHub repository.

---

**Summary:** Make I Deploy Today? is privacy-respecting software. It uses your timezone and language to answer you, and our code does not store them on our servers. Vercel hosts the site, receives your IP address, and measures visits to the website with Vercel Analytics.
