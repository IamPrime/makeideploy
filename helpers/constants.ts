import Time from './time'
import { buildReasons, DayRule } from './reasons'
import { isDefaultWeekend, lastWorkdayOf } from './weekends'
import pcmMessages from '../locales/pcm.json'
// Built by scripts/build-logos.mjs: stage -> hashed logo path.
import logos from './logos.json'

const pcmReasons = buildReasons(
  (key) => (pcmMessages as Record<string, string>)[key] || key
)

type RequestLike = {
  headers: Record<string, string | string[] | undefined>
}

const firstHeader = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.split(',')[0].trim()

/**
 * Absolute origin for links that leave the page (OG images, Slack icons).
 * No port is hard-coded: an explicit NEXT_PUBLIC_SITE_URL wins, then the
 * address the request actually arrived on (so a dev server on any port,
 * a preview deploy or the custom domain all get their own origin), then
 * Vercel's deployment URL, then localhost on PORT or Next's default 3000.
 */
export function getBaseUrl(req?: RequestLike) {
  if (typeof window !== 'undefined') return window.location.origin
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  const host =
    firstHeader(req?.headers['x-forwarded-host']) ||
    firstHeader(req?.headers.host)
  if (host) {
    const proto =
      firstHeader(req?.headers['x-forwarded-proto']) ||
      (host.startsWith('localhost') || host.startsWith('127.')
        ? 'http'
        : 'https')
    return `${proto}://${host}`
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return `http://localhost:${process.env.PORT ?? 3000}`
}

// Today's regional holiday for the selected timezone (see helpers/holidays,
// server side). Kept here so the page can use the type without the engine.
export type Holiday = {
  name: string
  // Public or bank holiday: offices close, so the answer is NO.
  dayOff: boolean
  country: string
}

export const makeIDeploy = function (
  time: Time | null,
  date?: Date,
  holiday?: Holiday | null
) {
  if (!time) {
    return false
  }

  if (holiday?.dayOff) {
    return false
  }

  const currentDate = time.getDate()

  if (date && currentDate.toDateString() !== date.toDateString()) {
    return false
  }

  return (
    // The last work day before the weekend: Friday in most places.
    !time.naLastWorkday() &&
    !time.naWeekend() &&
    !time.naHolidays() &&
    // The birthday itself (13 Feb) is a day off; its eve isn't.
    !time.naBirthday() &&
    !time.naAfternoon()
  )
}

// The page's stage colours, shared with style.css, the browser theme-color,
// the share image and the API. White text measures 6.49:1 on the green and
// 6.59:1 on the red; the dark-theme stages are deeper so the page dims at
// night without losing the answer.
// The seasons dress the stage: each has its own no colour, and all share
// one yes green (deeper than the everyday one, for the gold pill), so green
// still means go (white text >= 7:1, the gold pill's lettering >= 5:1; see
// style.css). Each has its own logo (see makeIDeployFavIcon).
const SEASON_YES = { light: '#0d5a34', dark: '#0b3f25' } as const

export const STAGE_COLORS = {
  yes: { light: '#146c3a', dark: '#0e4429' },
  no: { light: '#b4221b', dark: '#7a1712' },
  'christmas-no': { light: '#8f1d2c', dark: '#5a0f19' }, // cranberry
  'christmas-yes': SEASON_YES,
  'newyear-no': { light: '#141e3c', dark: '#0a1126' }, // midnight navy
  'newyear-yes': SEASON_YES,
  'easter-no': { light: '#5b2a86', dark: '#3b1a58' }, // lilac
  'easter-yes': SEASON_YES,
  'birthday-no': { light: '#8c1a8a', dark: '#5c1159' }, // magenta
  'birthday-yes': SEASON_YES
} as const

export type Stage = keyof typeof STAGE_COLORS
export type Season = 'christmas' | 'newyear' | 'easter' | 'birthday'

// The seasons' stamp: a gold pill lettered in the stage colour.
export const FESTIVE_GOLD = '#f4c95d'

/**
 * The season this day belongs to, in every timezone: all of December,
 * New Year's Eve (all day, as the pill names it) to 7 January, Palm Sunday to Easter Monday,
 * and the birthday (12-13 February).
 */
export function seasonFor(time: Time, holiday?: Holiday | null): Season | null {
  if (dayRule(time, holiday) === 'newyear') return 'newyear'
  const today = time.getDate()
  const month = today.getMonth()
  const day = today.getDate()
  if (month === 11) return day === 31 ? 'newyear' : 'christmas'
  if (month === 0 && day <= 7) return 'newyear'
  const easter = time.daysFromEaster()
  if (easter >= -7 && easter <= 1) return 'easter'
  if (month === 1 && (day === 12 || day === 13)) return 'birthday'
  return null
}

export function stageFor(time: Time | null, holiday?: Holiday | null): Stage {
  if (!time) return 'no'
  const answer = makeIDeploy(time, undefined, holiday) ? 'yes' : 'no'
  const season = seasonFor(time, holiday)
  return season ? `${season}-${answer}` : answer
}

export const makeIDeployColorTheme = function (
  time: Time | null,
  holiday?: Holiday | null
) {
  return STAGE_COLORS[stageFor(time, holiday)].light
}

export const makeIDeployFontTheme = function (_time: Time | null) {
  return '#ffffff'
}

// The page passes no base (a root-relative path is enough for a favicon);
// the Slack response passes the request origin because Slack needs an
// absolute URL. In a season it is the season's logo (Santa for a no in
// December, the Cheetah Web Services cheetah for a yes; see
// scripts/build-logos.mjs).
export const makeIDeployFavIcon = function (
  time: Time | null,
  base = '',
  holiday?: Holiday | null
) {
  const stage = stageFor(time, holiday)
  if (stage === 'yes') return `${base}/dots.png`
  if (stage === 'no') return `${base}/dots-red.png`
  return `${base}${(logos as Record<string, string>)[stage]}`
}

// The share image's logo in a season: the season's share copy, with gold
// dots like its pill (its background is the stage colour, which would hide
// the tab icon's dots).
export const seasonShareLogo = function (
  time: Time,
  base: string,
  holiday?: Holiday | null
) {
  const files = logos as Record<string, string>
  const stage = stageFor(time, holiday)
  return `${base}${files[`${stage}-share`] ?? files[stage]}`
}

export const getRandom = function ranDay(list: string | string[]) {
  return list[Math.floor(Math.random() * list.length)]
}

/**
 * Return a list of reasons according of time parameter
 * @param string[]
 */
export function dayHelper(
  time: Time,
  reasons?: ReturnType<typeof buildReasons>,
  holiday?: Holiday | null
) {
  time = time || new Time(time)

  const reasonSet = reasons || pcmReasons

  const byRule: Record<DayRule, string[]> = {
    christmas_eve: reasonSet.REASONS_FOR_DAY_BEFORE_CHRISTMAS,
    holiday: reasonSet.REASONS_FOR_HOLIDAY,
    weekend_eve: reasonSet.REASONS_FOR_WEEKEND_EVE,
    weekend_local: reasonSet.REASONS_FOR_LOCAL_WEEKEND,
    christmas: reasonSet.REASONS_FOR_CHRISTMAS,
    boxingday: reasonSet.REASONS_FOR_BOXING_DAY,
    easter: reasonSet.REASONS_FOR_EASTER,
    newyear: reasonSet.REASONS_NEW_YEAR,
    birthday_eve: reasonSet.REASONS_FOR_BIRTHDAY_EVE,
    birthday: reasonSet.REASONS_FOR_BIRTHDAY,
    friday22: reasonSet.REASONS_FOR_FRIDAY_22ND,
    friday_afternoon: reasonSet.REASONS_FOR_FRIDAY_AFTERNOON,
    friday: reasonSet.REASONS_TO_NOT_DEPLOY,
    thursday_afternoon: reasonSet.REASONS_FOR_THURSDAY_AFTERNOON,
    weekend: reasonSet.REASONS_FOR_WEEKEND,
    afternoon: reasonSet.REASONS_FOR_AFTERNOON,
    deploy: reasonSet.REASONS_TO_DEPLOY
  }

  return byRule[dayRule(time, holiday)]
}

/**
 * Which rule decides the answer for this moment. Order matters: the first
 * match wins (holidays, then birthdays, then Friday 22nd, and so on).
 */
export function dayRule(time: Time, holiday?: Holiday | null): DayRule {
  if (time.naChristmasEve()) return 'christmas_eve'
  if (time.naChristmas()) return 'christmas'
  if (time.naBoxingDay()) return 'boxingday'
  if (time.naNewYear()) return 'newyear'
  if (time.naEaster()) return 'easter'
  // A regional day off beats the weekday rules (and the weekend: the
  // holiday is the better reason).
  if (holiday?.dayOff) return 'holiday'
  if (time.naBirthdayEve()) return 'birthday_eve'
  if (time.naBirthday()) return 'birthday'

  const weekend = time.weekend()
  if (lastWorkdayOf(weekend) === 5) {
    // Friday is the last work day (Saturday–Sunday weekends, and Nepal's
    // Saturday): the Friday rules and their Friday-named reasons apply.
    if (time.naFriday22nd()) return 'friday22'
    if (time.naFridayAfternoon()) return 'friday_afternoon'
    if (time.naFriday()) return 'friday'
    if (time.naThursdayAfternoon()) return 'thursday_afternoon'
  } else if (time.naLastWorkday()) {
    // Elsewhere the same caution lands on the local last work day
    // (Thursday in Riyadh, Wednesday in Kabul).
    return 'weekend_eve'
  }
  if (time.naWeekend())
    return isDefaultWeekend(weekend) ? 'weekend' : 'weekend_local'
  if (time.naAfternoon()) return 'afternoon'
  return 'deploy'
}
