import api from '../pages/api'
import slack from '../pages/api/slack'
import { RULE_REASON_KEYS } from '../helpers/reasons'

// A minimal req/res pair for the API handlers.
const call = async (
  handler: (req: any, res: any) => unknown,
  query: Record<string, string>,
  { headers = {}, body }: { headers?: Record<string, string>; body?: any } = {}
) => {
  let status = 200
  let json: any
  const res: any = {
    setHeader: () => res,
    status: (code: number) => ((status = code), res),
    json: (data: any) => ((json = data), res),
    end: () => res
  }
  await handler({ method: 'GET', query, headers, body }, res)
  return { status, json }
}

// Saturday 28 Nov 2026: a weekend everywhere that rests on Saturday.
const SATURDAY = '2026-11-28'

describe('/api', () => {
  it('answers for the tz asked for', async () => {
    const { json } = await call(api, { tz: 'Asia/Tokyo' })
    expect(json.timezone).toBe('Asia/Tokyo')
    expect(json.timezoneSource).toBe('query')
  })

  it("without tz, answers for the caller's IP timezone", async () => {
    const { json } = await call(
      api,
      {},
      { headers: { 'x-vercel-ip-timezone': 'Africa/Lagos' } }
    )
    expect(json.timezone).toBe('Africa/Lagos')
    expect(json.timezoneSource).toBe('ip')
  })

  it('falls back to UTC with no tz and no IP timezone', async () => {
    const { json } = await call(api, {})
    expect(json.timezone).toBe('UTC')
    expect(json.timezoneSource).toBe('default')
  })

  it('rejects a tz that is not a timezone', async () => {
    const { status, json } = await call(api, { tz: 'Mars/Base' })
    expect(status).toBe(400)
    expect(json.error.message).toContain('Mars/Base')
  })

  it('returns the reason asked for with r when it fits the day', async () => {
    const r = RULE_REASON_KEYS.weekend[3]
    const { json } = await call(api, {
      tz: 'Africa/Lagos',
      date: SATURDAY,
      r,
      lng: 'sw'
    })
    expect(json.reason).toBe(r)
    expect(json.makeideploy).toBe(false)
    expect(json.verdict).toBe('Hapana')
  })

  it('ignores an r that does not fit the day', async () => {
    const r = RULE_REASON_KEYS.deploy[0]
    const { json } = await call(api, {
      tz: 'Africa/Lagos',
      date: SATURDAY,
      r
    })
    expect(RULE_REASON_KEYS.weekend).toContain(json.reason)
    expect(typeof json.message).toBe('string')
  })
})

describe('/api/slack', () => {
  it('answers in the channel for a known timezone', async () => {
    const { json } = await call(slack, {}, { body: { text: 'Africa/Lagos' } })
    expect(json.response_type).toBe('in_channel')
    expect(json.attachments[0].footer).toContain('Africa/Lagos')
    expect(json.attachments[0].thumb_url).toContain('tz=Africa%2FLagos')
  })

  it('answers for UTC, with a note, for an unknown timezone', async () => {
    const { json } = await call(slack, {}, { body: { text: 'Mars/$&Base' } })
    expect(json.response_type).toBe('ephemeral')
    expect(json.attachments[0].text).toContain('We no sabi “Mars/$&Base”')
    expect(json.attachments[0].footer).toContain('UTC')
  })
})
