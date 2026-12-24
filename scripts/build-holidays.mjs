// Regenerates helpers/holidays-data.json: which country each timezone
// belongs to (from tzdata, via moment-timezone), and the public-holiday
// rules for those countries, cut from the full date-holidays data set. The data holds rules ("fourth Thursday of November",
// "Easter + 1", the lunar calendar for Eid), not dates, so every future year
// works without a refresh. Regenerate only when date-holidays is upgraded
// (a government adds or moves a holiday); the "Holiday data" workflow does
// that monthly:
//
//   node scripts/build-holidays.mjs
//
// Holiday data © date-holidays contributors, CC-BY-SA-4.0
// (https://github.com/commenthol/date-holidays).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const require = createRequire(import.meta.url)
const moment = require('moment-timezone')
// The package doesn't export its data files, so read them from disk.
const read = (...p) =>
  JSON.parse(fs.readFileSync(path.join(root, 'node_modules', ...p), 'utf8'))
const full = read('date-holidays', 'data', 'holidays.json')
const tzdata = read('moment-timezone', 'data', 'packed', 'latest.json')

// Timezones that more than one country uses, and old aliases that point at
// one, each mapped to the country the city is in (null: no single country).
// tzdata files a shared clock under every country that keeps it (Lagos is
// also Angola's and Benin's), so the city decides. A new shared zone is
// reported below; add it here.
const BY_CITY = {
  'Africa/Abidjan': 'CI',
  'Africa/Johannesburg': 'ZA',
  'Africa/Lagos': 'NG',
  'Africa/Maputo': 'MZ',
  'Africa/Nairobi': 'KE',
  'America/Panama': 'PA',
  'America/Phoenix': 'US',
  'America/Puerto_Rico': 'PR',
  'America/Toronto': 'CA',
  'Asia/Bangkok': 'TH',
  'Asia/Dubai': 'AE',
  'Asia/Kuching': 'MY',
  'Asia/Qatar': 'QA',
  'Asia/Riyadh': 'SA',
  'Asia/Singapore': 'SG',
  'Asia/Tokyo': 'JP',
  'Asia/Yangon': 'MM',
  'Europe/Belgrade': 'RS',
  'Europe/Berlin': 'DE',
  'Europe/Brussels': 'BE',
  'Europe/Helsinki': 'FI',
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Prague': 'CZ',
  'Europe/Rome': 'IT',
  'Europe/Zurich': 'CH',
  'Indian/Maldives': 'MV',
  'Pacific/Auckland': 'NZ',
  'Pacific/Guadalcanal': 'SB',
  'Pacific/Pago_Pago': 'AS',
  'Pacific/Port_Moresby': 'PG',
  'Pacific/Guam': 'GU',
  'Pacific/Tarawa': 'KI',
  // Disputed: no country's holidays.
  'Europe/Simferopol': null,
  // Old aliases of a shared zone, named for a city elsewhere.
  'Africa/Asmera': 'ER',
  'Africa/Timbuktu': 'ML',
  'America/Coral_Harbour': 'CA',
  'America/Montreal': 'CA',
  'America/Nipigon': 'CA',
  'America/Thunder_Bay': 'CA',
  'Canada/Eastern': 'CA',
  'America/Virgin': 'VI',
  'Europe/Belfast': 'GB',
  GB: 'GB',
  'GB-Eire': 'GB',
  Iceland: 'IS',
  Japan: 'JP',
  NZ: 'NZ',
  'Pacific/Ponape': 'FM',
  'Pacific/Truk': 'FM',
  'Pacific/Yap': 'FM',
  'Pacific/Samoa': 'AS',
  'US/Samoa': 'AS',
  'US/Arizona': 'US',
  'Antarctica/South_Pole': null,
  'Atlantic/Jan_Mayen': null,
  CET: null,
  MET: null,
  EST: null,
  MST: null,
  // US islands with no calendar of their own keep the federal holidays.
  'Pacific/Saipan': 'US',
  'Pacific/Midway': 'US',
  'Pacific/Johnston': 'US',
  'Pacific/Wake': 'US'
}

// Every zone tzdata lists for each country, and the groups of names that
// are the same clock (an old alias and today's name, in no set order).
const owners = {}
for (const c of moment.tz.countries())
  for (const z of moment.tz.zonesForCountry(c)) (owners[z] ??= []).push(c)
const group = {}
for (const l of tzdata.links) {
  const [a, b] = l.split('|')
  const g = [...new Set([...(group[a] ?? [a]), ...(group[b] ?? [b])])]
  for (const z of g) group[z] = g
}

const countryOf = (zone) => {
  if (zone in BY_CITY) return BY_CITY[zone]
  if (owners[zone]?.length > 1) {
    console.warn(
      `shared zone ${zone} (${owners[zone].join(', ')}): add it to BY_CITY`
    )
    return null
  }
  if (owners[zone]) return owners[zone][0]
  // An alias takes its clock's country, when exactly one country keeps it.
  const kept = new Set((group[zone] ?? []).flatMap((z) => owners[z] ?? []))
  return kept.size === 1 ? [...kept][0] : null
}

// Zone -> country, only for countries with holiday data.
const zones = {}
for (const zone of [
  ...tzdata.zones.map((z) => z.split('|')[0]),
  ...Object.keys(group)
].sort()) {
  const c = countryOf(zone)
  if (c && full.holidays[c]) zones[zone] = c
}
export const COUNTRIES = [...new Set(Object.values(zones))].sort()

const subset = {
  version: full.version,
  license: full.license,
  source: 'https://github.com/commenthol/date-holidays',
  zones,
  holidays: Object.fromEntries(COUNTRIES.map((c) => [c, full.holidays[c]])),
  names: full.names
}

const out = path.join(root, 'helpers', 'holidays-data.json')
fs.writeFileSync(out, JSON.stringify(subset) + '\n')
console.log(
  `wrote ${path.relative(root, out)}: ${COUNTRIES.length} countries, ${Object.keys(zones).length} zones, ${fs.statSync(out).size} bytes`
)
