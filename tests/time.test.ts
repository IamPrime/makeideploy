import Time, { dayLabel, previewDateOf, resolveTimezone } from '../helpers/time'
import yo from '../locales/yo.json'

describe('Time Class', () => {
  test('should correctly identify timezone existence', () => {
    expect(Time.zoneExists('America/Argentina/Buenos_Aires')).toBe(true)
    expect(Time.zoneExists('Invalid/Timezone')).toBe(false)
  })

  test('should return correct day based on custom date and timezone', () => {
    const time1 = new Time('UTC', '2023-03-31')
    const time2 = new Time('America/Argentina/Buenos_Aires', '2023-03-31')

    expect(time1.naFriday()).toBe(true)
    expect(time2.naFriday()).toBe(true)
  })

  test('should return shouldideploy status based on custom date and timezone', () => {
    const time1 = new Time('UTC', '2023-03-31')
    const time2 = new Time('America/Argentina/Buenos_Aires', '2023-03-31')

    expect(time1.naFriday()).toBe(true)
    expect(time2.naFriday()).toBe(true)
  })

  it('should change timezone if valid timezone is provided', () => {
    const time = new Time()
    const newTimezone = 'Asia/Tokyo'
    time.setTimezone(newTimezone)
    expect(time.timezone).toBe(newTimezone)
  })

  it('should not change timezone if invalid timezone is provided', () => {
    const initialTimezone = 'UTC'
    const time = new Time(initialTimezone)
    time.setTimezone('Invalid/Timezone')
    expect(time.timezone).toBe(initialTimezone)
  })

  it('should return the custom date, at noon, if set', () => {
    const customDate = '2023-01-01'
    const utcDate = new Date(customDate + 'T12:00:00Z')
    const offset = utcDate.getTimezoneOffset() * 60 * 1000
    const expectedDate = new Date(utcDate.getTime() + offset)
    const time = new Time(null, customDate)
    expect(time.getDate()).toEqual(expectedDate)
  })

  it('should return the current date in the specified timezone', () => {
    const timezone = 'America/New_York'
    const time = new Time(timezone)
    expect(time.getDate()).toBeInstanceOf(Date)
  })

  it('should return true for a valid timezone', () => {
    expect(Time.zoneExists('Europe/London')).toBeTruthy()
  })

  it('should return false for an invalid timezone', () => {
    expect(Time.zoneExists('Invalid/Timezone')).toBeFalsy()
  })

  it('should return a Time instance for valid timezone or null otherwise', () => {
    expect(Time.validOrNull('Europe/London')).toBeInstanceOf(Time)
    expect(Time.validOrNull('Invalid/Timezone')).toBeNull()
  })

  describe('Day Check Methods', () => {
    const time = new Time(null, '2023-01-05')
    beforeEach(() => {
      const time = new Time(null, '2023-01-05')
    })

    it('should correctly identify Thursdays', () => {
      expect(time.naThursday()).toBeTruthy()
      expect(time.naFriday()).toBeFalsy()
    })
  })

  describe('Holiday Check Methods', () => {
    let time = new Time(null, '2023-01-05')
    beforeEach(() => {
      time = new Time(null, '2023-12-25')
    })

    it('should correctly identify Christmas', () => {
      expect(time.naChristmas()).toBeTruthy()
      expect(time.naChristmasEve()).toBeFalsy()
    })
  })
})

describe('resolveTimezone', () => {
  it('a ?tz= link wins over the visitor zone', () => {
    expect(resolveTimezone('Asia/Tokyo', 'Africa/Lagos')).toEqual({
      timezone: 'Asia/Tokyo',
      tzSource: 'query',
      unknownTz: null
    })
  })

  it('without ?tz= the visitor zone from the host is used', () => {
    expect(resolveTimezone(undefined, 'Africa/Lagos')).toEqual({
      timezone: 'Africa/Lagos',
      tzSource: 'ip',
      unknownTz: null
    })
  })

  it('falls back to UTC for the page to replace, and names an unknown zone', () => {
    expect(resolveTimezone('Mars/Base', undefined)).toEqual({
      timezone: 'UTC',
      tzSource: 'default',
      unknownTz: 'Mars/Base'
    })
    expect(resolveTimezone('Mars/Base', 'Africa/Nairobi').tzSource).toBe('ip')
    expect(resolveTimezone(undefined, 'Not/AZone').tzSource).toBe('default')
    expect(resolveTimezone('x'.repeat(200), undefined).unknownTz).toHaveLength(
      64
    )
  })
})

describe('previewDateOf', () => {
  it('takes a real YYYY-MM-DD and nothing else', () => {
    expect(previewDateOf('2026-12-25')).toBe('2026-12-25')
    expect(previewDateOf('2026-02-30')).toBeNull()
    expect(previewDateOf('christmas')).toBeNull()
    expect(previewDateOf(undefined)).toBeNull()
  })
})

describe('dayLabel', () => {
  it("writes the day from the locale's own names, the same everywhere", () => {
    const t = (key: string) => (yo as Record<string, string>)[key]
    expect(dayLabel('2027-03-26', t)).toBe('Ẹtì 26 Ẹrẹ̀nà 2027')
  })
})
