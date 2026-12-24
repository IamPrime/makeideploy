import { weekendFor, lastWorkdayOf } from './weekends'

export default class Time {
  static DEFAULT_TIMEZONE = 'UTC'
  timezone: string
  customDate: Date | null

  constructor(timezone: string | null = null, customDate?: string) {
    this.timezone = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone
    if (customDate) {
      // Noon, not midnight: a preview shows the day as it mostly is (31 Dec is
      // still a yes at noon; the 16:00 cutoff comes later).
      const utcDate = new Date(customDate + 'T12:00:00Z')
      const offset = utcDate.getTimezoneOffset() * 60 * 1000
      this.customDate = new Date(utcDate.getTime() + offset)
    } else {
      this.customDate = null
    }
  }

  /**
   * The clock in `timezone` at a given instant (ms since 1970), e.g. the
   * moment someone pressed Share.
   */
  static at(timezone: string, ms: number): Time {
    const time = new Time(timezone)
    time.customDate = new Date(
      new Date(ms).toLocaleString('en-US', { timeZone: timezone })
    )
    return time
  }

  toObject() {
    return {
      timezone: this.timezone,
      customDate: this.customDate
    }
  }

  setTimezone(timezone: string) {
    if (Time.zoneExists(timezone)) {
      this.timezone = timezone
    }
  }

  getDate(): Date {
    if (this.customDate) {
      return this.customDate
    }
    let timeZoneDate = new Date().toLocaleString('en-US', {
      timeZone: this.timezone
    })
    return new Date(timeZoneDate)
  }

  /**
   * Check if timezone dey exist
   * @param {string} timeZone
   * @return {bool}
   */
  static zoneExists(timeZone: string): boolean {
    try {
      Intl.DateTimeFormat('en-US', { timeZone }).format(Date.now())
      return true
    } catch (error) {
      return false
    }
  }

  static validOrNull(timezone: string | null) {
    if (!timezone) {
      timezone = Time.DEFAULT_TIMEZONE
    }

    return this.zoneExists(timezone) ? new Time(timezone) : null
  }

  /**
   * Return the date wey dey now
   * @return {Date}
   */
  now(): Date {
    if (this.customDate) {
      return this.customDate
    }
    let timeZoneDate = new Date().toLocaleString('en-US', {
      timeZone: this.timezone
    })
    return new Date(timeZoneDate)
  }

  /**
   * Today na Thursday?
   * @return boolean
   */
  naThursday(): boolean {
    return this.getDate().getDay() === 4
  }

  /**
   * Today na Friday?
   * @return boolean
   */
  naFriday(): boolean {
    return this.getDate().getDay() === 5
  }

  /**
   * Today na day 22nd?
   * @return boolean
   */
  na22nd(): boolean {
    return this.getDate().getDate() === 22
  }

  /**
   * We dey for afternoon?
   * @return boolean
   */
  naAfternoon(): boolean {
    return this.getDate().getHours() >= 16
  }

  /**
   * We dey Thursday afternoon?
   * @return boolean
   */
  naThursdayAfternoon(): boolean {
    return this.naThursday() && this.naAfternoon()
  }

  /**
   * We dey Friday afternoon?
   * @return boolean
   */
  naFridayAfternoon(): boolean {
    return this.naFriday() && this.naAfternoon()
  }

  /**
   * Today na Friday wey be 22nd?
   * @return boolean
   */
  naFriday22nd(): boolean {
    return this.naFriday() && this.na22nd()
  }

  /**
   * This timezone's weekend days (0 Sunday … 6 Saturday). Saturday–Sunday
   * for most of the world; see helpers/weekends for the rest.
   */
  weekend(): number[] {
    return weekendFor(this.timezone)
  }

  /**
   * We dey weekend? Saturday or Sunday in most places, the local weekend
   * elsewhere (Friday–Saturday in Riyadh or Cairo, ...).
   * @return boolean
   */
  naWeekend(): boolean {
    return this.weekend().includes(this.getDate().getDay())
  }

  /**
   * Today na the last work day before the weekend? Friday in most places,
   * Thursday where the weekend is Friday–Saturday.
   * @return boolean
   */
  naLastWorkday(): boolean {
    return this.getDate().getDay() === lastWorkdayOf(this.weekend())
  }

  /**
   * Today na Christmas eve?
   * @returns boolean
   */
  naChristmasEve(): boolean {
    const d = this.getDate()
    return d.getMonth() === 11 && d.getDate() === 24
  }

  /**
   * Today na Christmas?
   * @returns boolean
   */
  naChristmas(): boolean {
    const d = this.getDate()
    return d.getMonth() === 11 && d.getDate() === 25
  }

  /**
   * Today na Boxing Day (Dec 26)?
   * @returns boolean
   */
  naBoxingDay(): boolean {
    const d = this.getDate()
    return d.getMonth() === 11 && d.getDate() === 26
  }

  /**
   * We dey New Year's eve or New Year?
   * @returns boolean
   */
  naNewYear(): boolean {
    const d = this.getDate()
    return (
      (d.getMonth() === 11 && d.getDate() === 31 && d.getHours() >= 16) ||
      (d.getMonth() === 0 && d.getDate() === 1)
    )
  }

  /**
   * Days from (Western) Easter Sunday this year: -2 on Good Friday, 1 on
   * Easter Monday. Gregorian computus (Meeus/Jones/Butcher).
   * @returns number
   */
  daysFromEaster(): number {
    const d = this.getDate()
    const y = d.getFullYear()
    const a = y % 19
    const b = Math.floor(y / 100)
    const c = y % 100
    const h =
      (19 * a +
        b -
        Math.floor(b / 4) -
        Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) +
        15) %
      30
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
    const m = Math.floor((a + 11 * h + 22 * l) / 451)
    const month = Math.floor((h + l - 7 * m + 114) / 31) - 1
    const day = ((h + l - 7 * m + 114) % 31) + 1
    const today = Date.UTC(y, d.getMonth(), d.getDate())
    return Math.round((today - Date.UTC(y, month, day)) / 86400000)
  }

  /**
   * Good Friday to Easter Monday?
   * @returns boolean
   */
  naEaster(): boolean {
    const n = this.daysFromEaster()
    return n >= -2 && n <= 1
  }

  /**
   * Today na the day before the birthday (Feb 12)?
   * @returns boolean
   */
  naBirthdayEve(): boolean {
    const d = this.getDate()
    return d.getMonth() === 1 && d.getDate() === 12
  }

  /**
   * Today na the birthday (Feb 13)?
   * @returns boolean
   */
  naBirthday(): boolean {
    const d = this.getDate()
    return d.getMonth() === 1 && d.getDate() === 13
  }

  /**
   * Check if na any holiday
   * @returns boolean
   */
  naHolidays(): boolean {
    return (
      this.naChristmasEve() ||
      this.naChristmas() ||
      this.naBoxingDay() ||
      this.naNewYear() ||
      this.naEaster()
    )
  }
}

// A ?date= preview day: a real YYYY-MM-DD, else null (the live clock).
export const previewDateOf = (value?: string): string | null => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  // Rejects days that don't exist (2026-02-30), which Date rolls over.
  const day = new Date(value + 'T00:00:00Z')
  return !isNaN(day.getTime()) && day.toISOString().startsWith(value)
    ? value
    : null
}

// "Fri 26 Mar 2027": a YYYY-MM-DD day in the page's language, from the
// locale's own names (weekday_0..6, month_0..11). The browser's date
// formatting can't be used: Node and browsers disagree for Yorùbá, Hausa,
// Zulu and Igbo, which broke hydration.
export const dayLabel = (date: string, t: (key: string) => string) => {
  const day = new Date(`${date}T00:00:00Z`)
  return `${t(`weekday_${day.getUTCDay()}`)} ${day.getUTCDate()} ${t(
    `month_${day.getUTCMonth()}`
  )} ${day.getUTCFullYear()}`
}

// Where the page's timezone came from (see resolveTimezone).
export type TzSource = 'query' | 'ip' | 'default'

// Which timezone the answer is for. A ?tz= link wins, so a shared link keeps
// the sharer's zone. Otherwise the visitor's own: Vercel sends the zone it
// locates the visitor's IP in. Without that (local dev, other hosts) it's
// UTC here and the page switches to the browser's zone after load.
export const resolveTimezone = (
  asked: string | undefined,
  ipZone: string | undefined
): { timezone: string; tzSource: TzSource; unknownTz: string | null } => {
  if (asked && Time.zoneExists(asked)) {
    return { timezone: asked, tzSource: 'query', unknownTz: null }
  }
  // Kept short: it's shown back on the page.
  const unknownTz = asked ? asked.slice(0, 64) : null
  if (ipZone && Time.zoneExists(ipZone)) {
    return { timezone: ipZone, tzSource: 'ip', unknownTz }
  }
  return { timezone: Time.DEFAULT_TIMEZONE, tzSource: 'default', unknownTz }
}
