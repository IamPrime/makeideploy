# Privacy Policy

## Overview

Make I Deploy Today? is committed to protecting your privacy. This Privacy Policy explains our data practices for the Chrome extension, mobile app, and web application at makeideploy.today.

## Data Collection

### What We Collect

**Make I Deploy Today? collects NO personal user data.**

Both the Chrome extension and web application only make requests to our public API endpoint (`https://makeideploy.today/api`) with the following optional parameters:

- `tz` - Timezone string (e.g., "Africa/Lagos")
- `lng` - Language preference (e.g., "pcm", "sw")
- `date` - Date string in YYYY-MM-DD format (optional)

### What We Do NOT Collect

Make I Deploy Today? does **not** collect, store, or transmit:
- ✓ Personal identification information (name, email, address, etc.)
- ✓ Browsing history
- ✓ Location data
- ✓ Authentication credentials
- ✓ Health or financial information
- ✓ Tracking or advertising cookies
- ✓ Device identifiers

### Stored On Your Device

The website remembers two preferences so they persist between visits:
- `lng` cookie - the language you picked, only once you pick one. It is sent with your page requests so the page arrives in your language, and is used for nothing else. Without it the page is in Nigerian Pidgin.
- `theme` in local storage - light or dark, only once you change it yourself. It never leaves your device.

Neither identifies you or tracks you. You can clear them by clearing your browser's site data.

The page answers for your own timezone. Our host, Vercel, tells the page which timezone your connection appears to be in, worked out from your IP address; where it can't, your browser's timezone setting is used. Only the timezone name (such as `Africa/Lagos`) is used, to pick the answer, public holidays and weekend. It is not stored or logged by this site. A `?tz=` in the link always takes precedence.

The **Share** button's link carries the timezone shown, so whoever opens it sees the same place's answer.

The **Share** button uses your device's own share menu, or copies a link to your clipboard. Nothing about what you share, or where, is sent to us.

## How Your Data Is Used

The parameters you send to the API are used solely to:
1. Determine the correct timezone for deployment decision logic
2. Return deployment advice in your preferred language
3. Calculate the decision based on the date you specify

**API requests are stateless.** We do not store, log, or retain the parameters you send.

## External Services

### API Calls

Both the Chrome extension and web application make requests to:
- **Endpoint:** `https://makeideploy.today/api`
- **Purpose:** Fetch deployment decision and advice
- **Data Sent:** Only the parameters you explicitly enter (timezone, language)

## Data Sharing & Third Parties

We **do not:**
- Sell user data
- Share user data with third parties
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
- Not use our service (web application, Chrome extension, or mobile app)
- Stop using our service at any time
- Know what data is being collected (answer: none for personal info)
- Request clarification about our data practices

## Open Source

Make I Deploy Today? is open-source under the WTFPL license. You can:
- Review the complete source code
- Verify we don't collect personal data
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

Since Make I Deploy Today? collects **no personal data**, GDPR data subject rights (access, deletion, portability) do not apply. If you have concerns, please contact us via the GitHub repository.

## California Privacy Rights

Make I Deploy Today? does not collect personal information as defined by CCPA, so its requirements do not apply.

---

**Summary:** Make I Deploy Today? is privacy-respecting software. We collect zero personal data. The only information sent to our servers are the optional timezone and language preferences you explicitly choose to submit.
