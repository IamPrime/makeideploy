# Make I Deploy Today? — User Guide Wey Be Pidgin Proper 🚀

## Wetin Be Dis Koko? 🚀

**Make I Deploy Today?** na tool wey go yan you whether you suppose deploy code now or make you wait small. E yarn pure Pidgin and e dey give reason based on day, time, and your timezone.

We dey check:

- **Which day be today** (Friday? e no too good 😅)
- **Wetin time be** (Afternoon dey risky pass)
- **Holidays** (Christmas, New Year, all dat)
- **Special dates** (Friday wey be 22nd, na special koko; February 12-13, na my birthday)
- **Your timezone** (Wetin time dey talk for your side?)
- **Your language** (Nigerian Pidgin, Swahili, Yoruba, Igbo, Hausa, Zulu, Amharic)

---

## For People Wey Dey Use Website 🌐

### Quick Start

1. Comot phone or laptop, open [Make I Deploy](https://makeideploy.today)
2. You go see question: **"Make I Deploy Today?"** with the answer for side: **YES** or **NO**
3. Under am, e go show you Pidgin reason wey go make you laugh

### How You Go Use Am

#### **Change Your Language**

For bottom of page you go see **Language** selector. Each language dey show for im own name, so you go find your own sharp sharp:

- **Naijá** — Nigerian Pidgin (default)
- **Kiswahili** — Swahili
- **Yorùbá** — Yoruba
- **Igbo** — Igbo
- **Hausa** — Hausa
- **isiZulu** — Zulu
- **አማርኛ** — Amharic

The whole page go change: question, YES/NO answer, reason and the buttons. Your choice go save for browser, so next time you open the page e go remember. If you never pick, na Naijá e go show, wherever you dey.

> The translations still need review by people wey speak each language well well. If you see something wey no correct, abeg open issue or PR.

#### **Light or Dark**

The page go follow your phone or computer setting (light or dark) by default. If you want change am, tap the word after **How e dey look** for bottom of page. Once you change am, the page go remember your choice.

#### **Change Your Timezone**

The page go answer for your own timezone from the start: e use the timezone wey your connection show (or your browser own), so for Lagos you go see Lagos answer without touching anything. A link wey get `?tz=` always win, so shared link still show the sharer timezone. If the `?tz=` no be real timezone, the page go tell you ("We no sabi …") and show your own time instead.

To check another place, use the dropdown wey say "Time for" for bottom of page:

- Pick from list (e.g. `Africa/Lagos`, `America/New_York`, `Asia/Tokyo`)
- The reason and color go change quick quick
- URL go add `?tz=Your/Timezone` so you fit share am with your people
- Share link make your bros and sistas see wetin their timezone get

#### **Get New Reason**

On computer, press **Space** key or click the "Press Space abi click am" button. On phone, tap the button under the reason. You go get another random reason. E fit show same thing again (na random), so carry go.

#### **Check Another Day**

Add `?date=YYYY-MM-DD` to the link (like `?date=2026-12-25`) to see how that day go look. The line under the reason go say "Na Fri 25 Dec 2026 we dey show", and **Carry me go today** go bring you back. The answer na for 12 noon that day, so the 4PM rule no dey count. If the date no be real date, the page go tell you and show today instead.

#### **Seasons and My Birthday**

December (snow), New Year's Eve to 7 January (stars and confetti), Palm Sunday to Easter Monday (eggs) and 12–13 February (balloons) get their own look. For no days the page take the season colour; yes days stay green. On my birthday (13 February) one **Buy me a coffee** button go show beside "Press Space abi click am", if you wan buy me drink for Ko-fi.

#### **YES or NO**

The answer dey for side of the question, so you no need guess:

- **YES** = You fit deploy, go ahead. The whole page go turn **green**
- **NO** = No be today o. The whole page go turn **red** (wait make you breathe reach ten)

For holiday (Thanksgiving, Christmas, Eid, Independence Day...), the holiday name go show instead of YES or NO, with small **✓** (you fit deploy) or **✕** (no be today) for front, so you no need follow colour alone. Public holiday wey everybody dey house na always **✕** and red. Observance like Valentine's Day no be day off, so e go just show the name, and the line under the reason go talk "Special day, no be holiday".

#### **Share Your Result**

Tap the round share button for bottom-right corner. For phone (and most computers) e go open your share menu so you fit send am to WhatsApp, Slack, X or anywhere. If your browser no get share menu, e go copy the link and show "Link don copy!". If copy no work, e go tell you and give you "Post am for X" to share am there. The link wey you share go carry your language and timezone, and the preview picture (for WhatsApp, X, Slack...) go show exactly wetin you see that moment: your city, YES/NO or the holiday, and your reason. Whoever open the link the same day go see that same reason.

Your share menu fit take a second to open (for Windows na separate app wey dey start). While e dey come, small ring go spin round the button, and the button go stay dim until you finish share or close the menu. Extra tap that time no go do anything.

#### **For Developers**

Tap **+ For developers** for bottom of page to see the GitHub source, the REST and Slack API links, the Chrome and Edge extensions, and my Ko-fi link. The Chrome install guide open for middle of the screen.

#### **Keyboard and Screen Readers**

Every button and dropdown fit work with keyboard (Tab to move, Enter or Space to press), and you go see clear outline for the one wey dey focused. Screen readers go hear the YES/NO answer (even for holiday, before the name) and every new reason. When you tap Share, dem go hear "Share dey open…" while the share menu dey come, and the birthday Ko-fi button get name for your own language. The page get proper main and footer areas, so screen reader fit jump between the answer and the settings.

---

### When E Go Say "Yes"?

E go tell you "Yes, deploy na" if:

- ✔️ Na Monday to Thursday (not Friday o)
- ✔️ No be weekend (Saturday or Sunday for most places; for Saudi Arabia, Egypt and others na Friday–Saturday, for Afghanistan and Iran na Thursday–Friday)
- ✔️ No be Christmas Eve, Christmas, Boxing Day, New Year, Good Friday to Easter Monday, birthday (13 Feb), or public holiday for your timezone country (about 200 countries)
- ✔️ Time no pass 4PM (16:00)
- ✔️ No be 22nd of any month (especially Friday 22nd wey be cursed 🧿)
- ✔️ No be my birthday (February 13th wey be special day)

### When E Go Say "No"?

E go give you "No be today" reason if ANY of these happen:

- Na **Friday** (always Friday get wahala)
- Na **weekend** (Saturday or Sunday, or the local weekend: the page go show am like "Weekend na Fri–Sat")
- Na the **last work day before weekend** where weekend no be Saturday–Sunday (Thursday for Riyadh, Wednesday for Kabul)
- Na **holiday** or holiday eve day
- Time don pass **4PM** (afternoon danger zone dey there)
- Na **Thursday late afternoon** (time run close to Friday)
- Na **22nd day** (especially if Friday 22nd)
- Na **February 13th** (my birthday: always no, whatever day e fall). February 12th, the eve, follow the normal rules, just with birthday reasons

### Example Reasons

**Good reasons** (deploy fit work):

- "I no see why you no go do am"
- "Carry go my guy!"
- "Gbosa! Do am"
- "Ship am! 🚢"

**Bad reasons** (better you wait):

- "Ah ah, today na Friday o"
- "Why you no wait till Monday?"
- "You don run test? I no think so"
- "Bugs dey wait for you"

---

## For Developers 📡

### REST API

You fit use API make you add this tool for your CI/CD, bots or tools wey you dey build.

#### **Base URL**

```url
https://makeideploy.today/api
```

#### **Query Parameters**

| Parameter | Required | Example        | Default |
| --------- | -------- | -------------- | ------- |
| `tz`      | No       | `Africa/Lagos` | `UTC`   |
| `date`    | No       | `2024-11-18`   | Today   |
| `lng`     | No       | `sw`           | `pcm`   |

Supported `lng` values: `pcm`, `sw`, `yo`, `ig`, `ha`, `zu`, `am`

#### **Examples**

**1. Default one (UTC, today)**

```bash
GET https://makeideploy.today/api
```

**2. Use your timezone**

```bash
GET https://makeideploy.today/api?tz=Africa/Lagos
```

**3. Check specific date** (the answer na for 12 noon that day)

```bash
GET https://makeideploy.today/api?date=2024-11-18
```

**4. Specific date plus your timezone**

```bash
GET https://makeideploy.today/api?tz=America/Chicago&date=2024-11-18
```

**5. Specific language**

```bash
GET https://makeideploy.today/api?tz=Africa/Nairobi&lng=sw
```

#### **Response JSON Format**

API go return you JSON wey look like dis:

```json
{
  "timezone": "Africa/Lagos",
  "date": "2024-11-18T00:00:00.000Z",
  "lng": "pcm",
  "tagline": "Make I Deploy Today?",
  "makeideploy": true,
  "color": "#2ecc40",
  "message": "I no see why you no go do am"
}
```

**Field Explanations:**

- `timezone` — Timezone wey you ask for
- `date` — The date/time for ISO format
- `lng` — Language/locale wey dey active
- `tagline` — App tagline for that locale
- `makeideploy` — true mean safe, false mean no
- `color` — Hex color wey match deploy status
- `message` — Random reason wey API pick for that locale

#### **cURL Example**

```bash
# Check if you fit deploy for Friday for America timezone
curl "https://makeideploy.today/api?tz=America/New_York&date=2024-11-22"
```

**Response na:**

```json
{
  "timezone": "America/New_York",
  "date": "2024-11-22T00:00:00.000Z",
  "makeideploy": false,
  "message": "Guy, seriously? Today na Friday 22nd!"
}
```

---

### Slack Integration 🤖

You fit use Slack slash command make your team check before dem dey deploy.

#### **Slack API Endpoint**

```url
https://makeideploy.today/api/slack
```

#### **Query Parameters**

| Parameter | Example        | Wetin He Do           |
| --------- | -------------- | --------------------- |
| `tz`      | `Africa/Lagos` | Timezone for response |
| `lng`     | `yo`           | Language for response |

#### **How to Set Am Up**

1. Go to [api.slack.com/apps](https://api.slack.com/apps) and create a new app from scratch
2. Go to **Slash Commands** and click **Create New Command**
3. Set **Command** to `/deploy` (or any name you want)
4. Set **Request URL** to:
   ```
   https://makeideploy.today/api/slack?lng=pcm
   ```
   Change `pcm` to your preferred language (`sw`, `yo`, `ig`, `ha`, `zu`, `am`)
5. Set **Short Description** to `Should I deploy today?`
6. Save and install app for your workspace

> **Note:** Language (`lng`) is fixed in the Request URL — set it once when you configure the app. Different workspaces or channels can have different language configs.

#### **How to Use Am for Slack**

After setup, type this for Slack with your timezone:

```
/deploy Africa/Lagos
```

Slack go send `Africa/Lagos` to the API as the timezone. E go show everybody in channel:

```
I no see why you no go do am
─────────────────────────────
Make I Deploy Today? | Africa/Lagos
```

If you type wrong timezone, only you go see the error message (ephemeral). If you type nothing, e go use UTC.

---

### Open Graph Image API 🖼️

When you share link for Facebook, Twitter or anywhere, e get preview image. Our OG API dey generate am fresh-fresh.

#### **OG Image Endpoint**

```
https://makeideploy.today/api/og
```

#### **Query Parameters**

| Parameter | Example            | Wetin He Do                                                                                 |
| --------- | ------------------ | ------------------------------------------------------------------------------------------- |
| `tz`      | `Africa/Lagos`     | Show reason for that timezone                                                               |
| `date`    | `2024-11-18`       | Show reason for that date                                                                   |
| `lng`     | `am`               | Show reason in that language                                                                |
| `at`      | `1795701600000`    | The moment to show (milliseconds since 1970, within the last year). The Share button add am |
| `r`       | `reason_holiday_0` | The reason to show, if e fit the answer for that moment. The Share button add am            |

#### **Examples How You Fit Use Am**

**Default preview**

```
https://makeideploy.today/api/og
```

Show current UTC moment: YES/NO (or holiday name) and reason, with the city for top corner.

**Share with your timezone**

```
https://makeideploy.today/api/og?tz=America/Los_Angeles
```

When you share for Twitter, e go show LA timezone reason.

**Check specific date**

```
https://makeideploy.today/api/og?date=2024-12-25
```

Show what Friday 22nd na Christmas dey look like.

**Both timezone and date**

```
https://makeideploy.today/api/og?tz=Asia/Tokyo&date=2024-12-25
```

Show Tokyo timezone on Christmas day.

---

## Advanced Usage 🛠️

### Shell Script: Check Before Deploy

```bash
#!/bin/bash

# First check if safe to deploy for your timezone before you run CI
RESPONSE=$(curl -s "https://makeideploy.today/api?tz=America/New_York")
IS_SAFE=$(echo $RESPONSE | jq -r '.makeideploy')

if [ "$IS_SAFE" = "true" ]; then
  # Ehn, go ahead and deploy
  echo "✅ Safe to deploy! Carry go!"
  npm run deploy
else
  # No be today, show person the reason
  echo "❌ Not recommended today, my guy."
  echo $(echo $RESPONSE | jq -r '.message')
  exit 1
fi
```

### GitHub Actions Workflow

```yaml
name: Deploy Check Before Push

# Run this na pull request time
on: [pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Check if safe to deploy
        run: |
          # Call API to check deployment status
          RESPONSE=$(curl -s "https://makeideploy.today/api?tz=Africa/Lagos")
          IS_SAFE=$(echo $RESPONSE | jq -r '.makeideploy')
          MESSAGE=$(echo $RESPONSE | jq -r '.message')

          # Show the result for your team
          echo "Deploy Check Result"
          echo "==================="
          echo $MESSAGE

          # If no be safe, fail the check
          if [ "$IS_SAFE" = "false" ]; then
            exit 1
          fi
```

### JavaScript/Node.js Code

```javascript
// Function wey go check if you fit deploy
async function shouldDeploy(timezone = 'UTC') {
  // Send request to API
  const response = await fetch(`https://makeideploy.today/api?tz=${timezone}`)
  const data = await response.json()

  // Show the result
  console.log(`Deploy: ${data.makeideploy ? '✅ YES' : '❌ NO'}`)
  console.log(`Reason: ${data.message}`)

  return data.makeideploy
}

// Use this function
shouldDeploy('America/Chicago').then((safe) => {
  if (safe) {
    console.log('Let us ship am! Deploy start now...')
  } else {
    console.log('Better you wait, no force am.')
  }
})
```

### Python Script

```python
import requests

# Function wey go check before deploy
def check_deploy(timezone='UTC'):
    # Call API endpoint
    url = f"https://makeideploy.today/api?tz={timezone}"
    response = requests.get(url)
    data = response.json()

    # Show result
    print(f"Deploy: {'✅ YES' if data['makeideploy'] else '❌ NO'}")
    print(f"Reason: {data['message']}")

    # Return true or false
    return data['makeideploy']

# Call am
if __name__ == "__main__":
    result = check_deploy('Africa/Lagos')
    if not result:
        print("No be now o, wait small...")
```

---

## Timezone Guide 🌍

Timezone format we dey use IANA format (you know, proper way):

### Common Timezones

- **Africa:** `Africa/Lagos`, `Africa/Johannesburg`, `Africa/Cairo`
- **Americas:** `America/New_York`, `America/Chicago`, `America/Los_Angeles`, `America/Toronto`
- **Asia:** `Asia/Tokyo`, `Asia/Singapore`, `Asia/Dubai`, `Asia/Kolkata`
- **Europe:** `Europe/London`, `Europe/Paris`, `Europe/Berlin`
- **Oceania:** `Australia/Sydney`, `Pacific/Auckland`

### Find Your Timezone

Open dropdown for website, you go see all ~400 timezones we support. Or check IANA database for your exact one.

---

## Troubleshooting 🔧

### API Return Error "Invalid timezone"

**Wetin Happen:** You get error message about timezone.

**How to Fix:** Check timezone name well:

- ❌ `EST` (no work for IANA)
- ✅ `America/New_York` (correct one)
- ❌ `Lagos` (incomplete)
- ✅ `Africa/Lagos` (correct one)

Use full `Region/City` format always.

### Reason No Change When You Click

**Wetin Happen:** Same reason show twice after click.

**How to Fix:** Na just probability — sometimes algorithm pick same message twice. Keep clicking or press Space, you go get different one.

### Website Show Green But API Show False

**Wetin Happen:** Website say yes but API say no.

**How to Fix:** Check timezone well. Website no follow API timezone. Verify URL to see wetin timezone na.

### Slack Bot No Respond

**Wetin Happen:** `/deploy` command take long or no show nothing.

**How to Fix:**

- Check Request URL na exactly: `https://makeideploy.today/api/slack`
- Make sure timezone parameter valid IANA (like `Africa/Lagos`)
- Check your Slack workspace fit access API

---

## FAQ 📚

**Q: Na serious work or just joke?**  
A: Ehhh, 50/50. Logic dey real (we check day, time, timezone, holidays) but reasons na laugh. Use am as reminder, no replace test abeg.

**Q: I fit add my own reasons?**
A: Yessir! Go edit the locale JSON file for your language inside `locales/` folder (e.g. `locales/pcm.json` for Pidgin). Fork repo, send PR, we go review am.

**Q: E fit predict if deployment go fail?**  
A: No na. E na entertainment plus friendly advice. Always run tests first, make you no blame make-i-deploy.

**Q: Why Friday 22nd get special treatment?**  
A: Na superstition mixed with jokes ini. Friday 13th folklore met deploy curses, we created Friday 22nd. E no get deep meaning o.

**Q: Fit use this for real production?**  
A: You fit try am, but make it gentle reminder, no make am be law. Use am for CI/CD but person still suppose override am if necessary.

**Q: My timezone no dey list wey I see**  
A: We support ~400 IANA timezones. If yours no dey, pick closest one or report issue on [GitHub](https://github.com/IamPrime/makeideploy/issues).

---

## Contribute & Community 🤝

Find bug? You get better reason? You want add feature?

1. Fork repo: https://github.com/IamPrime/makeideploy
2. Create branch: `git checkout -b my-feature`
3. Add your Pidgin magic (make am fun and person no go struggle understand)
4. Push and open PR
5. Come laugh at code reviews with us 😄

**License:** WTFPL — Do wetin you want with code!

---

## System Architecture (For Developers Wey Dey Code)

### Frontend

- **Framework:** Next.js (React)
- **UI:** Simple design wey fit all screen sizes
- **Timezone Support:** Browser `Intl` API + IANA database

### Backend

- **API:** Next.js API routes (no server needed)
- **OG Images:** Vercel/OG (dynamic image generation)
- **Time Logic:** Custom `Time` class (understand all timezone)
- **Deployed:** Vercel (fast fast)

### Core Files

- `helpers/time.ts` — Time and timezone logic
- `helpers/reasons.ts` — Reason builder wey use locale messages
- `helpers/constants.ts` — Deploy rules (the logic)
- `helpers/locale.ts` — Server-side locale helper (shared by all APIs)
- `locales/*.json` — All messages in each supported language
- `components/widget.tsx` — UI component wey you see

### How Data Flow

```
User Input (pick timezone)
    ↓
Time class (calculate time for that timezone)
    ↓
Decision Rules (check day/time/holidays)
    ↓
Reason Pool (select correct message pool)
    ↓
Random Pick (pick one random message)
    ↓
Display (show on screen + color)
```

---

## Version History

- **v2.0.0** — Pidgin English rewrite with timezone support complete
- **v2.1.0** — Multi-language support: PCM, SW, YO, IG, HA, ZU, AM
- **v2.2.0** — `lng` param added to all APIs (`/api`, `/api/slack`, `/api/og`)
- **v2.2.0** — OG image now supports non-Latin scripts (Yoruba diacritics, Amharic Ethiopic)
- **v2.2.0** — Birthday special reasons added for February 12–13
- **v2.2.0** — API response includes `lng`, `tagline`, `color` fields
- **v2.3.0** — Clear YES/NO answer for every language, and the red "no" page now pass contrast check
- **v2.3.0** — Round share button for corner (phone share menu or copy link)
- **v2.3.0** — Footer cleaned up: settings for one row, developer links under "For developers", languages show for their own name
- **v2.3.0** — Keyboard focus outline, screen reader support, page language follow the selected language
- **v2.4.0** — Whole page turn green for YES, red for NO
- **v2.4.0** — Public holidays for Nigeria, Kenya, Tanzania, South Africa, Ethiopia, US and UK: the holiday name show for the answer, with ✓ or ✕
- **v2.4.0** — Local weekends (Friday–Saturday, Thursday–Friday and others) follow the timezone
- **v2.4.0** — Naijá na always the default language; your pick save as `lng` cookie so the page arrive for your language
- **v2.4.0** — Chrome install guide and timezone picker translated and grouped by region; page get main and footer landmarks
- **v2.4.0** — Puerto Rico, US Virgin Islands, Guam and American Samoa get their own holidays
- **v2.4.0** — Share preview show the sharer moment: city, YES/NO or holiday, and the same reason
- **v2.4.0** — Releases: tags, GitHub releases and [CHANGELOG.md](CHANGELOG.md) from now on
- **v2.3.0** — Theme follow your system setting; bigger buttons and text for phone; "Tap" hint for touch screens
- **v2.3.0** — All six non-Pidgin translations rewritten from the Pidgin source; Amharic now use Ethiopic font
- **v2.3.0** — Dev server no longer fixed to port 3001: `npm run dev` go pick free port

---

## Support & Links

- **Website:** [makeideploy.today](https://makeideploy.today)
- **GitHub Repo:** [github.com/IamPrime/makeideploy](https://github.com/IamPrime/makeideploy)
- **Support:** [ko-fi.com/iamprimus](https://ko-fi.com/iamprimus)
- **Report Issue:** [GitHub Issues](https://github.com/IamPrime/makeideploy/issues)

---

**Enjoy am! Abeg test before you deploy! 🚀**
