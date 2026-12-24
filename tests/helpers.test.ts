import fs from 'fs'
import path from 'path'
import logos from '../helpers/logos.json'
import Time from '../helpers/time'
import {
  dayHelper,
  getBaseUrl,
  getRandom,
  makeIDeploy,
  makeIDeployColorTheme,
  makeIDeployFavIcon,
  makeIDeployFontTheme,
  STAGE_COLORS,
  Stage,
  stageFor
} from '../helpers/constants'
import { getLocalizedReasons, getMessages } from '../helpers/locale'
import {
  dayNameKey,
  pickReasonKey,
  pillName,
  RULE_REASON_KEYS
} from '../helpers/reasons'
import { lastWorkdayOf, weekendInWeekOrder } from '../helpers/weekends'
import pcm from '../locales/pcm.json'
import sw from '../locales/sw.json'

// Thursday 26 Nov 2026: a work day in Lagos, Thanksgiving in New York.
const lagosThursday = new Time('Africa/Lagos', '2026-11-26')
const lagosSaturday = new Time('Africa/Lagos', '2026-11-28')
const thanksgiving = { name: 'Thanksgiving Day', dayOff: true, country: 'US' }

describe('getBaseUrl', () => {
  const env = { ...process.env }
  afterEach(() => {
    process.env = { ...env }
  })

  it('prefers NEXT_PUBLIC_SITE_URL', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://makeideploy.today'
    expect(getBaseUrl({ headers: { host: 'localhost:3000' } })).toBe(
      'https://makeideploy.today'
    )
  })

  it('uses the host the request came in on', () => {
    delete process.env.NEXT_PUBLIC_SITE_URL
    expect(getBaseUrl({ headers: { host: 'localhost:3002' } })).toBe(
      'http://localhost:3002'
    )
    expect(
      getBaseUrl({
        headers: {
          'x-forwarded-host': 'preview.example.com, proxy',
          'x-forwarded-proto': ['https']
        }
      })
    ).toBe('https://preview.example.com')
    expect(getBaseUrl({ headers: { host: 'example.com' } })).toBe(
      'https://example.com'
    )
  })

  it('falls back to Vercel, then localhost', () => {
    delete process.env.NEXT_PUBLIC_SITE_URL
    process.env.VERCEL_URL = 'makeideploy.vercel.app'
    expect(getBaseUrl()).toBe('https://makeideploy.vercel.app')
    delete process.env.VERCEL_URL
    process.env.PORT = '4000'
    expect(getBaseUrl()).toBe('http://localhost:4000')
  })
})

describe('makeIDeploy and its theme helpers', () => {
  it('needs a time', () => {
    expect(makeIDeploy(null)).toBe(false)
  })

  it('checks the date when one is given', () => {
    expect(makeIDeploy(lagosThursday, lagosThursday.getDate())).toBe(true)
    expect(makeIDeploy(lagosThursday, new Date('2026-11-25T12:00:00'))).toBe(
      false
    )
  })

  it('a day off is always NO', () => {
    expect(makeIDeploy(lagosThursday, undefined, thanksgiving)).toBe(false)
  })

  it('each season has a yes and a no stage', () => {
    const on = (date: string) => new Time('Africa/Lagos', date)
    expect(stageFor(on('2026-11-25'))).toBe('yes')
    expect(stageFor(on('2026-12-23'))).toBe('christmas-yes')
    expect(stageFor(on('2026-12-19'))).toBe('christmas-no') // a Saturday
    expect(stageFor(on('2026-12-24'))).toBe('christmas-no') // all day
    // All of 31 December is the eve: a yes morning already looks like it.
    expect(stageFor(on('2026-12-31'))).toBe('newyear-yes') // a Thursday
    expect(stageFor(on('2027-01-01'))).toBe('newyear-no')
    expect(stageFor(on('2027-01-05'))).toBe('newyear-yes')
    expect(stageFor(on('2027-01-08'))).toBe('no') // a Friday, season over
    expect(stageFor(on('2026-03-31'))).toBe('easter-yes') // Holy Week
    expect(stageFor(on('2026-04-03'))).toBe('easter-no') // Good Friday
    expect(stageFor(on('2026-04-07'))).toBe('yes') // after Easter Monday
    expect(stageFor(on('2026-02-12'))).toBe('birthday-yes') // a Thursday
    // The birthday itself is always a no, even on a weekday morning.
    expect(makeIDeploy(on('2025-02-13'))).toBe(false) // a Thursday
    expect(stageFor(on('2026-02-13'))).toBe('birthday-no')
    expect(makeIDeployColorTheme(on('2026-12-26'))).toBe(
      STAGE_COLORS['christmas-no'].light
    )
    // Every season's yes is the same green, so green still means go.
    for (const season of ['christmas', 'newyear', 'easter', 'birthday']) {
      expect(STAGE_COLORS[`${season}-yes` as Stage]).toBe(
        STAGE_COLORS['christmas-yes']
      )
    }
  })

  it('a season swaps the dots for its logo', () => {
    const on = (date: string) => new Time('Africa/Lagos', date)
    expect(makeIDeployFavIcon(on('2026-12-23'))).toMatch(
      /^\/logos\/christmas-yes\.[0-9a-f]{8}\.png$/
    )
    expect(makeIDeployFavIcon(on('2026-12-25'), 'https://x.test')).toMatch(
      /^https:\/\/x\.test\/logos\/christmas-no\./
    )
    expect(makeIDeployFavIcon(on('2027-01-01'))).toMatch(/\/newyear-no\./)
    expect(makeIDeployFavIcon(on('2027-01-11'))).toBe('/dots.png')
  })

  it('every season stage has a built logo', () => {
    for (const stage of Object.keys(STAGE_COLORS)) {
      if (stage === 'yes' || stage === 'no') continue
      const file = (logos as Record<string, string>)[stage]
      expect(fs.existsSync(path.join(__dirname, '..', 'public', file))).toBe(
        true
      )
    }
  })

  it('colours, ink and favicon follow the answer', () => {
    expect(makeIDeployColorTheme(lagosThursday)).toBe(STAGE_COLORS.yes.light)
    expect(makeIDeployColorTheme(lagosSaturday)).toBe(STAGE_COLORS.no.light)
    expect(makeIDeployColorTheme(lagosThursday, thanksgiving)).toBe(
      STAGE_COLORS.no.light
    )
    expect(makeIDeployFontTheme(lagosThursday)).toBe('#ffffff')
    expect(makeIDeployFavIcon(lagosThursday)).toBe('/dots.png')
    expect(makeIDeployFavIcon(lagosSaturday, 'https://x.test')).toBe(
      'https://x.test/dots-red.png'
    )
  })
})

describe('reasons', () => {
  it('getRandom picks from the list', () => {
    expect(['a', 'b']).toContain(getRandom(['a', 'b']))
  })

  it('dayHelper gives the Pidgin pool for the rule by default', () => {
    const pool = dayHelper(lagosSaturday)
    expect(pool).toContain(
      (pcm as Record<string, string>)[RULE_REASON_KEYS.weekend[0]]
    )
  })

  it('dayHelper uses the holiday pool on a day off, in the given language', () => {
    const pool = dayHelper(
      lagosThursday,
      getLocalizedReasons('sw'),
      thanksgiving
    )
    expect(pool).toContain(
      (sw as Record<string, string>)[RULE_REASON_KEYS.holiday[0]]
    )
  })

  it('pickReasonKey avoids repeating the current reason', () => {
    const [first] = RULE_REASON_KEYS.deploy
    for (let i = 0; i < 20; i++) {
      expect(pickReasonKey('deploy', first)).not.toBe(first)
    }
    expect(RULE_REASON_KEYS.deploy).toContain(pickReasonKey('deploy'))
  })
})

describe('locale', () => {
  it('falls back to Naijá for unknown languages', () => {
    expect(getMessages('xx')).toBe(pcm)
    expect(getMessages('sw')).toBe(sw)
  })
})

describe('Time', () => {
  it('Time.at reads the clock in a timezone at an instant', () => {
    const at = Time.at('America/New_York', Date.parse('2026-11-26T15:00:00Z'))
    expect(at.getDate().getHours()).toBe(10)
    expect(at.getDate().getDate()).toBe(26)
  })

  it('toObject keeps the timezone and date', () => {
    expect(lagosThursday.toObject()).toEqual({
      timezone: 'Africa/Lagos',
      customDate: lagosThursday.getDate()
    })
  })

  it('setTimezone ignores zones that do not exist', () => {
    const time = new Time('UTC')
    time.setTimezone('Not/AZone')
    expect(time.timezone).toBe('UTC')
    time.setTimezone('Africa/Lagos')
    expect(time.timezone).toBe('Africa/Lagos')
  })
})

describe('weekends', () => {
  it('lists weekend days from Monday', () => {
    expect(weekendInWeekOrder([0, 5])).toEqual([5, 0])
    expect(weekendInWeekOrder([6, 0])).toEqual([6, 0])
  })

  it('defaults to Friday when there is no weekend', () => {
    expect(lastWorkdayOf([])).toBe(5)
  })
})

describe('dayNameKey', () => {
  const on = (date: string) => new Time('UTC', date)

  it('names the worldwide days, telling the two halves of New Year apart', () => {
    expect(dayNameKey('christmas_eve', on('2026-12-24'))).toBe(
      'day_christmas_eve'
    )
    expect(dayNameKey('boxingday', on('2026-12-26'))).toBe('day_boxingday')
    expect(dayNameKey('newyear', on('2026-12-31'))).toBe('day_newyear_eve')
    expect(dayNameKey('newyear', on('2027-01-01'))).toBe('day_newyear')
    expect(dayNameKey('birthday', on('2026-02-13'))).toBe('day_birthday')
    expect(dayNameKey('friday', on('2027-01-08'))).toBeNull()
  })

  it('names all of 31 December the eve, before 4pm too', () => {
    // A morning: the work-day rule decides, but the name stays ours.
    expect(dayNameKey('deploy', on('2026-12-31'))).toBe('day_newyear_eve')
  })

  it('names each day of Easter', () => {
    expect(dayNameKey('easter', on('2026-04-03'))).toBe('day_good_friday')
    expect(dayNameKey('easter', on('2026-04-04'))).toBe('day_holy_saturday')
    expect(dayNameKey('easter', on('2026-04-05'))).toBe('day_easter_sunday')
    expect(dayNameKey('easter', on('2026-04-06'))).toBe('day_easter_monday')
  })

  it("names the worldwide days in the visitor's language", () => {
    const t = (key: string) => (pcm as Record<string, string>)[key]
    // Our own Naijá name, over the country's English one.
    expect(pillName('newyear', on('2027-01-01'), "New Year's Day", t)).toBe(
      'New Year Day'
    )
    expect(pillName('birthday', on('2026-02-13'), null, t)).toBe(
      'Na Prime birthday be this!'
    )
    const july = on('2026-07-14')
    expect(pillName('holiday', july, 'Bastille Day', t)).toBe('Bastille Day')
    expect(pillName('deploy', july, null, t)).toBeNull()
  })
})
