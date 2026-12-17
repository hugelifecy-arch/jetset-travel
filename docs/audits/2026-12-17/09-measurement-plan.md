# Analytics and measurement plan — 17 December 2026

## What exists today (verified in code and in the Vercel project)

| Tool | State |
|---|---|
| Google Analytics 4 (`gtag.js`, property ID in `GoogleAnalytics.tsx`) | Installed. Loads only after the visitor accepts analytics cookies. No access to the GA4 property was available, so its settings, key events and data were **not** reviewed. |
| Google Tag Manager | Not used. Events are sent directly with `gtag`. No container to maintain. |
| Vercel Web Analytics | Installed, also behind consent. The current plan keeps about one month of history and has no custom events or UTM breakdown. |
| Yandex Metrica, Microsoft Clarity, Meta Pixel | Code paths exist; no IDs are set in production, so none of them run. |
| Google Search Console, Bing Webmaster Tools | No verification variable is set in the Vercel project (`GOOGLE_SITE_VERIFICATION` is absent). Verification may exist through DNS or the GA4 link; not verifiable from here. |

The only traffic data available to this audit was 30 days of Vercel Web
Analytics (18 November – 17 December 2026), which counts only visitors who
accepted analytics cookies. The figures were given to the owner in the
session report and are left out of this file because the repository is
public.

## Events the site sends

All events pass through one function that checks analytics consent first.
No event carries a name, phone number, email address, passport detail or
free-text message.

| What you asked to track | Event name | Key parameters | Where it fires |
|---|---|---|---|
| WhatsApp clicks | `click_whatsapp` | `link_region` (header, footer, page, or a named block) | Every WhatsApp chat link on the site, through one global listener |
| | `whatsapp_click` (older) | `location`, `intent` | Hero, CTA banner, mobile action bar, floating button |
| Telephone clicks | `click_phone` | `link_region` | Every `tel:` link |
| Email clicks | `click_email` | `link_region` | Every `mailto:` link |
| Telegram clicks (Russian pages) | `telegram_click` | `placement` | Mobile action bar, floating button |
| Quote requests | `generate_lead` | `form_name` = `corporate_quote` or `luxury_quote` | Quote page forms, on confirmed success |
| Successful form submissions | `generate_lead` | `form_name` (9 forms) plus `travel_type`, `travelers`, `urgency`, `budget` where the form has them | After the server confirms the enquiry |
| Corporate consultation requests | `cta_click` then `generate_lead` | `cta_type` = `corporate_consultation`; `form_name` = `corporate_quote` | Homepage hero button, then the corporate form |
| Luxury travel enquiries | `generate_lead` | `form_name` = `luxury_quote` | Luxury form |
| Cruise enquiries | `generate_lead` | `form_name` = `cruise_enquiry` | Cruises page form |
| Visa enquiries | `generate_lead` | `travel_type` = `visa` (on `contact_form`, `cta_lead_form`, `exit_intent_form`) | There is no separate visa form; the enquiry type field identifies them |
| VIP airport and private-client enquiries | `generate_lead` | `form_name` = `vip_airport_request` / `private_enquiry` | Their own forms |
| Form started | `enquiry_start` | `form_name` | First interaction with a form, once per page view |
| Form submitted | `form_submit` | `form_name` | On submit, before the server answers |
| Form errors | `form_error` | `form_name`, `reason` (a code such as `http_429`, never user input) | On a failed submission |
| Service page engagement | No custom event needed | Page URL (sent with every GA4 event) | GA4's own page views, engaged time and 90% scroll per service-page URL (Enhanced measurement, on by default; not verifiable without GA4 access), plus the contact-click and enquiry events above filtered by page. A click through to the quote form shows as the previous page of the `/quote` view. `cta_click` itself fires on the homepage hero, the CTA banner, blog call-to-action blocks and the mobile action bar. |
| Language selection | **`language_switch` (added in this audit)** | `from_language`, `to_language`, `placement` (header or mobile_menu) | The EN / RU links in the header and the mobile menu |

### Duplicate events

One overlap was found. A click on the WhatsApp button in the hero, the CTA
banner, the mobile action bar or the floating button sends **both**
`whatsapp_click` and `click_whatsapp`. They have different names, so GA4 does
not double-count either one, but adding the two together would.

- Use **`click_whatsapp`** as the single WhatsApp number: it covers every
  WhatsApp link on the site.
- `whatsapp_click` was left in place because existing GA4 reports or key
  events may depend on it and the property could not be inspected. Once the
  owner confirms nothing uses it, it can be removed in a small follow-up.

`generate_lead` fires once per successful enquiry (after the server's
confirmation), and `enquiry_start` once per form per page view. No other
duplicates were found.

## Search Console read, 17 December 2026

The owner ran a read-only report in Search Console (domain property
`jetset-travel.com`) in their own browser and passed the results on.
Nothing was changed, submitted or requested for indexing. Click, impression
and position figures are kept out of this repository because it is public;
the owner holds them.

| Check | Result |
|---|---|
| Sitemap | `sitemap.xml` is the only one submitted: status Success, 112 pages discovered (the site has 112), last read 12 December 2026 |
| Indexed pages | 116 |
| Not indexed | 77: 68 "Page with redirect", 5 "Alternate page with proper canonical tag", 3 "Excluded by 'noindex' tag", 1 "Crawled - currently not indexed" |
| URL Inspection, `/en` and `/ru` | Both are on Google. Live test: page fetch successful, crawl allowed, indexing allowed. Google's chosen canonical is the inspected address |
| Manual actions and security issues | None |

What this means:

- **Google reaches the site normally.** That answers the question left by
  the 403 responses this audit's environment received (finding S11 in
  [08-security-privacy.md](08-security-privacy.md)).
- **"Page with redirect" is not a fault.** The site answers old addresses
  with one permanent redirect, and Google lists every such address under
  this heading. "Validation failed" only means those addresses still
  redirect, which is intended. There is nothing to fix and no reason to
  press "Validate fix" again.
- **The `noindex` pages are expected.** The Russian privacy and terms pages
  are deliberately `noindex` until they are translated. The third address
  is `/llms.txt` (see the follow-up read below).
- **Rating markup.** Google's stored copy of `/en` was crawled at 03:07 on
  17 December, before the markup was removed, and still listed one valid
  review-snippet item. The live test after the removal found none. The
  Review snippets report will therefore fall to zero in the coming weeks;
  that is the expected result of the removal. "Valid" means Google could
  parse the markup. It does not show whether stars were displayed.
- **The performance report covers 16 September to 15 December 2026**, so it
  ends before this audit's changes went live on 17 December. Treat it as
  the "before" baseline and compare the same report four weeks later.
- **Ranking protection extended.** Fourteen of the 25 pages with the most
  clicks were not in `data/do-not-disturb.json`. They were added on
  17 December 2026 (46 addresses now).

### Follow-up read, same day

A second read-only pass answered the questions the first one left open.
Again nothing was changed, submitted or validated.

| Question | Answer |
|---|---|
| Which rich results did Google show? | The search appearance list for the three months has one row, "Translated results". There is no review-snippet row |
| Which four indexed addresses are not in the sitemap? | `/en/hotel-booking-cyprus`, `/en/corporate-travel-cyprus`, `/ru/corporate-travel-cyprus`, `/ru/luxury-travel-cyprus` |
| Which address is "Crawled - currently not indexed"? | `/ru/hotel-booking-cyprus` |
| What is the third `noindex` address? | `/llms.txt` |
| What is under "Page with redirect"? | Of the 20 most recently crawled: 18 are trailing-slash or `http` forms of live pages, one is a Russian blog slug under `/en/blog/`, one is `/en/luxury-travel-cyprus` |

What this means:

- **The rating markup never earned stars.** Google recorded no
  review-snippet appearance in three months of results, so removing the
  markup on 17 December cost nothing in search.
- **The four extra indexed addresses are the "-cyprus" duplicates** that
  were merged into the main service pages on 1 November 2026
  (`src/lib/redirects.ts`). Google last crawled each of them before that
  date, so its index still holds the old copies. Each one now answers with
  a single permanent redirect to the main page, and Google will fold them
  in when it next crawls them. This explains 116 indexed against 112 in
  the sitemap. The same applies to `/ru/hotel-booking-cyprus`, last
  crawled in August. Nothing to fix; the redirects must stay.
- **`/llms.txt` is `noindex` on purpose.** `next.config.ts` sends
  `X-Robots-Tag: noindex` for `ai.txt`, `llms.txt`, `llms-full.txt` and
  `humans.txt`: they are files for machines, not search results.
- **Every listed redirect was checked against the site's own logic.** The
  25 addresses above (the 20 redirects, the four old duplicates and the
  one crawled-not-indexed address) were run through `canonicalize()`.
  Twenty-four go to a live sitemap page in one hop. The twenty-fifth,
  `http://www.jetset-travel.com/`, is upgraded to `https` by the host
  before the site's code runs, which was not tested live from here.
- **In Cyprus the brand searches rank at the top.** The lower worldwide
  averages in the first read came from other countries.

### Third read: the latest 28 days against the 28 before

Also read-only, same day. It compares 18 November to 15 December 2026
with 21 October to 17 November, for the whole site and for `/`, `/en` and
`/ru`. Both periods end before this audit's changes went live.

- **The home address is not handing its results to `/en`.**
  `https://www.jetset-travel.com/` answers with a redirect to `/en` by
  design and Google lists it under "Page with redirect", yet the
  performance report still credits results to it. Both `/` and `/en` have
  slightly fewer clicks in the later period, so nothing is moving from one
  to the other. Most of the home address's lost impressions come from one
  very broad search ("travel agency") that it was shown for briefly; that
  is not a loss worth chasing.
- **The site as a whole had fewer clicks in the later period** while
  impressions held steady and the average position slipped. This happened
  before the audit, so the audit did not cause it.
- **Most of that fall is on the two Schengen hub pages**
  (`/en/schengen-cyprus-2026` and `/ru/schengen-cyprus-2026`).
- **A possible cause, not yet tested.** On 1 November 2026 (commit
  `7da7a8d`) the hub's search title and description were rewritten in both
  languages, from the question "Is Cyprus in Schengen?" to "When will
  Cyprus join Schengen?", and the two business-travel posts were retitled.
  The fall follows that change. It could equally be fading news interest
  in the subject. The two can be told apart: if impressions held while
  position or click rate fell from early November, the wording is the
  likely cause; if impressions fell, demand did.
- **Greek searches reach the home address.** It is shown near the top for
  Greek-language searches for travel agencies in Cyprus, although the site
  has no Greek pages. The numbers are small, but this is the first
  evidence for the Greek pilot this audit proposes for the next six
  months.

Still open: GA4. Also the Schengen question above, which needs a
week-by-week read of those pages across 1 November and their searches in
both periods. Do not change the hub's title or description again until
that read is in: it is a protected ranking page, and the evidence should
come first.

## Bing Webmaster Tools read, 17 December 2026

Read the same way and on the same day: a read-only report from the owner's
browser, nothing changed or submitted. The property is `jetset-travel.com`.
Click, impression and position figures are again left out of this
repository.

| Check | Result |
|---|---|
| Sitemap | `sitemap.xml`: status Success, 112 addresses discovered, last crawled 15 December 2026 |
| Crawl summary | 88 indexed, 0 errors, 0 warnings, 1 excluded (89 addresses known) |
| Crawl errors | None: 0 dead links, 0 server errors (Bing counts 403 here), 0 blocked by robots.txt, 0 `noindex` |
| URL Inspection, `/en` | Indexed; page fetch successful; crawl and indexing allowed; last crawl attempt 17 December 2026. Markup found: `TravelAgency`, `WebSite` and OpenGraph, with no errors or warnings |
| IndexNow | The 12 addresses submitted on 17 December 2026 (two submissions of six) are shown as received |

What this means:

- **Bing reaches the site normally.** No address is blocked or failing,
  which settles the Bing half of finding S11 in
  [08-security-privacy.md](08-security-privacy.md).
- **Bing already sees the page without the rating markup.** Its copy of
  `/en` was crawled on the day of the removal and lists only `TravelAgency`
  and `WebSite`.
- **Bing indexes 70 of the sitemap's 112 pages.** Site Explorer's count of
  88 includes 18 redirects (see the follow-up read below).
- **Bing sends far less traffic than Google** (figures with the owner). Its
  index still matters because Copilot draws on it.
- **IndexNow has been over-used.** Bing's report shows 273 submissions
  between 24 October and 12 December 2026 for a site of 112 addresses, of
  which it crawled 98. Submit only addresses whose content changed, as was
  done on 17 December. `npm run indexnow` with no arguments submits the
  whole sitemap, so name the changed paths instead.

### Follow-up read: which pages Bing has indexed

A second read-only pass listed every address in Bing's Site Explorer. The
list was compared with the site's own sitemap (`src/app/sitemap.ts`).

| Group | Count | What it is |
|---|---|---|
| Live pages indexed | 70 | All 70 are in the sitemap |
| Labelled "Indexed" but redirecting | 18 | The home address, the merged "-cyprus" duplicates, wrong-language blog slugs and similar. Bing stored some of them with code 308, from before 1 November, when these redirects became 301 |
| Excluded | 1 | `/images/jetset-logo.svg`, an image file, not a page |
| Sitemap pages not indexed | 42 | 32 new pages and 10 older Russian pages (below) |

- **32 of the 42 are five days old.** The eleven landing pages and five
  blog guides published on 12 December 2026, in both languages. Bing last
  read the sitemap on 15 December. Google has already indexed them.
  Nothing to do but wait.
- **10 older Russian pages are not in Bing's index:** `/ru/corporate-travel`,
  `/ru/hotel-reservations`, `/ru/luxury-travel`, `/ru/vip-services`,
  `/ru/aviabilety-kipr`, `/ru/faq`, `/ru/quote`, `/ru/blog`,
  `/ru/blog/korporativnye-komandirovki-kipr-gid` and
  `/ru/blog/lyuks-puteshestviya-s-kipra-2026-gid`. Their English
  counterparts are indexed. Nothing in the site holds them back: they are
  in the sitemap, are not `noindex`, and `robots.txt` blocks only `/api/`
  and `/_next/data/`. Bing's reason is not visible from Site Explorer.
- **The redirects were checked against the site's own logic.** Fifteen of
  the 18 go to a live sitemap page in one hop through `canonicalize()`.
  Of the other three, the `http` home address is upgraded by the host
  first; `/en/quote?type=luxury` is a live page whose canonical tag points
  to `/en/quote`; and `/ru/blog/korporativnye-komandirovki-kipr-gid` is a
  live page on the `www` host (Site Explorer omits the host prefix, so
  Bing's entry is probably the address without `www`).
- **The excluded address needs no action.** Bing files the logo image
  under "guidelines issues" because it is not a web page.

Still open on Bing: why the 10 older Russian pages are not indexed (Bing's
URL Inspection of two or three of them would say); and why Bing's
inspection shows an empty canonical field for `/en` (Bing flags no issue,
and Google reads the page's canonical tag correctly). Do not submit the 42
pages to IndexNow: their content has not changed, and IndexNow has already
been over-used on this site.

## Set-up steps for the owner (accounts; none done in this audit)

1. **Search Console**: verify `https://www.jetset-travel.com` as a Domain
   property (DNS record), submit `/sitemap.xml`, and add a second owner.
   This is the single most valuable missing data source: it shows real
   queries, positions, clicks and indexing problems.
2. **Bing Webmaster Tools**: import the site from Search Console. Bing feeds
   several AI assistants.
3. **GA4 key events**: mark only `generate_lead` as a key event. Do **not**
   mark `click_whatsapp`, `click_phone` or `click_email` as key events
   alongside it; report them as "contact intent" instead.
4. **GA4 custom dimensions** (event scope): `form_name`, `travel_type`,
   `link_region`, `cta_type`, `location`, `placement`, `from_language`,
   `to_language`, `reason`. Without these the parameters above are collected
   but cannot be used in reports.
5. **GA4 settings**: data retention 14 months (the longest a standard GA4
   property allows; the privacy policy currently says "up to 26 months", see
   `08-security-privacy.md`, S13); exclude internal traffic (office IP); link
   Search Console; confirm Google Signals and ads personalisation stay off
   (no advertising consent is collected).
6. **Google Business Profile links**: use tagged links so Maps visits are
   visible in GA4:
   - Website button: `https://www.jetset-travel.com/en?utm_source=google&utm_medium=organic&utm_campaign=gbp-listing`
   - Appointment / quote link: `https://www.jetset-travel.com/en/quote?utm_source=google&utm_medium=organic&utm_campaign=gbp-quote`
7. **Yandex Webmaster and Metrica**: worth adding for the Russian-speaking
   audience. Metrica sets cookies and its optional session replay records screens, so
   it must stay behind consent and be named in the privacy policy first.
8. **Vercel Web Analytics**: a higher plan keeps more history and supports
   custom events. Decide after GA4 and Search Console are working; they may
   be enough.

## How to measure qualified leads

The website can count enquiries. Only the business can say which were
qualified and which became bookings. A simple weekly routine closes the gap:

1. Every enquiry email already shows the form, the page it was sent from,
   the first page of the visit, the referring site and any campaign tags.
2. Keep one spreadsheet (or CRM) row per enquiry: date, form, source,
   service, **qualified (yes/no)**, **booked (yes/no)**, booking value.
   WhatsApp and phone enquiries are added by hand with "how did you find us?".
3. Review monthly: enquiries, qualified rate and booked value **by source**
   (Google organic, Google Maps, direct, referral, AI assistants) and **by
   service**.

### KPIs

| KPI | Source | Note |
|---|---|---|
| Organic clicks and impressions, by query group (brand / corporate / visa / luxury / Russian) | Search Console | Starts once access exists |
| Enquiries per month, by form and by service | GA4 `generate_lead` | Consenting visitors only; the enquiry emails are the full count |
| Contact-intent clicks (WhatsApp, phone, email) | GA4 | Report separately from enquiries |
| Enquiry rate = enquiries ÷ sessions on service pages | GA4 | Compare month on month, not against other sites |
| Form completion = `generate_lead` ÷ `enquiry_start`, per form | GA4 | Shows which form loses people |
| Form error rate = `form_error` ÷ `form_submit` | GA4 | Should stay near zero |
| Qualified-lead rate and booked value by source | Spreadsheet / CRM | The number that matters commercially |
| Google Business Profile calls, direction requests, website clicks | GBP Insights | |
| Core Web Vitals (LCP, INP, CLS) for real visitors | Search Console | Lab values are in `07-ux-cro-performance.md` |
| Share of Russian-language sessions; `language_switch` count | GA4 | Shows whether visitors land in the wrong language |

No targets are set here: there is no baseline yet. Set targets after the
first full month of Search Console and GA4 data.

## Privacy rules to keep

- No personal data in any event parameter or page URL. New forms must reuse
  the existing helpers in `src/lib/analytics/gtag.ts`.
- `reason` on `form_error` is a fixed code, never the visitor's text.
- Campaign tags are limited to `utm_*`; ad click IDs are reduced to yes / no.
- Any new analytics tool goes behind the consent banner and into the privacy
  policy before it is switched on.
