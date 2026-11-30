-- 0011_ad_clicks.sql
--
-- One row per click on a sold banner, written by /go/ad/[id] on its way to
-- the advertiser (owner, 30 Nov 2026). GA4 shows a day's clicks hours late;
-- this table is what /admin/ads reads to show them as they happen.
--
-- Bots are kept, not dropped: `bot` names the fetcher (a LINE or Facebook
-- link preview, a crawler) so the admin page can show how many were filtered.
-- Only rows with bot IS NULL are sent on to GA4 and so reach the
-- advertiser's weekly report.
--
-- Nothing here identifies a person: no IP, no full user agent, no cookie.
-- `device` is mobile or desktop, `from_path` is the page on this site the
-- click came from (path only).
--
-- RLS on with no policies: only the service-role key (server side) can read
-- or write.

create table if not exists ad_clicks (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ad_id text not null,
  slot text not null,
  device text not null check (device in ('mobile', 'desktop')),
  from_path text,
  bot text
);

create index if not exists ad_clicks_ad_at on ad_clicks (ad_id, at desc);
create index if not exists ad_clicks_at on ad_clicks (at desc);

alter table ad_clicks enable row level security;
