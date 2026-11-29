import { NextApiRequest, NextApiResponse } from 'next'
import Time, { resolveTimezone, TzSource } from '../../helpers/time'
import {
  dayRule,
  makeIDeploy,
  makeIDeployColorTheme
} from '../../helpers/constants'
import {
  DEFAULT_LOCALE,
  getMessages,
  SUPPORTED_LOCALES
} from '../../helpers/locale'
import { pickReasonKey, RULE_REASON_KEYS } from '../../helpers/reasons'
import { holidayFor } from '../../helpers/holidays'

type ApiResponse = {
  error?: { message: string; type: string; code: number }
  timezone?: string
  // Where the timezone came from: the tz parameter, the caller's IP, or UTC.
  timezoneSource?: TzSource
  date?: string
  lng?: string
  tagline?: string
  makeideploy?: boolean | null
  // The answer as a word in the requested language ("Yes"/"No", "Ndiyo"...).
  verdict?: string
  // Today's holiday in the timezone's country (null when none, or for UTC).
  holiday?: { name: string; dayOff: boolean; country: string } | null
  color?: string
  message?: string
  // The reason's key: pass it back as `r` (or in a page link) for the same one.
  reason?: string
}

const allowCors =
  (fn: (req: NextApiRequest, res: NextApiResponse) => Promise<void>) =>
  async (req: NextApiRequest, res: NextApiResponse) => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

    if (req.method === 'OPTIONS') {
      res.status(200).end()
      return
    }

    return await fn(req, res)
  }

const handler = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) => {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v
  const asked = one(req.query.tz)
  const customDate = req.query.date as string
  const lng = SUPPORTED_LOCALES.includes(req.query.lng as string)
    ? (req.query.lng as string)
    : 'pcm'

  // A tz that isn't a timezone is the caller's mistake: say so, rather than
  // answer for somewhere else.
  if (asked && !Time.zoneExists(asked)) {
    return res.status(400).json({
      error: {
        message: `Timezone \`${asked}\` does not exist`,
        type: 'Bad Request',
        code: 400
      }
    })
  }

  // Same rule as the page: ?tz= wins, else the zone Vercel locates the
  // caller's IP in, else UTC. `timezoneSource` says which one answered.
  const { timezone, tzSource } = resolveTimezone(
    asked,
    one(req.headers['x-vercel-ip-timezone'])
  )
  res.setHeader('Vary', 'X-Vercel-IP-Timezone')

  const date = customDate ? new Date(customDate) : null
  const time = date
    ? new Time(timezone, date.toISOString().split('T')[0])
    : new Time(timezone)
  const messages = getMessages(lng)
  const holiday = holidayFor(time, lng)
  const deploy = makeIDeploy(time, undefined, holiday)

  // `r` asks for a particular reason (a Share link's, say). It's used when
  // it fits today's rule, like on the page; otherwise a random one.
  const rule = dayRule(time, holiday)
  const r = one(req.query.r)
  const reasonKey =
    r && RULE_REASON_KEYS[rule].includes(r) ? r : pickReasonKey(rule)

  res.status(200).json({
    timezone,
    timezoneSource: tzSource,
    date: (date ?? time.getDate()).toISOString(),
    lng,
    tagline: messages['tagline'],
    makeideploy: deploy,
    verdict: messages[deploy ? 'verdict_yes' : 'verdict_no'],
    holiday,
    color: makeIDeployColorTheme(time, holiday),
    message: messages[reasonKey] ?? getMessages(DEFAULT_LOCALE)[reasonKey],
    reason: reasonKey
  })
}

export default allowCors(handler)
