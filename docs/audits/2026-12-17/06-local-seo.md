# Local SEO, Google Maps and citations — 17 December 2026

Everything in this file is an action for the business owner in an external
account (Google Business Profile, directories). Nothing external was changed.
No Google Business Profile, Search Console or Bing Places access was available
in this session, so the profile's categories, live rating, hours and claimed
status are **not verified**.

## 1. The main problem: three different phone numbers

| Where | Phone shown |
|---|---|
| Website, schema, llms.txt | +357 99 478 073 and +357 99 310 993 (mobiles) |
| Deputy Ministry of Tourism register (PDF dated 21 Jan 2026), Visit Cyprus profile, 2GIS, Cybo, travel-agents.info, cyprushighlights.com | **+357 26 911095** (landline), fax 26 912264 |
| Central Bank of Cyprus payment-agent register | 26 911208 / 26 911095 |
| Yandex Maps, cyprusinfo.ai | +357 99 478 073 |

The landline that the government register and most directories carry appears
nowhere on the website. Search engines reconcile a business by name, address
and phone; a split like this weakens the match between the site and the map
listing.

**Owner decision needed (one of):**

- The landline still works → tell us and it is added to the site footer,
  contact page, schema and llms.txt (a small code change), then keep it in
  directories.
- The landline is retired → ask the Deputy Ministry of Tourism and Visit
  Cyprus to replace it with +357 99 478 073, then correct 2GIS and the
  scraper directories below.

## 2. Citations found

| Directory | URL | Name shown | Address shown | Phone shown | Website shown | Problem |
|---|---|---|---|---|---|---|
| Deputy Ministry of Tourism list (PDF, 21 Jan 2026) | visitcyprus.com/wp-content/uploads/2026/01/TRAVEL_AGENCIES_21.1.2026_EN.pdf | JETSET K&K TRAVEL LTD | PAFOS (district only) | 26911095, fax 26912264 | www.jetset-travel.com | Landline not on site |
| Visit Cyprus profile | visitcyprus.com/travel-agencies/jetset-kk-travel-ltd/ | Jetset K&K Travel Ltd | 26A, Agapinoros Str., 8049 | 26911095, fax 26912264 | www.jetset-travel.com | Landline; licence number not shown |
| 2GIS | 2gis.com.cy/cyprus/firm/70000001026993132 | JETSET K & K TRAVEL (LTD) | Agapinoros, 26a, Pafos, 8049 | +357 26911095 | none (Facebook only) | Landline; website missing |
| Yandex Maps | yandex.com/maps/org/jetset_travel/161015001414/ | Jetset Travel | Paphos, Agapinoros Street | +357 99 47 80 73 | www.jetset-travel.com | No "26A", no postcode, "No reviews yet" |
| LinkedIn | linkedin.com/company/jetsetcyprus | JETSET K&K TRAVEL LTD | 26A Agapinoros, Paphos 8049 | none | www.jetset-travel.com | No phone; 24 followers |
| cyprustravelagencies.com | cyprustravelagencies.com/jetset-travel-agency | JetSet Travel Agency | Agapinoros 26A, Floor 1st, Paphos 8049 | none ("(+357) 0" on the list page) | jetset-travel.com | Phone missing; hours wrong (Mon–Fri 09–13, 15–18:00; Sat closed) |
| cyprusinfo.ai | cyprusinfo.ai/jetset-travel-paphos | JetSet Travel Paphos | 26 Agapinoros, 8049 Paphos | +357 99 478073 | jetset-travel.com | "26" not "26A"; hours 00:00–23:59 daily; Instagram shown as JETSET.CY |
| travel-agents.info | travel-agents.info/el/l/2084/… | Jetset K&K Travel Ltd | 26A, Agapinoros Str., Paphos | 26911095, fax 26912264 | **www.jetset.com.cy** | Old domain; landline; no postcode; hours Mon–Fri 10–18 |
| cyprushighlights.com | Paphos agencies page | JETSET K&K TRAVEL LTD | ΠΑΦΟΣ | 26911095 / 26912264 | www.jetset-travel.com | Shows a personal email on another domain |
| Cybo (search snippet only) | cybo.com | Jetset Travel Agency | Agapinoros 26A, Paphos 8049 | +357 26 911095 | jetset-travel.com | Landline; filed under travel agencies **and notary** |
| Polomap, TextMap (titles only) | cy.polomap.com | "JETSET TRAVEL AGENCY - АвияКасса БИЛЕТЫ - Certifying Officer - НОТАРИУС" | 26A Agapinoros, Paphos 8049 | 26 911095 | not seen | Keyword-stuffed old name; landline |
| Old Google site | jetset-travel-agency-certifying-officer.business.site | "JETSET TRAVEL AGENCY - AIR TICKETS - HOTELS - MONEY TRANSFERS - CERTIFYING OFFICER" | — | — | — | Now 404 but still indexed |
| Facebook | facebook.com/JETSETCYPRUS | "JetSet Travel Paphos" (snippet) | not readable | not readable | not readable | Behind a login wall |
| Telegram | t.me/jetsetnotis | personal account | — | — | — | A personal account, not a brand channel |

Could not be read: Instagram (rate-limited), Tripadvisor, Yelp, Foursquare,
Cybo/Polomap pages themselves (403), Apple Maps, Bing Places, the IATA agency
lookup.

### Name variants in circulation

"JetSet Travel Cyprus" (website), "JetSet Travel Agency - Paphos" (the Maps
link on the website resolves to this), "JETSET K&K TRAVEL LTD" (legal),
"JetSet Travel Agency", "JetSet Travel Paphos", plus the old keyword-stuffed
name. Pick one public name — recommended: **JetSet Travel Agency – Paphos**
if that is what the Google profile shows, with "JetSet K&K Travel Ltd" only as
the legal name — and use it identically everywhere. A profile name must be the
real-world business name; keyword-stuffed names risk suspension.

## 3. Old domain jetset.com.cy

- `https://www.jetset.com.cy` and `https://jetset.com.cy` return **HTTP 200**
  with an "under construction" placeholder (title "Jetset Travel Ltd", one
  image, `logo_under_constr.gif`). There is **no redirect** to
  jetset-travel.com.
- `http://` versions return a hosting bot-challenge page, also no redirect.
- The domain is still listed as the website on travel-agents.info and is the
  email domain everywhere (info@jetset.com.cy).

**Recommendation (DNS/hosting — owner action, not done here):** 301-redirect
every `jetset.com.cy` web request to `https://www.jetset-travel.com/en`,
leaving mail (MX) records untouched. Today the domain that customers see in
every email shows a dead placeholder.

## 4. Same-name confusion

- In Cyprus the licensed-agency register has no other "Jetset". Closest name:
  JETLINE TRAVEL LIMITED (Limassol).
- Abroad there are several: Jetset & Travel (jetsetandtravel.com, US — a
  near-identical domain), Jetset World Travel (US), JetSet Travel Agency
  (Norcross GA — the same string several Cyprus citations use), Jetset Travel
  Inc. (Delaware), Jetset Travel Australia (closed).
- Consequence: "Jetset Travel" alone is not a distinctive query. Always pair
  the brand with **Cyprus** or **Paphos** in titles, profiles and directory
  names. The site already does this.

## 5. Google Business Profile — recommended settings

To be checked against the live profile by the owner; none of this could be
read from outside.

| Field | Recommendation |
|---|---|
| Name | The real trading name only, no services or keywords |
| Primary category | Travel agency |
| Secondary categories | Only what is truly offered: Airline ticket agency, Cruise agency, Visa consultant, Corporate travel service (confirm each exists in the category list when editing) |
| Phone | One primary number, identical to the website |
| Hours | Mon, Tue, Thu, Fri 09:00–13:00 and 15:00–18:30; Wed and Sat 09:00–13:00 (as on the website) — add holiday hours before each public holiday |
| Website link | `https://www.jetset-travel.com/en?utm_source=google&utm_medium=organic&utm_campaign=gbp` so Maps visits are separable in analytics |
| Appointment link | `https://www.jetset-travel.com/en/quote?utm_source=google&utm_medium=organic&utm_campaign=gbp` |
| Services | One entry per real service with a 1–2 sentence description; mirror the website's service names |
| Description | See draft below |
| Languages | English, Russian, Greek (as actually spoken in the office) |
| Photos | Shopfront from the street, entrance, interior, team, IATA certificate; add 3–5 new real photos a month |
| Posts | One a week: a dated fare or cruise departure, a visa rule change, an office notice |
| Q&A | Seed the five most-asked questions (parking, Saturday hours, Russian-speaking staff, visa appointments, WhatsApp number) |

**Draft description (owner to confirm every fact before use):**

> JetSet Travel is an IATA-accredited travel agency in Paphos, Cyprus, serving
> companies and private travellers since 2006. We book flights from Larnaca
> and Paphos, corporate travel, cruises, hotels and tailor-made luxury
> holidays, and help prepare visa applications. English, Russian and Greek
> spoken. Visit us at 26A Agapinoros Street or message us on WhatsApp for a
> quote.

## 6. Reviews

- The site states 4.9 from 66 Google reviews (checked by the owner's team on
  22 Oct 2026). Third-party snippets seen in this audit showed 5.0/50 and
  4.9/63 on older pages — consistent, not verified live.
- **Yandex Maps shows "No reviews yet"** — the Russian-speaking audience's
  default map. Ask Russian-speaking clients to review there.
- Ethical review process: after each completed trip, send one message with a
  direct review link (Google: the profile's "Ask for reviews" short link;
  Yandex: the organisation page). Ask everyone, not only happy clients. No
  incentives, no review gating, no staff or family reviews, no scripted text.
  Reply to every review within two working days, by name.
- Google's own rule (review-snippet documentation): a business that marks up
  reviews of itself on its own site is **not eligible for stars**. The site
  correctly shows the rating as visible text without review markup; keep it
  that way.

## 7. Missing citations worth adding (all free unless noted)

| Directory | Why | Cost |
|---|---|---|
| Bing Places | Feeds Bing, Copilot and DuckDuckGo maps | Free |
| Apple Business Connect | Apple Maps on every iPhone | Free |
| ACTTA (Association of Cyprus Travel Agents) | Trade-body directory; none of the 128 members listed is JetSet | Membership fee |
| Pafos Chamber of Commerce (pcci.org.cy) | Local authority link; members directory | Membership |
| Europages | B2B profile for the corporate side | Free tier |
| CyprusExpat.co.uk | Expat audience; one free listing | Free |
| CyprusAlive yellow pages | Local directory | Not stated |
| Paphos Life directory | Paphos residents and expats | Not stated |
| Trustpilot | No profile exists; claim it so nobody else does | Free tier |
| Tripadvisor | Not found in site-restricted searches | Free |

## 8. Local links and PR (real organisations, no paid link schemes)

1. **Visit Cyprus profile** — already links to the site; fix the phone there
   first, since scrapers copy it.
2. **ACTTA** and **Pafos Chamber** — membership brings directory links and
   news sections.
3. **Cyprus Shipping Chamber** (csc-cy.org) — "Domestic Associate Members"
   covers service providers to shipping companies; an air-ticket firm is
   already an associate. Relevant only if marine/crew travel is offered.
4. **Cyprus Mail** (Tourism and Company News sections) and **Cyprus Business
   News** — pitch a dated, useful story (e.g. the Schengen timeline for
   Cyprus companies), not an advert.
5. **Vestnik Kipra** and **Uspeshny Biznes** — Russian-language press with a
   business readership; ask which placements are editorial.
6. **Client and supplier pages** — corporate clients' "our partners" pages,
   hotels and DMCs JetSet books regularly.

## 9. Location pages

The site has a Paphos page (real office) and a Limassol corporate page (a
service area, written as "we serve Limassol companies from Paphos"). Keep it
that way: no pages that imply an office in Limassol, Larnaca or Nicosia, and
no mass-generated town pages.

## 10. The GitHub repository is public

`hugelifecy-arch/jetset-travel` is a public repository (checked through the
GitHub API on 17 December 2026) and appears in search results. The internal
playbooks, audit notes and this folder are therefore publicly readable.
Decide whether that is intended. Before switching it to private, check
that your Vercel plan deploys from private repositories for this account
type.

**Update, 17 December 2026.** Decided: the repository stays public. The
reasons are under finding S1 in
[08-security-privacy.md](08-security-privacy.md). The same check found that
GitHub Pages is switched on, so the documents in this folder are also
served as web pages under `hugelifecy-arch.github.io/jetset-travel/`
(finding S14). Unpublishing that Pages site is recommended.
