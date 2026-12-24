import React from 'react'
import { I18nContext } from '../pages/_app'

interface IShare {
  verdict: string
  reason: string
  reasonKey: string
  timezone: string
  // A ?date= preview: the link shares that day, not this moment.
  date: string | null
}

// A quiet round button pinned to the bottom-right corner. It shares the
// verdict the visitor is looking at, in their language: the native share
// sheet where the browser has one, otherwise the link goes on the clipboard
// with a short visible confirmation.
//
// Icon-only is WCAG-conformant here: the button has a translated accessible
// name (1.1.1, 4.1.2), the icon is drawn in the page's text colour (1.4.11),
// and the target is 48px (2.5.8). The title gives sighted mouse users the
// same name on hover.
const Share = ({ verdict, reason, reasonKey, timezone, date }: IShare) => {
  const { t, locale } = React.useContext(I18nContext)
  // What the bubble says: the link was copied, or copying failed and here's
  // a post to share instead (kept up longer, since it holds a link to tap).
  const [status, setStatus] = React.useState<
    { kind: 'copied' } | { kind: 'failed'; postUrl: string } | null
  >(null)

  React.useEffect(() => {
    if (!status) return
    const timer = window.setTimeout(
      () => setStatus(null),
      status.kind === 'failed' ? 8000 : 2500
    )
    return () => window.clearTimeout(timer)
  }, [status])

  // The share panel can take a second or two to appear (on Windows it is a
  // separate app starting up). Until it does, a ring spins on the button;
  // the page losing focus to the panel stops it. Until the share ends the
  // button is dimmed and ignores clicks: the browser rejects a second share
  // while one is open, which used to fall through to copying the link.
  const sharing = React.useRef(false)
  const [blocked, setBlocked] = React.useState(false)
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    if (!busy) return
    const opened = () => setBusy(false)
    window.addEventListener('blur', opened)
    return () => window.removeEventListener('blur', opened)
  }, [busy])

  const onShare = async () => {
    // `at` and `r` freeze the preview image on this moment and this reason;
    // whoever opens the link still sees the live answer for the timezone. A
    // previewed day travels too, so the link and its card show that day.
    const when = `${date ? `date=${date}&` : ''}at=${Date.now()}`
    const url = `${window.location.origin}/?lng=${encodeURIComponent(
      locale
    )}&tz=${encodeURIComponent(timezone)}&${when}&r=${encodeURIComponent(reasonKey)}`
    const text = `${t('tagline')} ${verdict}. ${reason}`

    if (typeof navigator.share === 'function') {
      if (sharing.current) return
      sharing.current = true
      setBlocked(true)
      setBusy(true)
      try {
        await navigator.share({ title: t('title'), text, url })
        return
      } catch (error) {
        // The visitor closed the sheet: nothing to do.
        if ((error as DOMException)?.name === 'AbortError') return
        // Any other failure falls through to copying the link.
      } finally {
        sharing.current = false
        setBlocked(false)
        setBusy(false)
      }
    }

    try {
      await navigator.clipboard.writeText(`${text} ${url}`)
      setStatus({ kind: 'copied' })
    } catch (error) {
      // No clipboard access (insecure context, permissions): say so, and
      // offer a prefilled post so sharing still works.
      setStatus({
        kind: 'failed',
        postUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          text
        )}&url=${encodeURIComponent(url)}`
      })
    }
  }

  const label = t('share_action')

  return (
    <div className="share-dock">
      {/* Always rendered so screen readers announce the change. */}
      <span
        className={
          status
            ? `share-toast is-visible${status.kind === 'failed' ? ' is-failed' : ''}`
            : 'share-toast'
        }
        role="status"
      >
        {/* Heard, not seen: the spinning ring is the visible cue. */}
        {!status && busy && t('share_opening')}
        {status?.kind === 'copied' && t('share_copied')}
        {status?.kind === 'failed' && (
          <>
            {t('share_failed')}{' '}
            <a href={status.postUrl} target="_blank" rel="noopener noreferrer">
              {t('share_post')}
            </a>
          </>
        )}
      </span>
      <button
        type="button"
        className="share-fab"
        onClick={onShare}
        aria-busy={busy}
        aria-disabled={blocked}
        aria-label={label}
        title={label}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
        </svg>
      </button>
    </div>
  )
}

export default Share
