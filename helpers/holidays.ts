// Public holidays: which country a timezone belongs to, and whether today
// is a holiday there. Server only: the rules engine needs moment-timezone
// and lunar maths (for Eid and Mawlid), too heavy to send to browsers. The
// page gets the result as a prop.
//
// Holiday data © date-holidays contributors, CC-BY-SA-4.0
// (https://github.com/commenthol/date-holidays). It holds rules, not dates,
// so any year works; `node scripts/build-holidays.mjs` regenerates it after a
// date-holidays upgrade (the "Holiday data" workflow does that monthly).
import data from './holidays-data.json'
import Time from './time'
import type { Holiday } from './constants'

type DataHoliday = {
  date: string
  name: string
  type: 'public' | 'bank' | 'school' | 'optional' | 'observance'
  substitute?: boolean
}

// Loaded with require: the package's own type declarations don't parse
// (`export default namespace`), and an import would make tsc read them.

const parser = require('date-holidays-parser')
const Holidays = parser.default ?? parser

// Timezone -> country, built with the data (see scripts/build-holidays.mjs):
// each zone's own country from tzdata, with shared clocks (Lagos is also
// Benin's) going to the city's country.
const ZONE_COUNTRY: Record<string, string> = data.zones

export function countryForZone(timezone: string): string | null {
  if (ZONE_COUNTRY[timezone]) return ZONE_COUNTRY[timezone]
  // Old aliases: US/Eastern, US/Pacific, US/Samoa, ...
  if (timezone.startsWith('US/')) return 'US'
  return null
}

const US_SPELLING = ['US', 'PR', 'VI', 'GU', 'AS']

const engines: Record<string, any> = {}
const engine = (country: string) =>
  (engines[country] ??= new Holidays(data, country))

const yearCache: Record<string, DataHoliday[]> = {}

/**
 * Today's holiday in the selected timezone's country, if any. UTC, the
 * generic zones (CET, Etc/GMT+1) and the few countries without data get
 * none: the worldwide days (Christmas Eve to Boxing Day, New Year) are
 * handled by the day rules for everyone.
 *
 * A public or bank holiday is a day off (the answer turns to NO). An
 * observance (Valentine's Day, Halloween, ...) only names the day.
 */
export function holidayFor(time: Time | null, locale: string): Holiday | null {
  if (!time) return null
  const country = countryForZone(time.timezone)
  if (!country) return null

  const today = time.getDate()
  const year = today.getFullYear()
  const ymd = `${year}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`

  // The visitor's language when the country publishes names in it (Kiswahili
  // for Kenya, Amharic for Ethiopia), else the country's own English
  // ("Labor Day" in the US, "Labour Day" elsewhere).
  const hd = engine(country)
  const langs: string[] = hd.getLanguages() || []
  const lang = langs.includes(locale)
    ? locale
    : (langs.find((l) => l === 'en' || l.startsWith('en-')) ?? langs[0])

  const key = `${country}:${year}:${lang}`
  const list = (yearCache[key] ??= hd.getHolidays(year, lang) as DataHoliday[])

  // School holidays don't close offices, so they don't count.
  const todays = list.filter(
    (h) => h.date.startsWith(ymd) && h.type !== 'school'
  )
  if (todays.length === 0) return null

  const isDayOff = (h: DataHoliday) => h.type === 'public' || h.type === 'bank'
  const pick = todays.find(isDayOff) ?? todays[0]
  let name = pick.name.replace(/\s*\(substitute day\)\s*$/i, '')
  // The Virgin Islands and American Samoa only publish plain English names;
  // say Labor Day the American way, as the rest of the US does.
  if (US_SPELLING.includes(country)) name = name.replace(/\bLabour\b/, 'Labor')
  return {
    name,
    dayOff: isDayOff(pick),
    country
  }
}
