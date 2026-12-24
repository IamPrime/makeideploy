import Time from '../helpers/time'
import { countryForZone, holidayFor } from '../helpers/holidays'
import { dayRule, makeIDeploy } from '../helpers/constants'

const on = (tz: string, date: string) => new Time(tz, date)

describe('countryForZone', () => {
  it('maps each covered city to its own country', () => {
    expect(countryForZone('Africa/Lagos')).toBe('NG')
    expect(countryForZone('Africa/Nairobi')).toBe('KE')
    expect(countryForZone('Africa/Dar_es_Salaam')).toBe('TZ')
    expect(countryForZone('Africa/Addis_Ababa')).toBe('ET')
    expect(countryForZone('Africa/Johannesburg')).toBe('ZA')
    expect(countryForZone('Europe/London')).toBe('GB')
    expect(countryForZone('America/Chicago')).toBe('US')
    expect(countryForZone('US/Eastern')).toBe('US')
  })

  // Every zone in the picker that is US time: the 29 main zones, their old
  // alternative names, and the territories that keep federal holidays.
  const US_ZONES = [
    'America/New_York',
    'America/Detroit',
    'America/Kentucky/Louisville',
    'America/Kentucky/Monticello',
    'America/Indiana/Indianapolis',
    'America/Indiana/Vincennes',
    'America/Indiana/Winamac',
    'America/Indiana/Marengo',
    'America/Indiana/Petersburg',
    'America/Indiana/Vevay',
    'America/Chicago',
    'America/Indiana/Tell_City',
    'America/Indiana/Knox',
    'America/Menominee',
    'America/North_Dakota/Center',
    'America/North_Dakota/New_Salem',
    'America/North_Dakota/Beulah',
    'America/Denver',
    'America/Boise',
    'America/Phoenix',
    'America/Los_Angeles',
    'America/Anchorage',
    'America/Juneau',
    'America/Sitka',
    'America/Metlakatla',
    'America/Yakutat',
    'America/Nome',
    'America/Adak',
    'Pacific/Honolulu',
    // old names
    'America/Indianapolis',
    'America/Fort_Wayne',
    'America/Knox_IN',
    'America/Louisville',
    'America/Atka',
    'America/Shiprock',
    'Navajo',
    'US/Eastern',
    'US/Central',
    'US/Mountain',
    'US/Pacific',
    'US/Alaska',
    'US/Hawaii',
    'US/Arizona',
    'US/Aleutian',
    'US/East-Indiana',
    'US/Indiana-Starke',
    'US/Michigan',
    // territories without a calendar of their own
    'Pacific/Saipan',
    'Pacific/Midway'
  ]

  // Territories with their own holidays, under their own codes.
  const TERRITORY_ZONES: [string, string][] = [
    ['America/Puerto_Rico', 'PR'],
    ['America/St_Thomas', 'VI'],
    ['America/Virgin', 'VI'],
    ['Pacific/Guam', 'GU'],
    ['Pacific/Pago_Pago', 'AS'],
    ['Pacific/Samoa', 'AS'],
    ['US/Samoa', 'AS']
  ]

  it.each(US_ZONES)('%s is US time', (zone) => {
    expect(countryForZone(zone)).toBe('US')
  })

  it.each(TERRITORY_ZONES)('%s is %s', (zone, country) => {
    expect(countryForZone(zone)).toBe(country)
  })

  it('every US zone and territory sees Thanksgiving 2026', () => {
    for (const zone of [...US_ZONES, ...TERRITORY_ZONES.map(([z]) => z)]) {
      expect(holidayFor(on(zone, '2026-11-26'), 'pcm')).toMatchObject({
        name: 'Thanksgiving Day',
        dayOff: true
      })
    }
  })

  it("counts Trinidad's clock as Trinidad, not the Virgin Islands", () => {
    expect(countryForZone('America/Port_of_Spain')).toBe('TT')
  })

  it('gives US neighbours their own country', () => {
    expect(countryForZone('America/Toronto')).toBe('CA')
    expect(countryForZone('America/Mexico_City')).toBe('MX')
    expect(countryForZone('America/Havana')).toBe('CU')
    expect(countryForZone('America/Nassau')).toBe('BS')
  })

  it("gives a shared clock to the city's own country", () => {
    // tzdata files Lagos under ten countries and Abidjan under twelve.
    expect(countryForZone('Africa/Lagos')).toBe('NG')
    expect(countryForZone('Africa/Abidjan')).toBe('CI')
    expect(countryForZone('Africa/Porto-Novo')).toBe('BJ')
    expect(countryForZone('Africa/Accra')).toBe('GH')
    // Old aliases follow their clock: Calcutta is Kolkata.
    expect(countryForZone('Asia/Calcutta')).toBe('IN')
    expect(countryForZone('Japan')).toBe('JP')
  })

  it('has no country for UTC or generic zones', () => {
    expect(countryForZone('UTC')).toBeNull()
    expect(countryForZone('CET')).toBeNull()
    expect(countryForZone('Etc/GMT+1')).toBeNull()
  })
})

describe('holidayFor', () => {
  it('finds US Thanksgiving and makes it a day off', () => {
    const time = on('America/New_York', '2026-11-26')
    const holiday = holidayFor(time, 'pcm')
    expect(holiday).toEqual({
      name: 'Thanksgiving Day',
      dayOff: true,
      country: 'US'
    })
    expect(makeIDeploy(time, undefined, holiday)).toBe(false)
    expect(dayRule(time, holiday)).toBe('holiday')
  })

  it('gives UTC no regional holiday, even on Thanksgiving', () => {
    expect(holidayFor(on('UTC', '2026-11-26'), 'pcm')).toBeNull()
  })

  it('finds Labour Day across countries', () => {
    expect(holidayFor(on('Africa/Lagos', '2026-05-01'), 'pcm')?.name).toBe(
      'Worker’s Day'
    )
    expect(
      holidayFor(on('Africa/Johannesburg', '2026-05-01'), 'zu')?.name
    ).toBe('Workers’ Day')
    expect(holidayFor(on('America/Chicago', '2026-09-07'), 'pcm')?.name).toBe(
      'Labor Day'
    )
  })

  it("uses the visitor's language when the country publishes it", () => {
    const nairobi = on('Africa/Nairobi', '2026-12-12')
    expect(holidayFor(nairobi, 'sw')?.name).toBe('Siku ya Jamhuri')
    const addis = on('Africa/Addis_Ababa', '2026-09-11')
    expect(holidayFor(addis, 'am')?.name).toBe('እንቁጣጣሽ')
    // Otherwise the official English name.
    expect(holidayFor(addis, 'pcm')?.name).not.toBe('እንቁጣጣሽ')
  })

  it('keeps Tanzania apart from Kenya despite sharing a clock', () => {
    expect(
      holidayFor(on('Africa/Dar_es_Salaam', '2026-12-09'), 'sw')?.country
    ).toBe('TZ')
    expect(holidayFor(on('Africa/Nairobi', '2026-12-09'), 'sw')).toBeNull()
  })

  it('lunar holidays: Eid al-Fitr in Nigeria', () => {
    expect(holidayFor(on('Africa/Lagos', '2026-03-20'), 'ha')).toMatchObject({
      dayOff: true
    })
  })

  it('prefers the day off when two fall together, and skips school holidays', () => {
    // 27 May 2026: Id el Kabir (public) and Children's Day (school).
    expect(holidayFor(on('Africa/Lagos', '2026-05-27'), 'pcm')?.name).toBe(
      'Id el Kabir'
    )
  })

  it('gives Boxing Day its own rule everywhere, holiday or not', () => {
    // Saturday 26 Dec 2026: a day off in London, a plain Saturday in New York.
    for (const tz of ['Europe/London', 'America/New_York', 'UTC']) {
      const time = on(tz, '2026-12-26')
      expect(dayRule(time, holidayFor(time, 'pcm'))).toBe('boxingday')
    }
  })

  it('drops the "(substitute day)" suffix', () => {
    expect(holidayFor(on('Europe/London', '2026-12-28'), 'pcm')?.name).toBe(
      'Boxing Day'
    )
  })

  it('treats observances as named days, not days off', () => {
    // Tax Day, a Wednesday: still a normal working morning.
    const time = on('America/New_York', '2026-04-15')
    const holiday = holidayFor(time, 'pcm')
    expect(holiday).toMatchObject({ name: 'Tax Day', dayOff: false })
    expect(makeIDeploy(time, undefined, holiday)).toBe(true)
    expect(dayRule(time, holiday)).toBe('deploy')
  })

  it("gives the territories their own holidays, not the mainland's", () => {
    // Discovery of Puerto Rico, 19 Nov: a day off in San Juan only.
    expect(
      holidayFor(on('America/Puerto_Rico', '2026-11-19'), 'pcm')
    ).toMatchObject({
      dayOff: true,
      country: 'PR'
    })
    expect(holidayFor(on('America/New_York', '2026-11-19'), 'pcm')).toBeNull()
    expect(holidayFor(on('Pacific/Guam', '2026-07-21'), 'pcm')?.name).toBe(
      'Liberation Day'
    )
    expect(holidayFor(on('America/St_Thomas', '2026-03-31'), 'pcm')?.name).toBe(
      'Transfer Day'
    )
    // American spelling even where the data only says "Labour Day".
    expect(holidayFor(on('Pacific/Pago_Pago', '2026-09-07'), 'pcm')?.name).toBe(
      'Labor Day'
    )
  })

  it('has nothing on an ordinary day', () => {
    expect(holidayFor(on('Africa/Lagos', '2026-11-24'), 'pcm')).toBeNull()
  })
})
