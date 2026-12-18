# English version of rozerothai.com — design

Owner decisions locked 18 Dec 2026 (grill session). Status: draft, waiting for owner OK before any code.

## Why

Thai search audience is capped. Ragnarok Zero Global players (PH, ID, BR, US) search in English, and foreign ad impressions pay more. Goal = more Google traffic from outside Thailand.

## Decisions (owner)

- English only first. Second language decided from real numbers 2–3 months after launch.
- Translate the whole site: database, tools, guides, news, codes page.
- English pages live under `/en/` on the same domain. Thai pages keep their current URLs, unchanged.
- English-side brand name: "ROZ Calc".
- From launch on, every new news / guide / code / player-visible change ships Thai + English in the same commit, without asking (same rule as `data/site-updates.json` rows).
- Game names (items, monsters, skills, maps, NPCs, quests) = official in-game English, never self-translated. In-game news: use the roz.mygnjoy.com English original as the base.
- Success check 3 months after launch (Search Console + GA4): pass = `/en/` Google visitors ≥ 30% of Thai-page Google visitors, OR foreign ad revenue > Thai ad revenue. Fail = stop translating new guides/news, keep database + tools in English.

## Calls I made (owner can overrule)

- No automatic redirect by country or browser language. Foreign visitors on a Thai page see a small "English version" bar. Auto-redirects make Google index the wrong language.
- Rollout in two rounds: round 1 = framework + database + tools + home/nav/footer; round 2 = guides, news, codes, about/advertise/privacy, in batches by traffic.

## What the survey found (18 Dec 2026)

- 94 `page.tsx` files; 11 dynamic templates cover thousands of database pages (items, equipment, cards, costumes, monsters, maps, NPCs, quests, class guides).
- Thai text is written inline in JSX: about 8,500 Thai lines across 314 files. No i18n library is installed.
- Biggest blocks: `lib/class-guides` (~2,000 lines), farm components, BuildSimulator, `app/guides/*` (35 guides), `app/news/*` (16 pages).
- English game data already exists: DB `name_en` and `description` columns are the English originals (Thai is an overlay: `name_th`, `description_th`, `card-effects-th.json`, etc.). The client has `*_enUS.lub` files for items, quests, maps, towns, tips.
- So the database side is mostly "show the English column", not translation work. The heavy work is UI text, tools, and the long-form guides/news.

## Technical approach

1. **Two root layouts via route groups.** Move current pages into `app/(th)/` (URLs unchanged) and add `app/en/` with its own root layout (`<html lang="en">`, English nav/footer/metadata). Next 14 supports multiple root layouts.
2. **Shared page bodies with a `lang` prop.** Each page becomes a body component taking `lang: 'th' | 'en'`; the Thai route and the `/en/` route are thin wrappers. Static generation / ISR stays per path.
3. **Inline string pairs, not key files.** A helper `tr(lang, { th: '…', en: '…' })` keeps both languages side by side in the same place, so every future edit updates both at once and a missing English string is a type error.
4. **Data:** a single `gameName(row, lang)` / `gameDesc(row, lang)` helper picks `name_en`/`description` for English and the Thai overlay for Thai.
5. **Links:** a `href(lang, path)` helper so English pages never link into Thai pages by accident (test enforces it).
6. **SEO:** `hreflang` alternates (th, en, x-default=th) on every page, self-referencing canonicals, sitemap lists both languages, `llms.txt` English section.
7. **Analytics:** no event or param renames (CLAUDE.md rule). Language is read from the `/en/` path prefix in reports.
8. **Ads / ads.txt / GliaCloud:** same domain, nothing changes.

## Out of scope for now

- A second language beyond English.
- Translating player-reported notes word for word (they keep their "player reported" label, English summary only).
- Changing any Thai URL.

## Risks

- Google can treat mass machine-like translation as thin content. English pages must carry the same real data as Thai pages, not just translated headings.
- Ongoing cost: every patch, news item and guide is now double work. The 3-month check exists to stop this if it doesn't pay.
- Big refactor touches almost every page; risk of breaking Thai pages. Each batch needs build + tests + preview before deploy, and Thai URLs must stay byte-identical in routing tests.

## Done means (round 1)

- `/en/` home, nav, footer, all database list + detail pages, all tools live in English.
- Every Thai page has hreflang pointing to its English twin and back.
- Sitemap contains both languages; tests check no `/en/` page links to a Thai page.
- Owner has seen a preview link and said "ขึ้น".
