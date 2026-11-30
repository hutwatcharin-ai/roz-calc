// lib/ad-clicks.ts
//
// What /go/ad/[id] records about a click (supabase/migrations/0011), and the
// bot test that decides whether the click reaches GA4 and the advertiser's
// report. Pure functions; the route and /admin/ads do the I/O.

/**
 * The fetcher's name when a user agent is not a person, else null.
 *
 * The ones that matter most are link previews: paste a /go/ad link into LINE,
 * Facebook or Discord and their servers open it to draw the card, which
 * counted as a click. Their in-app browsers are people, though, and must
 * still count: LINE's says "Line/13.x" and Facebook's "FBAN/FBAV", neither of
 * which matches below. LINE's preview fetcher calls itself
 * facebookexternalhit (with line-poker), so it is caught by that name.
 */
const BOTS: Array<[RegExp, string]> = [
  [/facebookexternalhit|facebot|meta-externalagent/i, 'facebook-preview'],
  [/line-poker/i, 'line-preview'],
  [/discordbot/i, 'discord'],
  [/telegrambot/i, 'telegram'],
  [/twitterbot/i, 'twitter'],
  [/whatsapp/i, 'whatsapp'],
  [/slackbot|slack-imgproxy/i, 'slack'],
  [/googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google/i, 'google'],
  [/bingbot|bingpreview/i, 'bing'],
  [/headlesschrome|phantomjs|puppeteer|playwright/i, 'headless'],
  [/python|curl\/|wget|go-http-client|node-fetch|axios|okhttp|java\/|libwww|httpclient/i, 'script'],
  [/bot\b|bot\/|crawl|spider|slurp|preview/i, 'other-bot'],
];

export function botName(userAgent: string | null | undefined, method: string = 'GET'): string | null {
  // A HEAD request only asks what is there; a person's click is a GET.
  if (method.toUpperCase() === 'HEAD') return 'head-request';
  const ua = (userAgent ?? '').trim();
  if (!ua) return 'no-agent';
  for (const [re, name] of BOTS) if (re.test(ua)) return name;
  return null;
}

export function deviceOf(userAgent: string | null | undefined): 'mobile' | 'desktop' {
  return /mobile|android|iphone|ipad|ipod/i.test(userAgent ?? '') ? 'mobile' : 'desktop';
}

/** The page on this site the click came from, path only; null when the
 *  referrer is missing or another site's. Capped so a long query string
 *  cannot bloat the row. */
export function fromPath(referer: string | null | undefined, host: string): string | null {
  if (!referer) return null;
  try {
    const url = new URL(referer);
    if (url.hostname.replace(/^www\./, '') !== host.replace(/^www\./, '')) return null;
    return url.pathname.slice(0, 200);
  } catch {
    return null;
  }
}

/** Today's date in Thailand (UTC+7), the day the admin page counts by. */
export function thaiDay(now: Date = new Date()): string {
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10);
}

/** The UTC instant a Thai day starts, for a `>=` query on ad_clicks.at. */
export function thaiDayStart(day: string): string {
  return new Date(Date.parse(`${day}T00:00:00+07:00`)).toISOString();
}
