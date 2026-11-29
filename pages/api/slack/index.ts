import { NextApiRequest, NextApiResponse } from 'next'
import {
  getRandom,
  dayHelper,
  getBaseUrl,
  makeIDeployColorTheme,
  makeIDeployFavIcon
} from '../../../helpers/constants'
import Time from '../../../helpers/time'
import {
  getLocalizedReasons,
  getMessages,
  SUPPORTED_LOCALES
} from '../../../helpers/locale'
import { holidayFor } from '../../../helpers/holidays'

// Slack calls this from its own servers, so the caller's IP says nothing
// about the person: the timezone comes from the command text (`/makeideploy
// Africa/Lagos`) or ?tz=, else UTC.
export default (req: NextApiRequest, res: NextApiResponse) => {
  const asked =
    (typeof req.body?.text === 'string' && req.body.text.trim()) ||
    (req.query.tz as string) ||
    ''
  const lng = SUPPORTED_LOCALES.includes(req.query.lng as string)
    ? (req.query.lng as string)
    : 'pcm'
  const messages = getMessages(lng)

  // Like the page: an unknown timezone still gets an answer, for UTC, with
  // a note saying so instead of quietly answering for somewhere else.
  const known = !asked || Time.zoneExists(asked)
  const timezone = known && asked ? asked : Time.DEFAULT_TIMEZONE
  const time = new Time(timezone)
  const note = known
    ? ''
    : messages['tz_unknown']
        // Functions, so a "$" in what was typed is kept as typed.
        .replace('{tz}', () => asked.slice(0, 64))
        .replace('{city}', () => timezone)

  const reasons = getLocalizedReasons(lng)
  const holiday = holidayFor(time, lng)
  const base = getBaseUrl(req)
  const thumb_url = `${base}/api/og?${new URLSearchParams({ lng, tz: timezone })}`

  res.status(200).json({
    // The note is for whoever typed the command, so only they see it.
    response_type: known ? 'in_channel' : 'ephemeral',
    attachments: [
      {
        text:
          (note ? `${note}\n` : '') +
          getRandom(dayHelper(time, reasons, holiday)),
        color: makeIDeployColorTheme(time, holiday),
        thumb_url,
        footer_icon: makeIDeployFavIcon(time, base, holiday),
        footer:
          messages['tagline'] +
          ` | ${timezone}` +
          (holiday ? ` | ${holiday.name}` : '')
      }
    ]
  })
}
