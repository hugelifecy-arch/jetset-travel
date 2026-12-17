# Repository and technical SEO audit — 17 December 2026

## Scope and limits

- **Audited:** the repository at commit `d451b7d` (the commit deployed to
  production on the audit date, per the Vercel project), a local production
  build of that commit, and the same build after the changes on this branch.
- **Not audited directly:** the live site. Requests from this environment to
  `www.jetset-travel.com` were refused with HTTP 403 by the hosting edge, and
  that block was not worked around. Because production serves the same
  commit, the local build is a faithful copy of the HTML, headers set in
  code, redirects, sitemap and robots.txt. Edge behaviour (CDN caching, bot
  handling, TLS) could not be observed.
- **No Search Console, GA4 or Bing access.** No rankings, impressions,
  indexing status or backlink data are reported anywhere in this audit.

## Architecture

| Item | Finding |
|---|---|
| Framework | Next.js 16.5.1 App Router, React 19.2, TypeScript 5.9, Tailwind CSS 4, next-intl |
| Rendering | Every page is statically generated; four `/api/*` routes handle forms |
| Languages | English (`/en`) and Russian (`/ru`), with localised slugs for two pages |
| Routing guard | `src/proxy.ts` → `src/lib/canonicalize.ts`: any non-canonical request is answered with a single 301 |
| Redirects | 72 redirects in `src/lib/redirects.ts` |
| Sitemap | 112 URLs; `<lastmod>` comes from `src/lib/page-dates.ts`, changed only when content changes |
| Content | 25 articles per language as Markdown in `content/blog/` |
| Tests | 1,313 `node --test` checks at baseline, including SEO protection tests |
| CI | Lint, tests, build, mocked form test, `npm audit` (production dependencies, high severity) |
| Ranking protection | `data/do-not-disturb.json` lists 32 URLs; a script checks they still exist. Extended to 46 on 17 December 2026 after Search Console showed 14 of the top pages by clicks were not on the list |

The codebase is in good order: one way of doing metadata, canonicals,
hreflang and JSON-LD, each covered by tests. No dead routes, no duplicate
components serving the same purpose, and no client-side rendering of primary
content were found.

## Baseline (before any change)

| Check | Result |
|---|---|
| `npm run lint` | Pass |
| `npm test` | 1,313 of 1,313 pass |
| `npm run build` | Pass |
| `npm audit` | 1 moderate, development-only (semver); 0 in production dependencies |
| `verify:sitemap` | 112 / 112 URLs pass; robots.txt pass |
| `verify:routes` | 140 / 140: every page 200 with a self-referencing canonical, every redirect one hop |
| `verify:redirects` | 324 / 324 probes: every redirect is a single 301 to a 200 page |
| `verify:links` | 112 pages, 118 distinct internal links, all 200 with no redirect |
| `check:titles` | All 114 titles ≤ 65 characters |
| `check:do-not-disturb` | All 32 protected URLs present |
| `test:forms` | 74 checks pass with mocked providers |
| `check:serp-snippets` | 89 pass, 23 outside the 110–165 character band (see below) |
| `audit-check` | 207 pass, 12 fail (stricter title/description limits, and the intentionally missing Russian hreflang on the two legal pages) |

## Crawl of all 112 sitemap URLs

A custom crawl of the local build checked every URL in the sitemap.

| Check | Before | After |
|---|---|---|
| Non-200 responses | 0 | 0 |
| Pages without exactly one H1 | 0 | 0 |
| Skipped heading levels | 0 | 0 |
| Duplicate titles / descriptions / H1s | 0 / 0 / 0 | 0 / 0 / 0 |
| Canonical not self-referencing | 0 | 0 |
| `og:url` different from canonical | 0 | 0 |
| Missing Open Graph or Twitter tags | 0 | 0 |
| Images without an `alt` attribute | 0 | 0 |
| hreflang pairs not reciprocal | 0 | 0 |
| `x-default` not pointing to English | 0 | 0 |
| Page language different from URL language | 0 | 0 |
| English pages with Russian text or the reverse | 0 | 0 |
| JSON-LD blocks that fail to parse | 0 | 0 |
| `target="_blank"` without `noopener` | 0 | 0 |
| **Pages not reachable by links from the homepage** | **2** | **0** |
| **Maximum clicks from the homepage** | **3** | **2** |
| Pages with one or no in-content inbound link | 12 | 8 |
| Meta descriptions outside 110–165 characters | 23 | 22 |

The eight weakly linked pages that remain are the FAQ, services, privacy
and terms pages (linked from the header or footer on every page, so not a
problem) and the Limassol retreat article pair, which now has one in-content
link from the blog index.

## Multilingual set-up

- Every indexable page declares `en`, `en-GB`, `ru`, `ru-RU` and `x-default`
  (English). All pairs are reciprocal.
- `/ru/privacy` and `/ru/terms` are untranslated placeholders, set to
  `noindex`, left out of the sitemap, and the English versions do not
  declare a Russian alternate. That is the correct handling until the
  translations exist (see `08-security-privacy.md`, S2).
- Russian pages are real translations with localised slugs where it matters
  (`/ru/turisticheskoe-agentstvo-pafos`, `/ru/aviabilety-kipr`). The
  repository's `TODO.md` still lists a native-speaker editorial review of the
  Russian copy as open.
- **Russian typography defect found and fixed** (brand fonts were not applied
  to Cyrillic text on most devices): see `07-ux-cro-performance.md`.
- Greek: evaluated in `02-keywords-and-content.md` (recommended as a later,
  native-written pilot; nothing built).

## Findings and what was done

| # | Finding | Action | Status |
|---|---|---|---|
| T1 | Blog index linked 12 of 25 posts per language; two posts unreachable by links | Added a server-rendered "All guides by topic" list linking every post | Fixed, tested |
| T2 | Cyrillic text not rendered in the brand fonts; late font swap caused layout shift on Russian pages | Reworked the Cyrillic font loading | Fixed, tested, measured |
| T3 | Mobile action bar animation counted as layout shift on every page | Animate `translate` instead of `bottom` | Fixed, measured |
| T4 | Schengen hub and two articles were dated October 2026 and predated the Commission's 1 December 2026 assessment | Updated with sourced facts; `lastmod` bumped for those pages only | Fixed |
| T5 | `/en/private` meta description was 209 characters | Shortened to 163 | Fixed |
| T6 | robots.txt named only some AI crawlers | Added the current search and user-fetch tokens; access rules unchanged | Fixed, tested |
| T7 | A hand-maintained test mirror of two descriptions had drifted from the pages | Synced the test data to the real strings | Fixed |
| T8 | 22 meta descriptions are 166–184 characters | **Left alone.** They pass the repository's own regression band (90–200). Many belong to protected ranking URLs; shortening a snippet that may be earning clicks needs Search Console evidence | Awaiting data |
| T9 | 25 titles are 61–65 characters | **Left alone.** Within the repository's 65-character rule; Google truncates by pixel width, not a fixed count | No action |
| T10 | Contact and quote pages have little text (66–258 words) | **Left alone.** They are task pages; padding them would not help visitors | No action |
| T11 | `/en/services`, `/ru/services`, `/en/privacy`, `/en/terms` carry only breadcrumb structured data | Acceptable. An `ItemList` on the services page is optional | Optional |
| T12 | Minor dependency updates available (Next.js 16.5.1 → 16.5.3, next-intl, Tailwind, React 19.3) | **Not upgraded.** Production audit is clean and nothing in this work needed them. Do as routine maintenance after reading the release notes; avoid the major-version jumps (TypeScript 7, ESLint 10, lucide-react 1) for now | Recommended |
| T13 | `suggest:lastmod` needs full git history, which the audit checkout did not have | Not run. `lastmod` values were reviewed by hand for the pages changed | Not run |

## After the changes

| Check | Result |
|---|---|
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm test` | 1,359 of 1,359 pass (46 new checks) |
| `npm run build` | Pass |
| `npm audit` | 0 vulnerabilities |
| `verify:sitemap` | 112 / 112 pass |
| `verify:routes` | 140 / 140 pass |
| `verify:redirects` | 324 / 324 pass |
| `verify:links` | Pass (112 pages) |
| `check:titles` | Pass (114 titles) |
| `check:do-not-disturb` | Pass (32 protected URLs) |
| `test:forms` | 74 checks pass, mocked providers |
| `check:serp-snippets` | 90 pass, 22 outside the band (was 89 / 23) |
| `audit-check` | 207 pass, 12 fail (unchanged; see T8, T9 and the legal pages) |

## Ranking-protection record

- No URL was renamed, removed or redirected. No redirect was added, changed
  or removed. No canonical target changed.
- No title or H1 changed on any page. One meta description changed
  (`/en/private`, which is not on the protected list).
- Two protected articles (the English and Russian Schengen business-travel
  posts) had one status paragraph and one sentence updated to match official
  sources; URL, title and description are untouched.
- Sitemap dates changed only for pages whose content changed: `/blog`,
  `/schengen-cyprus-2026` and the two articles.
- No SEO protection test was disabled or loosened. One test's data was
  corrected to match the pages (T7).
- IndexNow: the integration was reviewed and nothing was submitted during
  the audit. After the pull request was merged and deployed, and with the
  owner's approval, the six changed URLs were submitted on 17 December 2026
  (HTTP 200 OK). A second submission the same day covered the six pages
  changed by the removal of the rating markup (HTTP 200 OK). Both lists are
  in `05-ai-search-and-structured-data.md`.
