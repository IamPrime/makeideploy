// index.tsx
import React, { useState } from 'react'
import { GetServerSideProps } from 'next'
import Head from 'next/head'
import {
  makeIDeploy,
  makeIDeployFavIcon,
  getBaseUrl,
  dayRule,
  STAGE_COLORS,
  Holiday
} from '../helpers/constants'
import Time, { resolveTimezone, TzSource } from '../helpers/time'
import Widget from '../component/widget'
import Footer from '../component/footer'
import { I18nContext } from './_app'
import Router from 'next/router'
import { pickReasonKey, RULE_REASON_KEYS } from '../helpers/reasons'
import {
  DEFAULT_LOCALE,
  getMessages,
  resolveLocale,
  SUPPORTED_LOCALES
} from '../helpers/locale'
import { holidayFor } from '../helpers/holidays'

// Today's holiday with its name in every language, so a language switch on
// the page renames it without asking the server again.
type PageHoliday = Omit<Holiday, 'name'> & { names: Record<string, string> }

interface IPage {
  tz: string
  // Where tz came from; 'default' means the server couldn't tell (see
  // resolveTimezone), so the page adopts the browser's zone after load.
  tzSource: TzSource
  // A ?tz= that isn't a timezone, to say so instead of quietly replacing it.
  unknownTz: string | null
  now: { timezone: string; customDate: string }
  initialReasonKey: string
  origin: string
  holiday: PageHoliday | null
  // From a Share link: the moment and reason the sharer saw, for the preview.
  shared: { at: number; r: string } | null
}

const Page: React.FC<IPage> = ({
  tz,
  tzSource,
  unknownTz,
  now: initialNow,
  initialReasonKey,
  origin,
  holiday: serverHoliday,
  shared
}) => {
  const [timezone, setTimezone] = useState<string>(tz)
  const [now, setNow] = useState<any>(
    new Time(initialNow.timezone, initialNow.customDate)
  )
  // The reason is stored as a locale key, not text: the server's pick stays
  // on screen after load, and a language switch translates the same reason.
  const [reasonKey, setReasonKey] = useState<string>(initialReasonKey)

  // Stays up through the automatic switch below, and goes once the visitor
  // picks a zone themselves.
  const [unknownZone, setUnknownZone] = useState<string | null>(unknownTz)

  const changeTimezone = (
    newTimezone: string,
    { automatic = false }: { automatic?: boolean } = {}
  ) => {
    if (!Time.zoneExists(newTimezone)) {
      return
    }
    if (!automatic) setUnknownZone(null)

    let newUrl = new URL(window.location.toString())
    newUrl.searchParams.set('tz', newTimezone)
    // A shared moment belongs to the timezone it was shared from.
    newUrl.searchParams.delete('at')
    newUrl.searchParams.delete('r')
    // The automatic switch replaces the history entry, so Back doesn't
    // return to a UTC answer the visitor never asked for.
    if (automatic) {
      Router.replace(newUrl.pathname + newUrl.search)
    } else {
      Router.push(newUrl.pathname + newUrl.search)
    }

    setTimezone(newTimezone)
    setNow(new Time(newTimezone))
  }

  // No ?tz= and no zone from the host: answer for the browser's own zone.
  React.useEffect(() => {
    if (tzSource !== 'default') return
    try {
      const own = Intl.DateTimeFormat().resolvedOptions().timeZone
      // Browser-only, so it can't happen before the first render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (own && own !== tz) changeTimezone(own, { automatic: true })
    } catch (e) {}
    // Once, on the first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { t, locale } = React.useContext(I18nContext)

  // The server works out holidays for the timezone it was asked about. Right
  // after a timezone change the page is ahead of the server, so ignore the
  // old zone's holiday until the new one arrives.
  const holiday: Holiday | null =
    serverHoliday && tz === timezone
      ? {
          name:
            serverHoliday.names[locale] || serverHoliday.names[DEFAULT_LOCALE],
          dayOff: serverHoliday.dayOff,
          country: serverHoliday.country
        }
      : null
  const dayOff = !!holiday?.dayOff

  const rule = dayRule(now, holiday)

  const pickNewReason = React.useCallback(() => {
    setReasonKey((current) =>
      pickReasonKey(dayRule(now, dayOff ? holiday : null), current)
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, dayOff])

  // A new timezone can change the rule, so pick a fitting reason then.
  // Skip the first run: the server's reason is already right.
  const isFirstTime = React.useRef(true)
  React.useEffect(() => {
    if (isFirstTime.current) {
      isFirstTime.current = false
      return
    }
    pickNewReason()
  }, [now, pickNewReason])

  const deploy = makeIDeploy(now, undefined, holiday)

  const ogParams = new URLSearchParams({ lng: locale, tz })
  if (shared) {
    ogParams.set('at', String(shared.at))
    ogParams.set('r', shared.r)
  }
  const ogImage = `${origin}/api/og?${ogParams}`

  return (
    <>
      <Head>
        {/* In the page's language, so a shared ?lng= link previews in it too. */}
        <title>{t('title')}</title>
        <meta key="og:title" property="og:title" content={t('title')} />
        <meta key="twitter:title" name="twitter:title" content={t('title')} />
        <meta key="itemprop-name" itemProp="name" content={t('title')} />
        <meta key="description" name="description" content={t('description')} />
        <meta
          key="og:description"
          property="og:description"
          content={t('description')}
        />
        <meta
          key="twitter:description"
          name="twitter:description"
          content={t('description')}
        />
        <meta
          key="itemprop-description"
          itemProp="description"
          content={t('description')}
        />
        <link
          rel="icon"
          type="image/png"
          href={makeIDeployFavIcon(now, '', holiday)}
          sizes="32x32"
        />
        {/* The preview shows the sharer's moment: their timezone, language
            and, from a Share link, the instant and reason they saw. */}
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:image" content={ogImage} />
        {/* Browser chrome takes the stage colour: green on a yes day, red on
            a no day, deeper in a dark system theme. Distinct keys: next/head
            otherwise keeps only one meta per name. */}
        <meta
          key="theme-color-light"
          name="theme-color"
          media="(prefers-color-scheme: light)"
          content={STAGE_COLORS[deploy ? 'yes' : 'no'].light}
        />
        <meta
          key="theme-color-dark"
          name="theme-color"
          media="(prefers-color-scheme: dark)"
          content={STAGE_COLORS[deploy ? 'yes' : 'no'].dark}
        />
      </Head>
      <div className={`wrapper ${deploy ? 'stage-yes' : 'stage-no'}`}>
        <Widget
          key={now.timezone}
          reason={t(reasonKey)}
          reasonKey={reasonKey}
          now={now}
          deploy={deploy}
          rule={rule}
          holiday={holiday}
          timezone={timezone}
          unknownZone={unknownZone}
          onUseTimezone={changeTimezone}
          onNewReason={pickNewReason}
        />
        <Footer timezone={timezone} changeTimezone={changeTimezone} />
      </div>
    </>
  )
}

// `at` (ms since 1970) and `r` (a reason key) from a Share link. Only shaped
// here; /api/og checks the moment's range and that the reason fits.
const sharedFrom = (query: Record<string, string | string[] | undefined>) => {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v
  const at = Number(one(query.at))
  const r = one(query.r)
  return Number.isFinite(at) && at > 0 && r && /^reason_[a-z0-9_]+$/.test(r)
    ? { at, r }
    : null
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v
  const { timezone, tzSource, unknownTz } = resolveTimezone(
    one(context.query.tz),
    one(context.req.headers['x-vercel-ip-timezone'])
  )

  const time = Time.validOrNull(timezone)

  // Naijá is always in the bundle. Any other active language travels with
  // the page; the rest load on demand if the visitor switches (see _app).
  const locale = resolveLocale({
    query: context.query,
    cookies: context.req.cookies
  })
  context.res.setHeader('Vary', 'Cookie, X-Vercel-IP-Timezone')

  const today = holidayFor(time, locale)
  const holiday: PageHoliday | null = today
    ? {
        dayOff: today.dayOff,
        country: today.country,
        names: Object.fromEntries(
          SUPPORTED_LOCALES.map((l) => [l, holidayFor(time, l)!.name])
        )
      }
    : null

  // A Share link opens on the reason the sharer saw, so the page matches its
  // preview, as long as that reason still fits today's rule.
  const shared = sharedFrom(context.query)
  const rule = time ? dayRule(time, today) : 'deploy'
  const initialReasonKey =
    shared && RULE_REASON_KEYS[rule].includes(shared.r)
      ? shared.r
      : pickReasonKey(rule)

  return {
    props: {
      locale,
      messages: locale === DEFAULT_LOCALE ? null : getMessages(locale),
      tz: timezone,
      tzSource,
      unknownTz,
      now: time ? time.toObject() : null,
      holiday,
      shared,
      initialReasonKey,
      // Resolved from the request, so it is right on any port or domain.
      origin: getBaseUrl(context.req)
    }
  }
}

export default Page
