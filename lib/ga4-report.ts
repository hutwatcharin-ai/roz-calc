// lib/ga4-report.ts
//
// Reads GA4 from the server with the service account in GA4_SERVICE_ACCOUNT_JSON
// (base64 of the key file) -- the same account and query shape as
// scripts/ad-mail-report.mjs. Used by /admin/ads for yesterday's banner
// impressions, which only GA4 has: they are sent from the reader's browser,
// not through our server.

import { createSign } from 'node:crypto';

const PROPERTY = 'properties/552516626';

let cached: { token: string; until: number } | null = null;

async function accessToken(): Promise<string> {
  if (cached && cached.until > Date.now()) return cached.token;
  const raw = process.env.GA4_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('GA4_SERVICE_ACCOUNT_JSON is not set');
  const key = JSON.parse(Buffer.from(raw, 'base64').toString('utf8'));
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly',
    aud: key.token_uri,
    iat: now,
    exp: now + 3600,
  })}`;
  const sig = createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url');
  const res = await fetch(key.token_uri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
    cache: 'no-store',
  });
  const body = await res.json();
  if (!body.access_token) throw new Error(`GA4 token: ${body.error ?? res.status}`);
  cached = { token: body.access_token, until: Date.now() + 50 * 60000 };
  return body.access_token;
}

/** Event count per ad id for one GA4 event over a date range (GA4 dates:
 *  YYYY-MM-DD, or "yesterday" / "today"). */
export async function eventsByAd(event: string, adIds: string[], start: string, end: string): Promise<Record<string, number>> {
  if (!adIds.length) return {};
  const token = await accessToken();
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/${PROPERTY}:runReport`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      dateRanges: [{ startDate: start, endDate: end }],
      dimensions: [{ name: 'customEvent:ad_id' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        andGroup: {
          expressions: [
            { filter: { fieldName: 'eventName', stringFilter: { value: event } } },
            { filter: { fieldName: 'customEvent:ad_id', inListFilter: { values: adIds } } },
          ],
        },
      },
    }),
    cache: 'no-store',
  });
  const json = await res.json();
  if (json.error) throw new Error(`GA4: ${json.error.message}`);
  const out: Record<string, number> = {};
  for (const row of json.rows ?? []) out[row.dimensionValues[0].value] = Number(row.metricValues[0].value);
  return out;
}

/** banner_impression per day, ad and device over a date range, for the
 *  filters on /admin/ads. GA4 days are the property's (Bangkok) days; a
 *  tablet counts as a phone, the way ad_clicks' deviceOf() sorts them. */
export async function impressionRows(adIds: string[], start: string, end: string): Promise<{ day: string; adId: string; device: 'mobile' | 'desktop'; views: number }[]> {
  if (!adIds.length) return [];
  const token = await accessToken();
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/${PROPERTY}:runReport`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      dateRanges: [{ startDate: start, endDate: end }],
      dimensions: [{ name: 'date' }, { name: 'customEvent:ad_id' }, { name: 'deviceCategory' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        andGroup: {
          expressions: [
            { filter: { fieldName: 'eventName', stringFilter: { value: 'banner_impression' } } },
            { filter: { fieldName: 'customEvent:ad_id', inListFilter: { values: adIds } } },
          ],
        },
      },
      limit: 100000,
    }),
    cache: 'no-store',
  });
  const json = await res.json();
  if (json.error) throw new Error(`GA4: ${json.error.message}`);
  return (json.rows ?? []).map((row: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }) => {
    const [date, adId, device] = row.dimensionValues.map((d) => d.value);
    return {
      day: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`,
      adId,
      device: device === 'desktop' ? 'desktop' : 'mobile',
      views: Number(row.metricValues[0].value),
    };
  });
}
