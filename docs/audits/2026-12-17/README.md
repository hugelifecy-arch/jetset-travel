# JetSet Travel — full website audit and improvements

**Date:** 17 December 2026 · **Site:** www.jetset-travel.com ·
**Branch:** `claude/elegant-planck-pjfja2` ·
**Pull request:** [hugelifecy-arch/jetset-travel#312](https://github.com/hugelifecy-arch/jetset-travel/pull/312) (merged 17 December 2026)

This is the executive report. The detail is in the numbered files next to it:

| File | Covers |
|---|---|
| [01-technical-seo.md](01-technical-seo.md) | Repository audit, crawl of all 112 URLs, multilingual set-up, test results |
| [02-keywords-and-content.md](02-keywords-and-content.md) | All 66 target keywords, Greek evaluation, 90-day content plan (36 article ideas, re-ranked 18 December 2026) |
| [03-competitors.md](03-competitors.md) | 14 competitors compared, gaps and advantages |
| [04-services-expansion.md](04-services-expansion.md) | Every service in the brief: what exists, what is missing, proposals |
| [05-ai-search-and-structured-data.md](05-ai-search-and-structured-data.md) | AI crawler policy, llms.txt, structured data, IndexNow |
| [06-local-seo.md](06-local-seo.md) | Google Maps, citations, name / address / phone consistency |
| [07-ux-cro-performance.md](07-ux-cro-performance.md) | Lighthouse before and after, UX findings, screenshots |
| [08-security-privacy.md](08-security-privacy.md) | Security headers, forms, GDPR items needing legal review |
| [09-measurement-plan.md](09-measurement-plan.md) | Analytics events, set-up steps, KPIs |

## How to read the status labels

- **Verified and fixed**: changed on this branch, tested, results shown.
- **Verified and awaiting approval**: the problem is confirmed, but the fix
  needs the owner's decision, an external account, or legal sign-off.
- **Recommended**: worth doing later; not started.
- **Unable to verify**: the data or access needed was not available.

During the audit nothing was merged, deployed, submitted to search engines
or changed in any external account.

**Update, 17 December 2026.** The owner merged pull request 312, which
deployed the changes to production, and then approved the IndexNow
submission. The six changed URLs were submitted to IndexNow the same day
and accepted (HTTP 200 OK). The only other external side effect was a
temporary share link that the Vercel connector may have created to read
the protected preview deployment; such links expire after 23 hours.

**Later the same day**, at the owner's request: the `CLAUDE.md` playbook was
corrected (pull request 314), the rating markup was removed from the home,
about and contact pages (pull request 315), and those six pages were
submitted to IndexNow and accepted (HTTP 200 OK). Both pull requests were
merged on the owner's instruction and deployed. Reading the production
deployment to confirm the removal may have created another temporary share
link.

**Update, 18 December 2026.** The first article from the content plan, a
guide to the UK ETA for Cyprus residents in English and Russian, was merged
on the owner's instruction (pull request 325) and deployed. The sitemap now
has 114 pages. At the owner's request the two new pages and the two blog
index pages were submitted to IndexNow and accepted (HTTP 200 OK); see
`05-ai-search-and-structured-data.md`, section 7.

**Owner's direction, 18 December 2026.** New content is to focus on UK and US
visa procedures and online travel authorisations, luxury travel, corporate
clients with difficult itineraries, and VFR fares. Schengen visa applications
are not a focus. The content plan was re-ranked to match
(`02-keywords-and-content.md`, section 5). No page on the site was changed
by that re-ranking.

The owner then asked for Schengen to be moved down on the visa services page,
not removed. On `/visa-services` (English and Russian) the Schengen entry is
now last in the visa types list, the destination cards and the FAQ; the
opening copy names UK and US visas first; and the link to the Schengen guide
sits under the Schengen card instead of under the introduction. The page's
title, meta description and URL were left as they were, and no Schengen page
was changed. `tests/visa-page-service-order.test.js` guards the order.

**Repository visibility, 17 December 2026.** The owner left this choice to
the audit, on the condition that nothing breaks. The repository stays
public (section 19, item 2). The full commit history was scanned for
committed secrets and none were found. That check also turned up two new
items for the owner: the licence file and GitHub Pages (section 19, items
23 and 24). No GitHub setting was changed. The licence file was replaced
with an all-rights-reserved notice the same day, at the owner's request.

---

## 1. Executive summary

The website is technically sound. Before any change it passed every
structural check: all 112 pages return correctly, every page has one clear
heading, canonical and language tags are consistent, all 72 redirects are
single-step, and 1,313 automated tests pass. Its pages are fully rendered
on the server, which two of the larger competitors' sites are not.

The audit found a small number of real defects and fixed them:

1. **Russian pages did not use the brand fonts on most devices**, and on
   Android the late font swap made the page jump. Fixed.
2. **The blog index linked to only 12 of 25 articles** per language; two
   articles could not be reached by links at all. Fixed.
3. **The mobile Call / WhatsApp bar caused a small page jump** on every page.
   Fixed.
4. **The quote form started below the first screen on phones.** Fixed.
5. **The Schengen pages were seven weeks out of date** and missed the
   European Commission's 1 December 2026 assessment. Updated from official
   sources.
6. Smaller items: AI crawler list in robots.txt, one over-long description,
   a language-switch analytics event, one development dependency advisory.

The bigger opportunities are **outside the code**:

- **No Search Console, GA4 or Bing data was available.** Without it nobody
  can see which searches bring visitors or which pages are indexed. Setting
  this up is the most valuable next step.
- **The phone number on the website does not match the number in the
  government register and most directories.** This weakens the Google Maps
  listing.
- **The site lacks proof**: client case studies, named corporate references,
  approved testimonials. Competitors in corporate travel show them.
- **Marine and crew travel** is not mentioned on the site. Cyprus is one of
  the world's main ship-management centres, with most firms in Limassol,
  and three competitors have pages for it. It is a proposal only until the
  owner confirms JetSet can sell it.
- Several **legal and account decisions** are listed in section 19.

No rankings, traffic volumes, search volumes or backlink figures appear in
this audit, because none could be measured.

---

## 2–8. Scores

### How the scores were calculated

Each area has a short list of criteria. Each criterion is marked out of 10
(10 = fully met, 5 = partly, 0 = not met). The area score is the points
earned divided by the points available, as a percentage. Criteria that could
not be checked are left out and listed as "not scored".

**These marks are an auditor's assessment against stated criteria, not
measurements**, except Performance, which is the average of measured
Lighthouse results. They are useful for tracking change, not for comparing
with other sites.

| # | Area | Before | After | Weight in overall |
|---|---|---|---|---|
| 3 | Technical SEO | 91 | **94** | 20% |
| 4 | Content quality | 70 | **72** | 20% |
| 5 | Local SEO | 60 | **60** | 15% |
| 6 | AI search readiness | 78 | **83** | 10% |
| 7 | Performance (lab) | 97 | **99** | 15% |
| 8 | UX and conversion | 78 | **79** | 20% |
| 2 | **Overall website health** | **79** | **81** | weighted average |

The overall score moves only two points because the code was already strong.
The remaining gap is almost entirely in items the owner controls: local
listings, proof, legal pages and measurement.

### 3. Technical SEO — 94 (was 91)

| Criterion | Mark |
|---|---|
| Status codes and indexability | 10 |
| Canonical tags | 10 |
| Redirects (single-step, no chains) | 10 |
| hreflang and language handling (Russian legal pages not translated) | 9 |
| Sitemap and robots.txt | 10 |
| Titles and descriptions (22 descriptions longer than ideal) | 8 |
| Headings and semantic HTML | 10 |
| Internal linking (was 6: two unreachable articles) | 9 |
| Structured data (valid; one policy question, section 19) | 8 |
| Image alt text and image handling | 10 |

Not scored: indexing coverage, crawl errors and manual actions (need Search
Console).

### 4. Content quality — 72 (was 70)

| Criterion | Mark |
|---|---|
| Pages exist for the confirmed services | 9 |
| Depth and uniqueness (no duplicate or filler pages) | 9 |
| Facts current and sourced (was 7 before the Schengen update) | 9 |
| Author, licence and source signals | 8 |
| Proof: case studies, named references, approved testimonials | 5 |
| Russian copy (native editorial review still open in `TODO.md`) | 7 |
| Russian legal pages | 3 |
| Publishing cadence against the plan | 7 |
| Calls to action inside content | 8 |

### 5. Local SEO — 60 (unchanged)

| Criterion | Mark |
|---|---|
| Name, address and phone consistent on the website | 9 |
| Local business structured data | 8 |
| Paphos landing page | 9 |
| Name, address and phone consistent across directories | 4 |
| Old domain (`jetset.com.cy`) handling | 2 |
| Review footprint beyond Google (Yandex Maps has none) | 5 |
| Citation coverage and accuracy | 5 |

Not scored: the Google Business Profile itself (categories, hours, photos,
posts, live rating); no access.

### 6. AI search readiness — 83 (was 78)

| Criterion | Mark |
|---|---|
| Content readable without JavaScript | 10 |
| Crawler policy names current search and user-fetch agents (was 8) | 10 |
| Structured data | 8 |
| Clear, dated, sourced facts (was 8) | 9 |
| `llms.txt` present and accurate | 8 |
| Business identity consistent off-site | 5 |

Not scored: whether AI crawlers reach production (this environment was
refused with a 403), and Bing Webmaster Tools set-up.

### 7. Performance — 99 (was 97)

Average Lighthouse mobile performance score across the eight pages measured
both before and after (lab tests on a local production build): 97.1 before,
99.5 after, shown rounded down. Desktop was
100 on every page both times. Real-visitor Core Web Vitals were not
available. Full table in section 17.

### 8. UX and conversion — 79 (was 78)

| Criterion | Mark |
|---|---|
| Clear primary action on each page | 9 |
| Ways to make contact (call, WhatsApp, Telegram, forms) | 10 |
| First screen on a phone (was 6; cookie banner still large) | 7 |
| Form usability and error handling | 9 |
| Proof next to the call to action | 6 |
| Accessibility (automated checks pass; no manual testing done) | 8 |
| Restraint with pop-ups and animation | 9 |
| Conversion measurement in use | 5 |

---

## 9. Security and privacy review

Good: strong transport and framing headers, validated and rate-limited
forms with honeypot and reCAPTCHA, analytics only after consent, no personal
data in analytics, no known vulnerabilities in dependencies, no secrets in
the repository or its commit history (all 765 commits scanned on
17 December 2026). The mocked form test passes all 74 checks; no real
enquiry was sent.

Needs a decision (detail in [08-security-privacy.md](08-security-privacy.md)):

- The GitHub repository is **public**, including all audit and strategy
  documents.
- The Russian privacy policy and terms are placeholders. **Legal.**
- The privacy policy does not name Google Analytics, reCAPTCHA or the other
  processors; Google changed its reCAPTCHA terms on 2 April 2026. **Legal.**
- Consent is remembered for 12 months; the project playbook says six. **Legal.**
- The policy says analytics data is kept 26 months; GA4 allows 14. **Legal.**
- The content security policy still allows inline scripts; tightening it
  needs testing on a preview deployment.

## 10. Competitor comparison

Fourteen Cyprus competitors were read (full table in
[03-competitors.md](03-competitors.md)).

**JetSet is ahead on:** WhatsApp with a stated response time; a complete
Russian version; fresh, dated, Cyprus-specific articles; priced VIP airport
services; server-rendered pages (two large competitors serve empty pages to
crawlers); labour and seasonal-staff fares.

**Competitors are ahead on:** case studies and named client references
(ATPI, Eurasia, FCM); marine and crew travel pages (ATPI, Eurasia,
Orthodoxou); meetings and events pages; a Greek version (four competitors);
per-cruise-line pages; self-service tools.

## 11. Existing problems discovered

| # | Problem | Evidence |
|---|---|---|
| 1 | Cyrillic text drawn in Arial instead of the brand fonts on Windows, macOS and iOS; late font swap on Android | Browser inspection; layout shift 0.123 on a Russian article |
| 2 | Blog index linked 12 of 25 posts per language; 2 posts unreachable | Crawl |
| 3 | Mobile action bar animation caused layout shift | Lighthouse, 0.015–0.017 on most pages |
| 4 | Quote form below the first screen on phones | Screenshot at 390 × 664 |
| 5 | Schengen hub and two articles out of date | Official sources, 1–15 December 2026 |
| 6 | robots.txt named only some AI crawlers | Vendor documentation |
| 7 | `/en/private` description 209 characters | Crawl |
| 8 | A test's copy of two descriptions had drifted from the pages | Test source |
| 9 | Language switching was not measured | Code review |
| 10 | Website phone numbers differ from the government register and most directories | Directory review |
| 11 | Old domain `jetset.com.cy` shows an "under construction" page and does not redirect | Fetched |
| 12 | Business name appears in at least five variants across the web | Directory review |
| 13 | Russian legal pages untranslated | Code |
| 14 | Privacy policy gaps (processors, retention period, reCAPTCHA wording) | Code and Google's current FAQ |
| 15 | Rating markup may not qualify under Google's review-snippet rules | Google documentation |
| 16 | Three items in the `CLAUDE.md` playbook are out of date | Google documentation |
| 17 | No case studies or named corporate references | Site and competitor review |
| 18 | No marine / crew travel, conference travel or yacht charter page | Route list |
| 19 | Cookie banner plus action bar cover about 35% of a phone screen on first visit | Measured |
| 20 | Repository is public | GitHub API |
| 21 | A WhatsApp click on four buttons sends two differently named events | Code |
| 22 | GitHub Pages publishes the repository's documents, this audit included, as web pages | Three addresses fetched |
| 23 | The licence file (MIT) lets anyone reuse the site's code and text | Repository file |

## 12. Problems successfully fixed

Items 1–9 above. Each was tested; results are in section 17.

## 13. Files and pages modified

**Pages whose output changed**

| Page | Change |
|---|---|
| All Russian pages | Brand fonts now applied to Cyrillic text; two fonts preloaded |
| All pages (mobile) | Action bar no longer causes layout shift |
| `/en/quote`, `/ru/quote` | Smaller hero on phones |
| `/en/blog`, `/ru/blog` | New "All guides by topic" list |
| `/en/schengen-cyprus-2026`, `/ru/schengen-cyprus-2026` | Status, timeline and sources updated to 17 December 2026 |
| `/en/blog/cyprus-schengen-2026-business-travel`, `/ru/blog/kipr-v-shengene-2026-delovye-poezdki` | One status paragraph and one ETIAS sentence updated |
| `/en/private` | Shorter meta description |
| `/robots.txt` | More AI crawler names; same access rules |

**Files**

- Fonts: `src/app/globals.css`, `src/app/[locale]/layout.tsx`,
  `tailwind.config.ts`; four font files moved from `src/fonts/` to
  `public/fonts/`
- Layout and UX: `src/components/layout/MobileActionBar.tsx`,
  `src/app/[locale]/quote/QuoteContent.tsx`
- Blog index: `src/components/blog/BlogTopicIndex.tsx` (new),
  `src/lib/blog.ts`, `src/app/[locale]/blog/page.tsx`,
  `src/messages/en.json`, `src/messages/ru.json`
- Content: `src/app/[locale]/schengen-cyprus-2026/page.tsx`, two files in
  `content/blog/`, `src/lib/page-dates.ts`
- SEO: `src/app/robots.ts`, `src/app/[locale]/private/page.tsx`
- Analytics: `src/lib/analytics/gtag.ts`,
  `src/components/layout/HeaderClient.tsx`
- Dependencies: `package-lock.json` (development-only fix)
- Tests: `tests/fonts-cyrillic.test.js` (new), `tests/blog-index-links.test.js`
  (new), `tests/seo-robots.test.js`, `tests/seo-snippet-lengths.test.js`
- Documentation: this folder

## 14. New pages created

None. No new URL was added. Service pages for unconfirmed services were
deliberately not published (see section 16). One new section was added to an
existing page (the topic list on the blog index).

## 15. Keyword opportunities

All 66 keywords in the brief were reviewed
([02-keywords-and-content.md](02-keywords-and-content.md)):

- **55** already have a suitable page. A few need one sentence or a
  supporting article, not a new page.
- **8** should not be targeted (they imply an office JetSet does not have,
  are inbound-tourism terms, or belong to airlines and booking sites).
- **3** depend on confirming the marine travel service.

Best opportunities, in order: Schengen and visa topics (already attracting
Google visits and timely); "Russian-speaking travel agency in Cyprus" (no
local competitor found); corporate travel for small and mid-sized Cyprus
companies; labour and seasonal-staff fares; marine and crew travel (if
confirmed). **Greek:** worthwhile as a later, native-written six-page pilot.

## 16. Missing business services

Full tables in [04-services-expansion.md](04-services-expansion.md).

| Service | Status | Next step |
|---|---|---|
| Marine and offshore crew travel / shipping companies | Not on the site; unconfirmed | Owner confirms capability, then one page |
| Corporate account application | Mentioned only in the FAQ | Owner supplies terms; add a section and form |
| Conference and delegate travel | Mentioned in passing | Confirm scope; one page |
| Yacht charter | Sections only | Confirm supplier arrangement; one page |
| Travel insurance | Article and terms only | Needs the insurer's details and a legal check |
| Unaccompanied minors, special assistance, multi-city tickets, relocation flights, family holidays | Little or nothing | Articles and FAQ entries first |
| Safari, luxury rail, sports teams | Not offered or unclear | Confirm before writing anything |

## 17. Before-and-after measurements

**Lighthouse, mobile (lab, local production build)**

| Page | Performance | LCP | CLS |
|---|---|---|---|
| `/en` | 93 → 99 | 2.6 s → 1.2 s | 0.001 → 0 |
| `/ru` | 99 → 100 | 1.4 s → 1.2 s | 0.008 → 0 |
| `/en/corporate-travel` | 96 → 100 | 2.6 s → 1.4 s | 0.015 → 0 |
| `/en/visa-services` | 99 → 99 | 1.6 s → 1.4 s | 0.017 → 0 |
| `/en/contact` | 100 → 100 | 1.2 s → 0.9 s | 0.017 → 0 |
| `/en/quote` | 100 → 100 | 1.2 s → 0.9 s | 0.017 → 0 |
| English cruise article | 96 → 99 | 2.7 s → 1.7 s | 0.017 → 0 |
| Russian cruise article | 94 → 99 | 2.2 s → 2.0 s | **0.123 → 0** |

Accessibility, Best Practices and SEO: 100 on every page, before and after.
Lab LCP varies between runs; the CLS change is the directly attributable
result. Targets in the brief (95+ / 95+ / 95+ / 100, LCP under 2.5 s, CLS
under 0.1) are met in the lab on all ten pages tested. INP cannot be
measured in a lab.

**Other measurements**

| Measure | Before | After |
|---|---|---|
| Automated tests | 1,313 pass | 1,359 pass |
| Pages unreachable by links | 2 | 0 |
| Maximum clicks from the homepage | 3 | 2 |
| Posts linked from the blog index (per language) | 12 of 25 | 25 of 25 |
| Russian H1 drawn in the brand font (device with Arial) | 12 of 64 glyphs | 64 of 64 |
| Descriptions outside the 110–165 band | 23 | 22 |
| `npm audit` (all dependencies) | 1 moderate | 0 |
| Redirect, route, sitemap, link, title and protected-URL checks | All pass | All pass |
| Mocked form test | 74 pass | 74 pass |

## 18. Remaining technical issues

| Issue | Why it remains |
|---|---|
| 22 meta descriptions of 166–184 characters | Many are on protected ranking pages; changing a working snippet needs Search Console click data |
| Content security policy allows inline scripts | Needs a preview deployment to test safely |
| Russian privacy and terms pages | Needs professional legal translation |
| Cookie banner size on phones | Consent wording is a compliance decision |
| `whatsapp_click` and `click_whatsapp` overlap | Removing one could break existing GA4 reports that could not be inspected |
| Minor dependency updates (Next.js 16.5.3 and others) | Not needed for this work; do as routine maintenance |
| Rating structured data | Removed 17 December 2026 at the owner's decision (section 19) |
| Two stricter content linters still report failures (`check:serp-snippets` 22, `audit-check` 12) | Same items as the first and third rows plus the intentionally missing Russian hreflang on legal pages; unchanged from baseline |

## 19. Items requiring your decision

**Accounts and access**

1. Give access to (or set up) Google Search Console, GA4 and Bing Webmaster
   Tools. Nothing about rankings or indexing can be verified without them.
   **Partly done:** Search Console and Bing Webmaster Tools were read on
   17 December 2026. The owner ran read-only reports in their own browser
   and passed the results on; this session still has no direct access.
   Findings: [09-measurement-plan.md](09-measurement-plan.md). GA4 is still
   to come.
2. Decide whether the GitHub repository should stay public. **Decided:** it
   stays public. The owner left the choice to this audit on 17 December
   2026, on the condition that nothing breaks. Switching to private would
   have removed safeguards instead of adding them: the rule that protects
   `main`, GitHub's secret scanning and push protection, and preview
   deployments of commits made by coding agents all depend on the
   repository being public unless paid plans are in place, and the owner's
   GitHub plan could not be read from here. The full commit history was
   scanned for secrets and none were found. Reasons and sources:
   [08-security-privacy.md](08-security-privacy.md), finding S1.
3. The live site refused this audit's requests (403). After deployment,
   confirm in Search Console's URL Inspection that Google fetches pages
   normally. **Confirmed 17 December 2026:** live URL Inspection tests of
   `/en` and `/ru` returned page fetch successful, crawl allowed and
   indexing allowed. The refusal this audit's environment received does not
   apply to Googlebot.

**Business facts**

4. Which phone number is the public one: the landline in the government
   register (+357 26 911095) or the mobiles on the website? Then align the
   site and the directories.
5. One public business name, used identically on every listing
   (recommended: "JetSet Travel Agency – Paphos" if that is what the Google
   profile shows, with "JetSet K&K Travel Ltd" only as the legal name).
6. Point `jetset.com.cy` at the main site with a permanent redirect (DNS /
   hosting; not changed here).
7. Confirm or reject each unconfirmed service in section 16, starting with
   marine and crew travel.
8. Confirm the cruise lines named on the cruise pages are bookable through
   JetSet.
9. Replace the personal Telegram account in the site's public data with a
   business account.
10. Supply two or three client-approved case studies or references.

**Legal and compliance (need the owner and, where marked, legal advice)**

11. Russian privacy policy and terms.
12. Privacy policy: name the processors, fix the retention period, update
    the reCAPTCHA wording.
13. Consent lifetime: six or twelve months.
14. Shorter cookie banner text for phones.
15. Whether cookieless Vercel Web Analytics may run without consent.
16. Insurance: the insurer's name and register entry (open in `TODO.md`).

**Technical choices**

17. **Rating stars markup.** The site publishes its Google rating (4.9 from
    66 reviews) as `aggregateRating`. Google's rules say ratings a business
    publishes about itself, or collects from other sites, do not qualify for
    star snippets. The markup was left as it is because the project
    playbook (`CLAUDE.md`, task 10) asked for it. **Done:** the owner chose
    to remove it on 17 December 2026. It was taken off the home, about and
    contact pages (pull request 315, merged and deployed); the rating is
    still shown to visitors as text with a link to the Google profile.
18. **Update `CLAUDE.md`.** Three playbook items were out of date: the
    sitelinks search box (removed by Google in November 2024), task 10
    (above), and FAQ rich results (ended 7 May 2026). **Done:** corrected on
    17 December 2026 at the owner's request. Task 10 now says the rating
    markup produces no stars and must not be added back (see item 17).
19. **Merge policy.** `CLAUDE.md` said to turn on auto-merge; your brief
    said not to merge without authorisation. Auto-merge was **not** enabled.
    The pull request was opened as a draft; the owner merged it on
    17 December 2026. **Done:** the owner chose approval before every merge,
    and `CLAUDE.md` now says so (draft pull requests, no auto-merge, merge
    only on the owner's approval of that pull request).
20. **Branch name.** The brief suggested `audit/jetset-360-optimization`;
    this session was only permitted to push to
    `claude/elegant-planck-pjfja2`, so that branch was used.
21. Training crawlers: all AI crawlers are currently allowed. If you prefer
    to block model training while staying visible in AI search, see
    [05-ai-search-and-structured-data.md](05-ai-search-and-structured-data.md).
22. IndexNow submission of the changed URLs (listed in the same file).
    **Done:** approved by the owner after the merge and deployment; the six
    URLs were submitted on 17 December 2026 and accepted (HTTP 200 OK). A
    second submission the same day covered the six pages changed by item 17
    (HTTP 200 OK).

**Found while deciding item 2**

23. **Licence file.** `LICENSE` (added 21 April 2026) is the MIT licence.
    It lets anyone copy, change and reuse everything in the repository,
    including the site's text. If that is not intended, replace it with an
    all-rights-reserved notice. This is a legal decision; the file was not
    changed. Anyone who already took a copy keeps the rights the licence
    gave them (GitHub shows no forks). **Done:** on 17 December 2026 the
    owner asked for it to be replaced. `LICENSE` is now an
    all-rights-reserved notice in the name of JetSet K&K Travel Ltd, with a
    line saying third-party material stays under its owners' terms. The
    wording is a standard short notice and was not reviewed by a lawyer.
24. **GitHub Pages is switched on.** The repository's Markdown files are
    published as web pages under `hugelifecy-arch.github.io/jetset-travel/`,
    including this audit folder and `CLAUDE.md` (finding S14 in
    [08-security-privacy.md](08-security-privacy.md)). Nothing in the
    repository uses that address, and www.jetset-travel.com is served by
    Vercel, so it is not affected. Recommended: unpublish the Pages site in
    the repository's Settings → Pages. This session could not read or
    change that setting.

## 20. Branch and pull request

- Branch: `claude/elegant-planck-pjfja2`
- Pull request (opened as a draft with auto-merge off; merged by the owner
  on 17 December 2026):
  https://github.com/hugelifecy-arch/jetset-travel/pull/312
- Follow-up pull requests, each opened as a draft and merged on the owner's
  instruction on 17 December 2026: 313 (report update), 314 (`CLAUDE.md`
  corrections), 315 (rating markup removed).

---

## Prioritised action table

P0 = fix now, P1 = this month, P2 = within 90 days, P3 = later.

| Priority | Issue | URL | Solution | Expected impact | Effort | Status |
|---|---|---|---|---|---|---|
| P0 | Russian text not in brand fonts; layout shift on Russian pages | All `/ru/*` | Rework Cyrillic font loading | Correct brand appearance for Russian readers; CLS 0.123 → 0 | Medium | Verified and fixed |
| P0 | 13 of 25 posts per language not linked from the blog index; 2 unreachable | `/en/blog`, `/ru/blog` | Server-rendered topic list | Every article crawlable within two clicks | Small | Verified and fixed |
| P0 | Schengen pages out of date | `/en/schengen-cyprus-2026`, `/ru/…`, two articles | Update from official sources | Accurate answers on the site's most timely topic | Small | Verified and fixed |
| P0 | No Search Console / GA4 / Bing access | — | Verify the domain, submit the sitemap, share access | Makes every later decision evidence-based | Small | Awaiting approval |
| P1 | Layout shift from the mobile action bar | All pages | Animate `translate` | CLS 0 on all pages tested | Small | Verified and fixed |
| P1 | Quote form below the fold on phones | `/en/quote`, `/ru/quote` | Smaller mobile hero | First question visible without scrolling | Small | Verified and fixed |
| P1 | Phone number mismatch with government register and directories | Site-wide + listings | Choose one number; align site and listings | Stronger match between site and Maps listing | Small | Awaiting approval |
| P1 | Old domain not redirected | `jetset.com.cy` | Permanent redirect to the main site | Recovers old links and visitors | Small | Awaiting approval |
| P1 | Russian legal pages are placeholders | `/ru/privacy`, `/ru/terms` | Professional legal translation | GDPR transparency; pages become indexable | Medium | Awaiting approval (legal) |
| P1 | Privacy policy gaps | `/en/privacy` | Name processors; fix retention; update reCAPTCHA wording | Compliance | Small | Awaiting approval (legal) |
| P1 | No client proof | `/en/corporate-travel`, home | Two or three approved case studies | Trust for corporate buyers | Medium | Awaiting approval |
| P1 | Repository is public | GitHub | Decide visibility | Keeps strategy documents private | Small | Decided: stays public (section 19, item 2) |
| P1 | GitHub Pages publishes internal documents as web pages | GitHub Settings → Pages | Unpublish the Pages site | Audit and playbook stop being served as a website | Small | Awaiting approval |
| P2 | MIT licence on a business website's repository | `LICENSE` | Keep it, or replace with an all-rights-reserved notice | Stops granting reuse rights to the site's code and text | Small | Verified and fixed (replaced at the owner's request) |
| P1 | Google Business Profile not reviewed | Google Maps | Apply the settings in `06-local-seo.md`; add tagged links | More calls and direction requests from Maps | Small | Awaiting approval |
| P2 | AI crawler names incomplete | `/robots.txt` | Add current tokens | Clear signal to AI search crawlers | Small | Verified and fixed |
| P2 | Over-long description | `/en/private` | Shorten to 163 characters | Full snippet shown | Small | Verified and fixed |
| P2 | Language switching not measured | Header | `language_switch` event | Shows visitors landing in the wrong language | Small | Verified and fixed |
| P2 | Marine and crew travel not offered on the site | `/en/marine-crew-travel-cyprus` (proposed) | Confirm, then build one page in EN and RU | Opens the ship-management segment that three competitors already serve | Medium | Awaiting approval |
| P2 | Corporate account application | `/en/corporate-travel` | Section and short form | Captures ready-to-buy companies | Small | Awaiting approval |
| P2 | Cookie banner covers a third of the phone screen | All pages, first visit | Shorter text, one row of controls | More of the page visible on first visit | Small | Awaiting approval (legal) |
| P2 | Rating markup may not qualify for stars | Home, about, contact | Removed 17 December 2026; rating kept as visible text | Avoids relying on markup Google ignores | Small | Fixed |
| P2 | 22 long meta descriptions | Mostly blog posts | Shorten only where Search Console shows truncation hurting clicks | Better snippets | Small | Recommended |
| P2 | Content plan | Blog | About 12 articles in 90 days, EN and RU together | Steady growth in qualified search visits | Large | Recommended |
| P2 | Russian review sites empty | Yandex Maps, 2GIS | Ask Russian-speaking clients for reviews | Trust for the Russian-speaking audience | Small | Recommended |
| P3 | Content security policy allows inline scripts | Site-wide | Nonce-based policy, tested on preview | Stronger protection | Large | Recommended |
| P3 | Greek version | `/el/*` | Native-written six-page pilot | Reaches Greek-speaking business owners | Large | Recommended |
| P3 | Duplicate WhatsApp event name | Four buttons | Remove `whatsapp_click` after checking GA4 | Cleaner reports | Small | Recommended |
| P3 | Dependency updates | — | Routine minor updates after reading release notes | Maintenance | Small | Recommended |
| — | Rankings, indexing, backlinks, real-visitor speed, live rating, AI crawler access to production | — | Needs Search Console, GA4, Bing, GBP access | — | — | Unable to verify |

---

## Growth roadmap

### Next 7 days

- Done 17 December 2026: pull request merged and deployed; the six changed
  URLs submitted to IndexNow. Rating markup removed and its six pages
  submitted to IndexNow as well.
- Verify the site in Search Console and Bing Webmaster Tools; submit the
  sitemap; share access. **Done:** both are verified with the sitemap
  submitted and read in full (confirmed 17 December 2026). Access is by the
  owner passing on read-only reports.
- Decide the public phone number and business name.
- Test two pages with URL Inspection once Search Console access exists.
  **Done:** `/en` and `/ru` passed the live test on 17 December 2026
  (section 19, item 3).
- Decide repository visibility. **Done:** it stays public.
- Unpublish the GitHub Pages site for the repository (section 19, item 24).

### Next 30 days

- Fix the Google Business Profile (name, categories, hours, description,
  services, tagged links) and the directory listings in `06-local-seo.md`.
- Redirect `jetset.com.cy`.
- In GA4: mark `generate_lead` as the key event, add the custom dimensions,
  set retention.
- Commission the Russian legal translations; update the privacy policy.
- Confirm or reject the unconfirmed services.
- Start the weekly enquiry log (source, service, qualified, booked).
- Publish the first four articles from the content plan. **One done:** the
  UK ETA guide went live on 18 December 2026 (pull request 325).

### Next 60 days

- Publish two or three client-approved case studies on the corporate page.
- Build the first confirmed new page (marine and crew travel if confirmed,
  otherwise the corporate account section).
- Ask recent clients for Google reviews; ask Russian-speaking clients for
  Yandex Maps reviews.
- First review of Search Console data: which queries and pages earn
  impressions; adjust the content plan to match.
- Publish four more articles.

### Next 90 days

- Build the next two confirmed pages (travel insurance, yacht charter or
  conference travel).
- Use Search Console click data to rewrite only the descriptions that
  underperform.
- Run the first form test on the quote page (fewer fields in step one).
- Publish four more articles; refresh the Schengen hub after the March 2027
  Council meeting.
- Set numeric targets now that a baseline exists.

### Next 6 months

- Greek pilot (six native-written pages) if Search Console shows Greek
  queries. First sign on 17 December 2026: the home address is shown near
  the top for a few Greek-language searches, in small numbers
  ([09-measurement-plan.md](09-measurement-plan.md)).
- Tighten the content security policy on a preview deployment.
- Local partnerships and mentions: chambers of commerce, business
  associations, hotel and venue partners.
- Review the measurement plan: qualified-lead rate and booked value by
  source and by service.
- Decide on Yandex Metrica and Webmaster for the Russian audience.

---

## Ten improvements most likely to bring qualified customers

Ordered by expected commercial effect. None of these is a promise of
rankings or revenue.

1. **Search Console and GA4 working, with a weekly enquiry log.** You cannot
   grow what you cannot see.
2. **Google Business Profile and one consistent phone number and name.**
   Local searches for a travel agency in Paphos are decided on the map.
3. **Client-approved case studies and references on the corporate page.**
   This is the main thing corporate competitors have that JetSet does not.
4. **Marine and crew travel page**, if the service is real. Ship managers
   in Limassol buy crew tickets all year, and three competitors already
   have a page for them.
5. **Keep the Schengen and visa content the most current in Cyprus.** It
   already brings Google visitors, and the topic will stay in the news
   through 2027.
6. **Own "Russian-speaking travel agency in Cyprus".** No local competitor
   was found; the Russian pages now look right, and reviews on Yandex Maps
   would complete it.
7. **Corporate account application flow.** Turns interested companies into
   accounts without a phone call.
8. **Twelve focused articles in 90 days**, each tied to a service page and
   published in both languages.
9. **More Google reviews, requested steadily** after each completed trip.
10. **A shorter path on phones**: smaller cookie banner, first form question
    visible (done), and a simpler first step on the quote form once data
    shows where people drop out.
