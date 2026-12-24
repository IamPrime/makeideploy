import React from 'react'
import Time, { dayLabel } from '../helpers/time'
import Share from './share'
import { DayRule, dayNameKey, pillName } from '../helpers/reasons'
import type { Holiday } from '../helpers/constants'
import {
  isDefaultWeekend,
  weekendFor,
  weekendInWeekOrder
} from '../helpers/weekends'

interface IWidget {
  now: Time
  reason: string
  reasonKey: string
  deploy: boolean
  rule: DayRule
  holiday: Holiday | null
  timezone: string
  // A ?tz= that isn't a timezone; the page says which zone it shows instead.
  unknownZone: string | null
  // A ?date= preview (YYYY-MM-DD), and a ?date= that isn't a day.
  previewDate: string | null
  unknownDate: string | null
  onUseTimezone: (timezone: string) => void
  onNewReason: () => void
}

import { I18nContext } from '../pages/_app'

// "Africa/Lagos" -> "Lagos", "America/Argentina/Buenos_Aires" -> "Buenos Aires"
const placeName = (timezone: string) =>
  timezone.split('/').pop()!.replace(/_/g, ' ')

// Two zones count as the same when their wall clocks agree right now, so
// aliases (UTC and Etc/UTC) don't trigger the cue.
const sameWallClock = (a: string, b: string) => {
  try {
    const at = (tz: string) =>
      new Date().toLocaleString('en-US', { timeZone: tz, hour12: false })
    return at(a) === at(b)
  } catch (e) {
    return true
  }
}

// "Fri–Sat", "Thu–Fri", "Fri, Sun": the zone's weekend in the page's
// language, from the locale's own day names (see dayLabel: the browser's
// would differ from the server's in some languages).
const weekendLabel = (weekend: number[], t: (key: string) => string) => {
  const name = (day: number) => t(`weekday_${day}`)
  const days = weekendInWeekOrder(weekend)
  const consecutive = days.length === 2 && (days[0] + 1) % 7 === days[1]
  return days.map(name).join(consecutive ? '–' : ', ')
}

// Characters a reader sees, so a Yorùbá tone mark or an emoji counts once.
const graphemes = (word: string): number => {
  const Segmenter = (Intl as any).Segmenter
  return Segmenter
    ? Array.from(
        new Segmenter(undefined, { granularity: 'grapheme' }).segment(word)
      ).length
    : Array.from(word).length
}

// The reason's longest word, in characters. The CSS sizes the reason so that
// word fits on one line: isiZulu, Kiswahili and Igbo build long words, and
// none of the seven languages has a browser hyphenation dictionary.
const longestWord = (text: string): number =>
  Math.max(1, ...text.split(/\s+/).map(graphemes))

// The dot between the why-line's parts; decoration, so screen readers skip it.
const whySep = (
  <span className="why-sep" aria-hidden="true">
    ·
  </span>
)

// Emoji (with their joiners and variation selectors) in a reason.
const EMOJI = new RegExp(
  '(\\p{Extended_Pictographic}(?:\\uFE0F|\\u200D\\p{Extended_Pictographic})*)',
  'u'
)

// Emoji sit a step smaller than the heavy capitals and on their baseline, so
// they read as part of the line rather than pasted on top of it.
const withEmoji = (text: string) =>
  text.split(EMOJI).map((part, i) =>
    i % 2 === 1 ? (
      <span className="reason-emoji" key={i}>
        {part}
      </span>
    ) : (
      part
    )
  )

const Widget = (props: IWidget) => {
  const { t, locale } = React.useContext(I18nContext)

  // Where the weekend isn't Saturday–Sunday, say so: it changes which days
  // are red.
  const weekend = weekendFor(props.timezone)
  const weekendNote = isDefaultWeekend(weekend)
    ? null
    : t('weekend_days', { days: weekendLabel(weekend, t) })

  // On a holiday the pill names the day instead of saying YES/NO, with a
  // tick or cross; the page stays green on a yes day. Screen readers hear
  // the answer first, since the name alone doesn't say it.
  const verdict = t(props.deploy ? 'verdict_yes' : 'verdict_no')
  // A day we name ourselves (Christmas Eve, Easter, ...) is decided by our
  // own rule, even where the country's data calls it an observance, so it
  // never says "no be holiday" beside a cross.
  const observance =
    !!props.holiday &&
    !props.holiday.dayOff &&
    !dayNameKey(props.rule, props.now)
  const dayName = pillName(props.rule, props.now, props.holiday?.name, t)

  // The visitor's own timezone, read after mount (the server can't know it).
  // It only decides whether to offer "Use <city> time"; the answer keeps
  // following the selected timezone until the visitor taps that.
  const [localZone, setLocalZone] = React.useState<string | null>(null)
  React.useEffect(() => {
    try {
      // Browser-only, read after mount so the first render matches the server.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocalZone(Intl.DateTimeFormat().resolvedOptions().timeZone || null)
    } catch (e) {}
  }, [])
  const offerLocalZone =
    !!localZone &&
    Time.zoneExists(localZone) &&
    !sameWallClock(localZone, props.timezone)

  const focusTimezonePicker = () => {
    const select = document.getElementById('timezone-select')
    if (!select) return
    select.scrollIntoView({ block: 'nearest' })
    select.focus()
  }

  React.useEffect(() => {
    const onSpacePress = (event: KeyboardEvent) => {
      if (event.key !== ' ' || event.repeat) return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      // Space on a focused control belongs to that control: it opens a
      // select, presses a button (the reload button handles its own click),
      // or follows a link. Only a page-level Space asks for a new reason.
      const target = event.target as HTMLElement | null
      if (
        target &&
        target.closest(
          'button, select, input, textarea, a, [contenteditable="true"]'
        )
      ) {
        return
      }
      event.preventDefault()
      props.onNewReason()
    }
    document.addEventListener('keydown', onSpacePress)
    return () => {
      document.removeEventListener('keydown', onSpacePress)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.onNewReason])

  return (
    <main className="item">
      <div className="question">
        {/* The heading carries the answer for screen readers, so jumping
            from heading to heading still lands on it; the stamp beside it
            is the same answer drawn, and hidden from them. */}
        <h1 className="tagline" suppressHydrationWarning>
          {t('tagline')}
          <span className="sr-only">
            {' '}
            {verdict}
            {dayName ? `: ${dayName}` : ''}
          </span>
        </h1>
        <p
          className={`verdict ${props.deploy ? 'verdict-yes' : 'verdict-no'}${
            dayName ? ' verdict-day' : ''
          }`}
          aria-hidden="true"
          suppressHydrationWarning
        >
          {dayName ? (
            <>
              {/* The name replaces YES/NO, so a drawn tick or cross carries
                  the answer for anyone who can't tell the green from the
                  red (WCAG 1.4.1). */}
              <svg
                className="verdict-mark"
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {props.deploy ? (
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                ) : (
                  <path d="M4 4l8 8M12 4l-8 8" />
                )}
              </svg>
              {dayName}
            </>
          ) : (
            verdict
          )}
        </p>
      </div>
      <h2
        id="text"
        className="reason"
        aria-live="polite"
        style={
          { '--longest': longestWord(props.reason) } as React.CSSProperties
        }
      >
        {withEmoji(props.reason)}
      </h2>
      {/* Why the answer is what it is, and for which timezone. The zone is a
          button to the picker; a second button offers the visitor's own
          zone when it differs. */}
      <p className="reason-why" suppressHydrationWarning>
        {/* A ?tz= the page doesn't know: say so, and which zone it shows
            instead, rather than quietly answering for another place. */}
        {props.unknownZone && (
          <span className="tz-unknown" role="status">
            {t('tz_unknown', {
              tz: props.unknownZone,
              city: placeName(props.timezone)
            })}
          </span>
        )}
        {/* A ?date= preview says which day it answers for, with the way
            back to today; a ?date= that isn't a day says so. */}
        {props.unknownDate && (
          <span className="tz-unknown" role="status">
            {t('date_unknown', { date: props.unknownDate })}
          </span>
        )}
        {props.previewDate && (
          <span className="date-preview">
            {t('date_preview', { date: dayLabel(props.previewDate, t) })}{' '}
            <a
              className="tz-link"
              href={`/?tz=${encodeURIComponent(props.timezone)}${
                locale === 'pcm' ? '' : `&lng=${encodeURIComponent(locale)}`
              }`}
            >
              {t('date_today')}
            </a>
          </span>
        )}
        {/* An observance (Valentine's Day, Tax Day, ...) isn't a day off, so
            it names the day instead of "Work day, before 4pm". If another
            rule is deciding (weekend, after 4pm), that stays beside it so a
            red page still says why. */}
        {observance && <span>{t('rule_observance')}</span>}
        {/* Each "·" travels with the part after it, so a wrapped line never
            ends on a dot. */}
        {!(observance && props.rule === 'deploy') && (
          <span className="why-part">
            {observance && whySep}
            {/* Easter's line names the day, as the pill does ("Na Good
                Friday"). */}
            <span>{t(`rule_${props.rule}`, { day: dayName ?? '' })}</span>
          </span>
        )}
        <span className="why-part">
          {whySep}
          <button
            type="button"
            className="tz-link"
            onClick={focusTimezonePicker}
            aria-label={`${t('timezone_label')}: ${placeName(props.timezone)}`}
          >
            {placeName(props.timezone)}
          </button>
        </span>
        {weekendNote && (
          <span className="why-part">
            {whySep}
            <span>{weekendNote}</span>
          </span>
        )}
        {offerLocalZone && (
          <button
            type="button"
            className="tz-use"
            onClick={() => props.onUseTimezone(localZone!)}
          >
            {t('tz_use', { city: placeName(localZone!) })}
          </button>
        )}
      </p>
      <div className="actions">
        <button
          type="button"
          id="reload"
          onClick={props.onNewReason}
          suppressHydrationWarning
        >
          <span className="hint-pointer">
            {t('press')}{' '}
            <span className="space-btn" suppressHydrationWarning>
              {t('space')}
            </span>{' '}
            {t('or')} {t('click')}
          </span>
          <span className="hint-touch">{t('tap_hint')}</span>
        </button>
        {/* Prime's birthday only: Ko-fi's own button, served from here so
            visitors' browsers don't contact Ko-fi until they click. */}
        {props.rule === 'birthday' && (
          <a
            className="kofi"
            href="https://ko-fi.com/iamprimus"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('kofi_label')}
          >
            {/* 4.7 KB and below the answer, never the page's largest paint,
                so next/image would add nothing. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/kofi.png" width={143} height={36} alt="" />
          </a>
        )}
      </div>
      <Share
        verdict={dayName ? `${verdict} (${dayName})` : verdict}
        reason={props.reason}
        reasonKey={props.reasonKey}
        timezone={props.now.timezone}
        date={props.previewDate}
      />
    </main>
  )
}

export default Widget
