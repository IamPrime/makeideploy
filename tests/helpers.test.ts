import Time from '../helpers/time'
import {
  dayHelper,
  getBaseUrl,
  getRandom,
  makeIDeploy,
  makeIDeployColorTheme,
  makeIDeployFavIcon,
  makeIDeployFontTheme,
  STAGE_COLORS
} from '../helpers/constants'
import { getLocalizedReasons, getMessages } from '../helpers/locale'
import { pickReasonKey, RULE_REASON_KEYS } from '../helpers/reasons'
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
