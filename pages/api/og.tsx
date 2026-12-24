import React from 'react'
import type { NextApiRequest, NextApiResponse } from 'next'
import { ImageResponse } from 'next/og'
import {
  dayRule,
  getBaseUrl,
  makeIDeploy,
  FESTIVE_GOLD,
  makeIDeployColorTheme,
  seasonShareLogo,
  makeIDeployFontTheme,
  stageFor,
  type Season
} from '../../helpers/constants'
import Time, { dayLabel, previewDateOf } from '../../helpers/time'
import { getMessages, SUPPORTED_LOCALES } from '../../helpers/locale'
import {
  pickReasonKey,
  pillName,
  RULE_REASON_KEYS
} from '../../helpers/reasons'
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

// The brand line and the place are General Sans. The stamp and the reason
// are Noto Sans: General Sans spaces capitals unevenly in this renderer
// (wide after Y and K: "DEPLOY  FOR"), and Noto also places the combining
// accents General Sans lacks (Yoruba's Ẹ́, Ọ̀).
const FACES = '"GeneralSans", "NotoSans", "NotoSansEthiopic"'
const TEXT_FACES = '"NotoSans", "NotoSansEthiopic"'

// The renderer can't lift those accents above capitals (they'd sit on the
// letters), so such text keeps its own case instead of going uppercase.
const caseFor = (text: string) =>
  (/[̀-ͯ]/.test(text.normalize('NFC')) ? 'none' : 'uppercase') as
    'uppercase' | 'none'

// A season's corner art for the card, as SVG: the page's own motifs (snow,
// stars, painted eggs, balloons on strings), kept still.
const EGG = 'M15 1C7 1 1 14 1 23.5a14 14 0 0 0 28 0C29 14 23 1 15 1z'
const BAND =
  'M2 20l4.3-3.5 4.4 3.5 4.3-3.5 4.3 3.5 4.4-3.5 4.3 3.5v5l-4.3-3.5-4.4 3.5-4.3-3.5-4.3 3.5-4.4-3.5L2 25z'
const BALLOON =
  'M13 0C5.8 0 0 6.3 0 14c0 9 7.6 17 13 17s13-8 13-17C26 6.3 20.2 0 13 0z'
const egg = (x: number, y: number, r: number, c: string) =>
  `<g transform='translate(${x} ${y}) rotate(${r} 15 19) scale(1.6)'><path d='${EGG}' fill='${c}'/><path d='${BAND}' fill='#fff' opacity='.85'/></g>`
const balloon = (x: number, y: number, c: string) =>
  `<g transform='translate(${x} ${y}) scale(1.6)'><path d='M13 34.5c-3 5 3 8 0 13s3 8 0 13' fill='none' stroke='#fff' stroke-width='1.2' opacity='.6'/><path d='${BALLOON}' fill='${c}'/><path d='M10.5 31h5L13 34.5z' fill='${c}'/></g>`
const dot = (x: number, y: number, r: number, c: string) =>
  `<circle cx='${x}' cy='${y}' r='${r}' fill='${c}'/>`
const SEASON_ART: Record<Season, string> = {
  christmas: [
    [30, 40, 6],
    [90, 100, 4],
    [150, 30, 5],
    [60, 150, 7],
    [190, 120, 3],
    [130, 170, 5],
    [220, 60, 4]
  ]
    .map(([x, y, r]) => dot(x, y, r, '#fff'))
    .join(''),
  newyear: [
    [30, 60, 5, '#f4c95d'],
    [80, 140, 3, '#fff'],
    [140, 40, 4, '#f4c95d'],
    [190, 120, 6, '#f4c95d'],
    [110, 100, 3, '#fff'],
    [220, 170, 4, '#fff']
  ]
    .map(([x, y, r, c]) =>
      dot(x as number, y as number, r as number, c as string)
    )
    .join(''),
  easter:
    egg(20, 90, -14, '#f06292') +
    egg(90, 110, 10, '#ffca28') +
    egg(160, 85, -6, '#4fc3f7'),
  birthday:
    balloon(20, 40, '#f06292') +
    balloon(90, 20, '#ffca28') +
    balloon(160, 50, '#4fc3f7')
}
const seasonArt = (season: Season, flip: boolean) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='200'><g${
      flip ? " transform='translate(260 0) scale(-1 1)'" : ''
    }>${SEASON_ART[season]}</g></svg>`
  ).toString('base64')}`

// "Africa/Lagos" -> "Lagos"
const placeName = (timezone: string) =>
  timezone.split('/').pop()!.replace(/_/g, ' ')

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const origin = getBaseUrl(req)
  const queryTz = first(req.query.tz)
  // A preview day, checked as the page checks it.
  const queryDate = previewDateOf(first(req.query.date))
  const queryLng = first(req.query.lng)
  const at = sharedMoment(first(req.query.at))

  // Started now, awaited with the season's logo below.
  const fonts = Promise.all([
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
  const dayName = pillName(rule, time, holiday?.name, t)
  const stampText = (
    dayName ?? t(deploy ? 'verdict_yes' : 'verdict_no')
  ).normalize('NFC')
  // A no-break space keeps the closing emoji with its last word, so it never
  // ends up alone on the last line. The zero-width no-break space after it
  // splits the emoji off for the renderer, which would draw a box otherwise.
  // Opening emoji ("🎶🎵 Shine...") cover the plain space after them
  // ("🎶🎵SHINE"), so that one space becomes a wider en space. Mid-sentence
  // emoji keep plain spaces, which they don't cover.
  const reasonText = t(reasonKey)
    .normalize('NFC')
    .replace(
      new RegExp(' (?=\\p{Extended_Pictographic}\\S*$)', 'u'),
      '\u00a0\ufeff'
    )
    .replace(
      new RegExp('^((?:\\p{Extended_Pictographic}[\\uFE0F\\u200D]*)+) ', 'u'),
      '$1\u2002'
    )
  const ink = makeIDeployFontTheme(time)
  const stage = makeIDeployColorTheme(time, holiday)
  // A season (see seasonFor) swaps the dots for its logo and the white pill
  // for gold. The logo is fetched here and passed as data, like the fonts:
  // the renderer refuses to fetch from a private address such as localhost.
  const [season, answer] = stageFor(time, holiday).split('-') as [
    Season | 'yes' | 'no',
    string | undefined
  ]
  const festive = !!answer
  // If the logo can't be had, the card keeps its everyday dots.
  const logo = festive
    ? fetch(seasonShareLogo(time, origin, holiday))
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((png) =>
          png
            ? `data:image/png;base64,${Buffer.from(new Uint8Array(png)).toString('base64')}`
            : null
        )
        .catch(() => null)
    : null
  const [[generalSansData, notoSansData, notoSansEthiopicData], face] =
    await Promise.all([fonts, logo])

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
        {face ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={face} width={80} height={80} alt="" />
        ) : (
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
        )}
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
          flexDirection: 'column',
          alignItems: 'flex-end',
          fontSize: 24,
          fontWeight: 700,
          color: ink,
          fontFamily: FACES
        }}
      >
        {placeName(timezone)}
        {/* A preview card says which day it shows. */}
        {queryDate && (
          <span
            style={{
              fontSize: 20,
              fontWeight: 400,
              marginTop: 6,
              fontFamily: TEXT_FACES
            }}
          >
            {dayLabel(queryDate, t)}
          </span>
        )}
      </div>
      {festive &&
        [false, true].map((flip) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={String(flip)}
            src={seasonArt(season as Season, flip)}
            width={260}
            height={200}
            alt=""
            style={{
              position: 'absolute',
              bottom: 0,
              ...(flip ? { right: 0 } : { left: 0 })
            }}
          />
        ))}
      {/* The stamp, as on the page: ink (gold on the festive days) pill
          lettered in the stage colour. */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '10px 28px 8px',
          borderRadius: dayName ? 20 : 999,
          backgroundColor: festive ? FESTIVE_GOLD : ink,
          color: stage,
          fontSize: 30,
          fontWeight: 700,
          // No letter-spacing: the renderer would pull Yoruba's combining
          // tone marks (BẸ́Ẹ̀NI) off their letters.
          textTransform: caseFor(stampText),
          fontFamily: TEXT_FACES,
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
          fontFamily: TEXT_FACES,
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
