# UX, conversion and performance — 17 December 2026

## How this was measured

- **Lab tests only.** Lighthouse 13.9 (mobile emulation with simulated
  throttling, and desktop) against a local production build (`next build` +
  `next start`) of the same commit that is live in production (`d451b7d`),
  then again after the changes on this branch.
- **No field data.** Real-visitor Core Web Vitals come from the Chrome UX
  Report and Search Console. Neither was accessible in this session, and the
  production site answered 403 to this environment, so nothing below is a
  measurement of what real visitors experience. INP in particular cannot be
  measured in a lab; Total Blocking Time is the closest lab stand-in.
- Lab LCP and the performance score move by a few points between identical
  runs. The CLS change is the result that is directly attributable to the
  code changes.

## Lighthouse before and after (mobile)

| Page | Perf before → after | LCP before → after | TBT before → after | CLS before → after |
|---|---|---|---|---|
| `/en` | 93 → 99 | 2.6 s → 1.2 s | 210 ms → 150 ms | 0.001 → 0 |
| `/ru` | 99 → 100 | 1.4 s → 1.2 s | 130 ms → 70 ms | 0.008 → 0 |
| `/en/corporate-travel` | 96 → 100 | 2.6 s → 1.4 s | 120 ms → 70 ms | 0.015 → 0 |
| `/en/visa-services` | 99 → 99 | 1.6 s → 1.4 s | 70 ms → 120 ms | 0.017 → 0 |
| `/en/contact` | 100 → 100 | 1.2 s → 0.9 s | 80 ms → 70 ms | 0.017 → 0 |
| `/en/quote` | 100 → 100 | 1.2 s → 0.9 s | 80 ms → 90 ms | 0.017 → 0 |
| `/en/blog/cruises-from-limassol-2026` | 96 → 99 | 2.7 s → 1.7 s | 70 ms → 70 ms | 0.017 → 0 |
| `/ru/blog/luchshie-kruizy-iz-limassola-2026` | 94 → 99 | 2.2 s → 2.0 s | 70 ms → 110 ms | **0.123 → 0** |
| `/ru/schengen-cyprus-2026` (after only) | 99 | 1.1 s | 130 ms | 0 |
| `/en/blog` (after only) | 96 | 2.3 s | 190 ms | 0 |

Accessibility, Best Practices and SEO scored 100 on every page, before and
after, on mobile and desktop. Desktop performance was 100 on every page
before and after (LCP 0.3–0.7 s, CLS ≤ 0.003).

Against the targets in the brief: Performance 95+, Accessibility 95+, Best
Practices 95+ and SEO 100 are met in the lab on all ten pages tested; lab
LCP is under 2.5 s and CLS under 0.1 on all of them. Before the change two
pages missed a target: `/en` (93, LCP 2.6 s) and the Russian blog post
(94, CLS 0.123).

## What was found and fixed

### 1. Russian pages were not using the brand fonts on most devices

**Finding (verified in a browser).** The Cyrillic web fonts were listed
after the Latin fonts in the CSS font stack. `next/font` adds an automatic
fallback face built from the local Arial font, and that fallback sat ahead of
the Cyrillic fonts. So:

- On devices that have Arial (Windows, macOS, iOS): Russian headings and
  body text were drawn in **Arial**. The Cyrillic Playfair Display and Inter
  files were never downloaded. Measured on a Russian blog post: the H1 used
  "Arial: 52 glyphs, Playfair Display: 12 glyphs".
- On devices without Arial (most Android phones, Linux): the Cyrillic fonts
  did load, but late, and the text re-flowed when they arrived. That re-flow
  is the 0.123 layout shift on the Russian blog post.

**Fix.** The four Cyrillic font files moved to `public/fonts/` and are
declared in `globals.css` with a Cyrillic-only `unicode-range` and
`font-display: optional`. The Cyrillic family is now first in every font
stack (it only applies to Cyrillic characters, so English text is
unaffected). On Russian pages only, the two upright files are preloaded.

**Result (verified).** Russian H1: "Playfair Display: 64 glyphs". Russian
body text: Inter. English pages fetch no Cyrillic font files. Russian blog
post mobile CLS 0.123 → 0.

`font-display: optional` means a visitor on a very slow connection may see
the fallback font on their first page view and the brand font from the second
page on. That is the trade made to remove the re-flow.

A test (`tests/fonts-cyrillic.test.js`, 25 checks) keeps the stack order,
the `unicode-range`, the file locations and the Russian-only preload from
regressing.

<img src="screenshots/ru-blog-post-mobile-after.jpg" width="280" alt="Russian blog post on mobile after the change: heading in Playfair Display">

### 2. Mobile action bar caused layout shift on every page

The Call / WhatsApp bar moves up when the cookie banner is showing. It did
so by animating the CSS `bottom` property, which browsers count as layout
shift (0.015–0.017 on most pages). It now animates `translate` instead:
same movement, no layout shift. CLS is 0 on all eight pages measured before
and after.

### 3. Quote page: the form was below the fold on mobile

On a 390 × 664 phone the hero took the whole first screen; a first-time
visitor saw the heading, the action bar and the cookie banner, and no part
of the form. The hero padding and heading size are now smaller on mobile
only (desktop unchanged), so the first question ("What type of travel?") is
visible without scrolling.

| Before | After |
|---|---|
| <img src="screenshots/quote-mobile-before.jpg" width="260" alt="Quote page on mobile before: hero fills the screen"> | <img src="screenshots/quote-mobile-after.jpg" width="260" alt="Quote page on mobile after: first form question visible"> |

### 4. Blog index linked to only 12 of 25 articles

The blog index shows 12 cards and loads the rest with a button, so the other
13 posts per language had no plain link from the index, and two posts
(`/en/blog/limassol-corporate-retreat-guide` and its Russian pair) were not
reachable by following links from the homepage at all. A server-rendered
"All guides by topic" list now sits under the cards and links every post.
After the change the crawl finds 0 unreachable pages and every page is at
most two clicks from the homepage (was three).

<img src="screenshots/blog-topic-index-mobile.jpg" width="280" alt="All guides by topic list on the blog index">

## Reviewed and left alone

- **Exit-intent popup.** Already restrained: desktop mouse only, once per
  session, 30-second delay, not on contact / quote / FAQ pages. No change.
- **Homepage hero.** Keyword-bearing H1, two clear routes (corporate,
  luxury), phone number in the header, WhatsApp button. No change; the
  homepage is a protected ranking URL and there is no click data to justify
  rewriting it.
- **Forms.** Labelled fields, inline errors, honeypots hidden from screen
  readers, reCAPTCHA v3 (no puzzle). The mocked form test passes 74 checks.
- **Accessibility.** Lighthouse 100 on all pages tested; every page has one
  H1 and no skipped heading levels; all images have alt text. An automated
  score is not a WCAG audit: keyboard and screen-reader testing by a person
  was not done.

## Recommended, not implemented

| # | Recommendation | Why it was not done now |
|---|---|---|
| 1 | **Shrink the cookie banner on phones.** On a first mobile visit the banner (190 px) plus the action bar (45 px) cover 235 of 664 px, about 35% of the screen. A two-line text with the three controls on one row would roughly halve that. | The banner's wording and the equal prominence of "Accept" and "Reject" are a compliance matter. Needs the owner's (and ideally legal) sign-off on the shorter text. |
| 2 | **Show proof near the first call to action**: number of years (since 2006), licence number and a real, attributable client quote next to the hero buttons on service pages. | Needs owner-approved testimonials. No reviews were invented. |
| 3 | **Corporate page: add a short "how onboarding works" strip** (call → travel policy → account manager → first booking) and a downloadable one-page capability statement. | Content needs owner confirmation of the actual process and terms. |
| 4 | **Trust icons in the mobile hero are very small** (the IATA and licence logos render at about 16 px). Either enlarge or replace with text-only badges; the larger logos already appear directly below. | Cosmetic; low priority. |
| 5 | **Measure before redesigning.** Set up the events in `09-measurement-plan.md`, collect four to six weeks of data, then test one change at a time on the quote form (fewer fields in step one) and the homepage hero. | No conversion data exists today to judge a redesign against. |
| 6 | **Field performance monitoring.** Enable Vercel Speed Insights or read the Core Web Vitals report in Search Console once access exists. | Needs account access / plan decision. |
