import React from 'react'
import type { NextApiRequest, NextApiResponse } from 'next'
import { ImageResponse } from 'next/og'
import {
  dayRule,
  getBaseUrl,
  makeIDeploy,
  makeIDeployColorTheme,
  makeIDeployFontTheme
} from '../../helpers/constants'
import Time from '../../helpers/time'
import { getMessages, SUPPORTED_LOCALES } from '../../helpers/locale'
import { pickReasonKey, RULE_REASON_KEYS } from '../../helpers/reasons'
import { holidayFor } from '../../helpers/holidays'

// The share image. It shows what the person sharing saw: their timezone,
// language, answer (or holiday) and reason, at the moment they pressed
// Share. The share link carries that moment (`at`, ms since 1970) and the
// reason (`r`); without them the image shows the answer right now.
//
// Node runtime: the holiday engine is too heavy for the edge.

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v

// A shared moment from the last year (or a minute ahead, for clock skew).
const sharedMoment = (value: string | undefined) => {
  const ms = Number(value)
  const now = Date.now()
  return Number.isFinite(ms) && ms > now - 366 * 864e5 && ms < now + 6e4
    ? ms
    : null
}

// General Sans has no combining accents, so text that still has some after
// composing (Yoruba's Ẹ́, Ọ̀) is set in Noto Sans, which places them.
const FACES = '"GeneralSans", "NotoSans", "NotoSansEthiopic"'
const faceFor = (text: string) =>
  /[̀-ͯ]/.test(text.normalize('NFC')) ? '"NotoSans", "NotoSansEthiopic"' : FACES

// The renderer can't lift those accents above capitals (they'd sit on the
// letters), so such text keeps its own case instead of going uppercase.
const caseFor = (text: string) =>
  (faceFor(text) === FACES ? 'uppercase' : 'none') as 'uppercase' | 'none'

// "Africa/Lagos" -> "Lagos"
const placeName = (timezone: string) =>
  timezone.split('/').pop()!.replace(/_/g, ' ')

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const origin = getBaseUrl(req)
  const queryTz = first(req.query.tz)
  const queryDate = first(req.query.date)
  const queryLng = first(req.query.lng)
  const at = sharedMoment(first(req.query.at))

  const [generalSansData, notoSansData, notoSansEthiopicData] =
    await Promise.all([
      fetch(new URL('/fonts/GeneralSans-Bold.otf', origin)).then((r) =>
        r.arrayBuffer()
      ),
      fetch(new URL('/fonts/NotoSans-Bold.ttf', origin)).then((r) =>
        r.arrayBuffer()
      ),
      fetch(new URL('/fonts/NotoSansEthiopic-Bold.ttf', origin)).then((r) =>
        r.arrayBuffer()
      )
    ])
  const lng =
    queryLng && SUPPORTED_LOCALES.includes(queryLng) ? queryLng : 'pcm'
  const messages = getMessages(lng)
  const t = (key: string) => messages[key] || key
  const timezone =
    queryTz && Time.zoneExists(queryTz) ? queryTz : Time.DEFAULT_TIMEZONE
  const time = queryDate
    ? new Time(timezone, queryDate)
    : at
      ? Time.at(timezone, at)
      : new Time(timezone)

  const holiday = holidayFor(time, lng)
  const rule = dayRule(time, holiday)
  const deploy = makeIDeploy(time, undefined, holiday)
  // The sharer's reason if it fits the answer at that moment, else a fresh one.
  const askedReason = first(req.query.r)
  const reasonKey =
    askedReason && RULE_REASON_KEYS[rule].includes(askedReason)
      ? askedReason
      : pickReasonKey(rule)
  // Same stamp as the page: the holiday's (or Christmas's) name with a tick
  // or cross, else YES/NO.
  const dayName = holiday
    ? holiday.name
    : rule === 'christmas' || rule === 'newyear'
      ? t(`rule_${rule}`)
      : null
  const stampText = (
    dayName ?? t(deploy ? 'verdict_yes' : 'verdict_no')
  ).normalize('NFC')
  const reasonText = t(reasonKey).normalize('NFC')
  const ink = makeIDeployFontTheme(time)
  const stage = makeIDeployColorTheme(time, holiday)

  const imageResponse = new ImageResponse(
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        backgroundColor: stage
      }}
    >
      <div
        style={{
          left: 42,
          top: 42,
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          fill: 'red',
          fontWeight: 300
        }}
      >
        <svg
          xmlnsXlink="http://www.w3.org/1999/xlink"
          width={80}
          height={80}
          viewBox="0 -70 670 670"
        >
          <path
            fill={ink}
            d="M329.84 300.16c0 8.969-7.27 16.238-16.238 16.238s-16.242-7.27-16.242-16.238 7.273-16.238 16.242-16.238 16.238 7.27 16.238 16.238M399.28 300.16c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M366.24 238c0 8.969-7.27 16.238-16.238 16.238s-16.238-7.27-16.238-16.238 7.27-16.238 16.238-16.238 16.238 7.27 16.238 16.238M324.8 183.68c0 8.969-7.273 16.242-16.242 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M408.24 184.8c0 8.969-7.27 16.238-16.238 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.238 7.273 16.238 16.242M462.56 240.24c0 8.973-7.27 16.242-16.238 16.242s-16.242-7.27-16.242-16.242c0-8.969 7.273-16.238 16.242-16.238s16.238 7.27 16.238 16.238M269.92 240.24c0 8.973-7.273 16.242-16.242 16.242s-16.238-7.27-16.238-16.242c0-8.969 7.27-16.238 16.238-16.238s16.242 7.27 16.242 16.238M462 319.76c0-8.96-7.281-16.238-16.238-15.68-8.96 0-15.68 7.281-15.68 16.238 0 8.96 7.281 15.68 16.238 15.68 8.96 0 16.238-7.281 15.68-16.238zM408.24 376.32c0 8.969-7.27 16.238-16.238 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.238 7.273 16.238 16.242M324.8 376.32c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.242 7.273 16.242 16.242M269.92 319.76c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238c0-8.973 7.27-16.242 16.238-16.242s16.242 7.27 16.242 16.242M286.72 133.84c0 8.969-7.27 16.238-16.238 16.238s-16.242-7.27-16.242-16.238 7.273-16.238 16.242-16.238 16.238 7.27 16.238 16.238M226.24 187.04c0 8.969-7.27 16.242-16.238 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.238 7.27 16.238 16.238M199.36 260.96c0 8.969-7.27 16.238-16.238 16.238s-16.242-7.27-16.242-16.238 7.273-16.242 16.242-16.242 16.238 7.273 16.238 16.242M208.88 342.16c0 8.969-7.27 16.238-16.238 16.238s-16.242-7.27-16.242-16.238 7.273-16.238 16.242-16.238 16.238 7.27 16.238 16.238M254.24 408.8c0 8.969-7.27 16.238-16.238 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.238 7.273 16.238 16.242M324.8 445.76c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238c0-8.973 7.27-16.242 16.238-16.242s16.242 7.27 16.242 16.242M408.24 445.76c0 8.969-7.27 16.238-16.238 16.238s-16.238-7.27-16.238-16.238c0-8.973 7.27-16.242 16.238-16.242s16.238 7.27 16.238 16.242M478.24 408.8c0 8.969-7.27 16.238-16.238 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.238 7.273 16.238 16.242M523.04 342.16c0 8.969-7.27 16.238-16.238 16.238s-16.242-7.27-16.242-16.238 7.273-16.238 16.242-16.238 16.238 7.27 16.238 16.238M533.12 260.96c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.242 7.273 16.242 16.242M504 187.04c0 8.969-7.27 16.242-16.238 16.242-8.973 0-16.242-7.273-16.242-16.242s7.27-16.238 16.242-16.238c8.969 0 16.238 7.27 16.238 16.238M444.64 133.84c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M366.24 114.24c0 8.973-7.27 16.242-16.238 16.242s-16.238-7.27-16.238-16.242c0-8.969 7.27-16.238 16.238-16.238s16.238 7.27 16.238 16.238M248.64 76.719c0 8.969-7.273 16.242-16.242 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M185.92 127.68c0 8.969-7.273 16.242-16.242 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M143.36 198.24c0 8.973-7.27 16.242-16.238 16.242s-16.242-7.27-16.242-16.242c0-8.969 7.273-16.238 16.242-16.238s16.238 7.27 16.238 16.238M130.48 280c0 8.969-7.27 16.238-16.242 16.238-8.969 0-16.238-7.27-16.238-16.238s7.27-16.238 16.238-16.238c8.973 0 16.242 7.27 16.242 16.238M143.36 360.08c0 8.973-7.27 16.242-16.238 16.242s-16.242-7.27-16.242-16.242c0-8.969 7.273-16.238 16.242-16.238s16.238 7.27 16.238 16.238M185.92 432.32c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.242 7.273 16.242 16.242M248.64 485.52c0 8.969-7.273 16.242-16.242 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M324.8 512.4c0 8.969-7.273 16.242-16.242 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M408.24 512.4c0 8.969-7.27 16.242-16.238 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.238 7.27 16.238 16.238M484.96 483.28c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.242 7.273 16.242 16.242M546.56 432.32c0 8.969-7.27 16.238-16.238 16.238s-16.242-7.27-16.242-16.238 7.273-16.242 16.242-16.242 16.238 7.273 16.238 16.242M588.56 360.08c0 8.973-7.27 16.242-16.238 16.242s-16.242-7.27-16.242-16.242c0-8.969 7.273-16.238 16.242-16.238s16.238 7.27 16.238 16.238M602 280c0 8.969-7.27 16.238-16.238 16.238-8.973 0-16.242-7.27-16.242-16.238s7.27-16.238 16.242-16.238c8.969 0 16.238 7.27 16.238 16.238M588.56 199.92c0 8.969-7.27 16.238-16.238 16.238s-16.242-7.27-16.242-16.238c0-8.973 7.273-16.242 16.242-16.242s16.238 7.27 16.238 16.242M546.56 127.68c0 8.969-7.27 16.242-16.238 16.242s-16.242-7.273-16.242-16.242 7.273-16.238 16.242-16.238 16.238 7.27 16.238 16.238M484.96 76.719c0 8.969-7.273 16.242-16.242 16.242s-16.238-7.273-16.238-16.242 7.27-16.238 16.238-16.238 16.242 7.27 16.242 16.238M408.24 47.602c0 8.969-7.27 16.238-16.238 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242 16.238 7.273 16.238 16.242M324.8 47.602c0 8.969-7.273 16.238-16.242 16.238s-16.238-7.27-16.238-16.238 7.27-16.242 16.238-16.242S324.8 38.633 324.8 47.602"
          ></path>
          <use x="70" y="644" xlinkHref="#w"></use>
          <use x="90.551" y="644" xlinkHref="#b"></use>
          <use x="104.359" y="644" xlinkHref="#a"></use>
          <use x="123.348" y="644" xlinkHref="#f"></use>
          <use x="142.242" y="644" xlinkHref="#c"></use>
          <use x="155.629" y="644" xlinkHref="#a"></use>
          <use x="174.617" y="644" xlinkHref="#l"></use>
          <use x="204.41" y="644" xlinkHref="#k"></use>
          <use x="224.453" y="644" xlinkHref="#j"></use>
          <use x="252.453" y="644" xlinkHref="#a"></use>
          <use x="271.441" y="644" xlinkHref="#e"></use>
          <use x="300.617" y="644" xlinkHref="#i"></use>
          <use x="310.215" y="644" xlinkHref="#v"></use>
          <use x="319.813" y="644" xlinkHref="#a"></use>
          <use x="338.805" y="644" xlinkHref="#u"></use>
          <use x="358.844" y="644" xlinkHref="#b"></use>
          <use x="372.656" y="644" xlinkHref="#f"></use>
          <use x="391.547" y="644" xlinkHref="#t"></use>
          <use x="411.594" y="644" xlinkHref="#h"></use>
          <use x="431.523" y="644" xlinkHref="#i"></use>
          <use x="441.125" y="644" xlinkHref="#g"></use>
          <use x="457.719" y="644" xlinkHref="#s"></use>
          <use x="70" y="672" xlinkHref="#r"></use>
          <use x="82.184" y="672" xlinkHref="#b"></use>
          <use x="95.992" y="672" xlinkHref="#d"></use>
          <use x="115.227" y="672" xlinkHref="#e"></use>
          <use x="154.152" y="672" xlinkHref="#c"></use>
          <use x="167.535" y="672" xlinkHref="#h"></use>
          <use x="187.469" y="672" xlinkHref="#a"></use>
          <use x="216.207" y="672" xlinkHref="#q"></use>
          <use x="239.641" y="672" xlinkHref="#d"></use>
          <use x="258.879" y="672" xlinkHref="#p"></use>
          <use x="278.813" y="672" xlinkHref="#o"></use>
          <use x="308.492" y="672" xlinkHref="#n"></use>
          <use x="329.016" y="672" xlinkHref="#b"></use>
          <use x="342.82" y="672" xlinkHref="#d"></use>
          <use x="362.059" y="672" xlinkHref="#m"></use>
          <use x="371.656" y="672" xlinkHref="#a"></use>
          <use x="390.648" y="672" xlinkHref="#g"></use>
          <use x="407.242" y="672" xlinkHref="#c"></use>
        </svg>
        <span
          style={{
            marginLeft: 8,
            fontSize: 20,
            fontWeight: 400,
            color: ink
          }}
        >
          makeideploy.today
        </span>
      </div>
      {/* Whose clock this answer is for. */}
      <div
        style={{
          position: 'absolute',
          right: 48,
          top: 66,
          display: 'flex',
          fontSize: 24,
          fontWeight: 700,
          color: ink,
          fontFamily: FACES
        }}
      >
        {placeName(timezone)}
      </div>
      {/* The stamp, as on the page: ink pill lettered in the stage colour. */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '10px 28px 8px',
          borderRadius: dayName ? 20 : 999,
          backgroundColor: ink,
          color: stage,
          fontSize: 30,
          fontWeight: 700,
          // No letter-spacing: the renderer would pull Yoruba's combining
          // tone marks (BẸ́Ẹ̀NI) off their letters.
          textTransform: caseFor(stampText),
          fontFamily: faceFor(stampText),
          maxWidth: 900,
          marginTop: 40
        }}
      >
        {dayName && (
          <svg
            width={26}
            height={26}
            viewBox="0 0 16 16"
            fill="none"
            stroke={stage}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ marginRight: 14 }}
          >
            <path d={deploy ? 'M3 8.5l3.2 3.2L13 4.8' : 'M4 4l8 8M12 4l-8 8'} />
          </svg>
        )}
        {stampText}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          padding: '20px 50px',
          margin: '12px 42px 0',
          fontSize: 70,
          fontWeight: 700,
          color: ink,
          width: 'auto',
          maxWidth: '85%',
          textAlign: 'center',
          fontFamily: faceFor(reasonText),
          lineHeight: 1.2,
          textTransform: caseFor(reasonText)
        }}
      >
        {reasonText}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'GeneralSans',
          data: generalSansData,
          weight: 700,
          style: 'normal'
        },
        { name: 'NotoSans', data: notoSansData, weight: 700, style: 'normal' },
        {
          name: 'NotoSansEthiopic',
          data: notoSansEthiopicData,
          weight: 400,
          style: 'normal'
        }
      ]
    }
  )

  const png = Buffer.from(await imageResponse.arrayBuffer())
  res.setHeader('Content-Type', 'image/png')
  // A shared moment never changes, so its image can be kept for good;
  // "right now" images go stale within minutes.
  res.setHeader(
    'Cache-Control',
    at || queryDate
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=300, s-maxage=300'
  )
  res.status(200).send(png)
}
