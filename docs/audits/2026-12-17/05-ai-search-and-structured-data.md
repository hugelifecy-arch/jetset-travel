# AI search, crawler policy and structured data — 17 December 2026

Vendor rules below were read from each vendor's own documentation on
17 December 2026. Where a point could not be confirmed from a primary source,
it says so.

## 1. Can AI systems read the site?

| Check | Result |
|---|---|
| Server-rendered HTML | Yes — all 112 sitemap URLs are statically generated; headings, copy, links and JSON-LD are in the HTML without JavaScript |
| One `<h1>` per page, no skipped heading levels | Verified on all 112 URLs |
| Company facts in plain text (name, address, phones, IATA 14200130, licence 7775, hours) | Present in the footer, contact page, `llms.txt` and JSON-LD |
| Author and review dates on articles | `BlogPosting` on all 50 posts with author and `dateModified` |
| Sources cited on factual pages | Yes on the Schengen hub and the rule-heavy posts (official EU / government links) |
| robots.txt blocks an AI search crawler | No — every crawler gets the same rules (`/api/` and `/_next/data/` only) |
| Production reachable by AI crawlers | **Not verifiable from here.** Requests from this audit's container received HTTP 403 from the hosting edge; the project has no custom firewall rules and Vercel documents that verified bots (Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot) pass its bot protection. Confirm with the URL Inspection tool in Search Console and Bing Webmaster Tools. |

## 2. Crawler tokens (robots.txt)

The site does not block any crawler; the named list in `robots.txt` is a
public "welcome" signal. It listed only training crawlers for OpenAI,
Anthropic and Perplexity. Each vendor now documents **separate** tokens for
its search index and for user-initiated fetches:

| Vendor | Training | Search index | User-initiated fetch | Source |
|---|---|---|---|---|
| OpenAI | `GPTBot` | `OAI-SearchBot` | `ChatGPT-User` | developers.openai.com/api/docs/bots |
| Anthropic | `ClaudeBot` | `Claude-SearchBot` | `Claude-User` | support.claude.com article 8896518 |
| Perplexity | — | `PerplexityBot` | `Perplexity-User` | docs.perplexity.ai/guides/bots |
| Google | `Google-Extended` (control token, no crawler; does **not** affect Search or AI Overviews) | Googlebot | — | developers.google.com/crawling/docs/google-extended |
| Microsoft | — | `bingbot` (also feeds Copilot) | — | Bing Webmaster Guidelines |
| Apple | `Applebot-Extended` (control token) | `Applebot` | — | support.apple.com/119829 |
| Amazon | `Amazonbot` | `Amzn-SearchBot` | `Amzn-User` | developer.amazon.com/amazonbot |
| Meta | `meta-externalagent` | `meta-webindexer` | `meta-externalfetcher` | developers.facebook.com crawler docs |
| DuckDuckGo | — | — | `DuckAssistBot` | duckduckgo.com help pages |
| Mistral | `MistralAI-Training` | `MistralAI-Index` | `MistralAI-User` | docs.mistral.ai/robots |
| Common Crawl | `CCBot` | — | — | commoncrawl.org/ccbot |

**Changed in this PR:** `OAI-SearchBot`, `Claude-SearchBot`, `Claude-User`,
`Perplexity-User`, `Amzn-SearchBot`, `meta-webindexer`, `DuckAssistBot`,
`MistralAI-Index` and `MistralAI-User` were added to the named list. Access
itself is unchanged (they were already allowed by the `*` rule); a test now
fails if a search token is dropped or an AI crawler is given a blanket
`Disallow`. The older `Claude-Web`, `anthropic-ai` and `cohere-ai` tokens are
no longer in the vendors' docs; they are kept because they are harmless.

**Owner decision (not changed):** the site welcomes *training* crawlers too
(`GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`). That is a business
choice — it trades reuse of your content for visibility. If you would rather
allow search and citation but not model training, say so and the training
tokens can be disallowed without affecting search visibility.

**Coming in 2027:** Google and Bing both announced a `__usage_ai-training`
robots.txt token (Bing honours it from 1 February 2027; Google "intends to
support" it in early 2027). Revisit the policy then.

## 3. llms.txt

The site serves `/llms.txt`, `/llms-full.txt` and `/ai.txt` (all `noindex`
via header, so they cannot appear as search results).

- llms.txt is still "a proposal" (llmstxt.org).
- Google: "You don't need to create new machine readable files, AI text
  files, markup, or Markdown to appear in Google Search (including its
  generative AI capabilities), as Google Search itself doesn't use them."
  Keeping one "will neither harm nor help".
- No official statement was found from OpenAI, Anthropic, Microsoft or
  Perplexity that they use llms.txt for search or ranking.

**Verdict: keep, do not invest further.** It costs nothing and is accurate,
but it is not a ranking or citation lever. The one obligation is to keep it
in step with the site (the phone-number decision in `06-local-seo.md` would
change it).

## 4. What actually earns AI citations

Google's current guide for AI features says a page must be indexed and
eligible for a snippet, and that "there's no special schema.org markup you
need to add". So the work is the same as good SEO:

1. **Answer the question in the first paragraph, then explain.** The Schengen
   hub does this ("Short answer: not yet") and is the site's best-performing
   informational page. Use the same pattern on every guide.
2. **Date and source every changeable fact.** "Checked 17 December 2026" plus
   a primary-source link is what makes a claim quotable.
3. **State who is speaking.** Named author, IATA number, licence number and
   years in business on every article.
4. **Publish facts nobody else has.** Fee models, real response times, what a
   Paphos agency can and cannot do. Competitors' blogs are empty or stale
   (`03-competitors.md`), so original, dated Cyprus content has little
   competition.
5. **Keep facts consistent across the web.** AI systems cross-check; the
   three-phone-number split in `06-local-seo.md` is the main inconsistency.

## 5. Structured data review

| Type | Where | Status |
|---|---|---|
| `TravelAgency` (`@id …/#organization`) | Home, About, Private clients | Valid. Name, address, geo, hours, phones, languages, founders, `sameAs`. No rich result exists for TravelAgency itself; it is treated as LocalBusiness. |
| `WebSite` + `SearchAction` | Home | Valid, but Google **removed the sitelinks search box in November 2024**. Harmless; no benefit in Google. Left in place (guarded by an existing test). |
| `Service` | 44 pages | Valid. |
| `FAQPage` | 42 pages | Valid, but the FAQ rich result **stopped showing for all sites on 7 May 2026**. Keep existing markup (it still describes the content); do not add FAQ markup to chase a rich result. |
| `BlogPosting` | 50 posts | Valid; author, publisher, dates, image. |
| `BreadcrumbList` | 110 pages | Valid. |
| `CollectionPage`, `ContactPage`, `TouristTrip`, `Person` | Hub, contact, cruises, about | Valid. |
| JSON-LD parse errors | — | None on 112 URLs. |

### One item for an owner decision: `aggregateRating`

`TravelAgency`, the contact page and the about page carry
`aggregateRating: 4.9 / 66`, taken from the Google Business Profile total.
The figures are real. But Google's review-snippet rules say:

- "If the entity that's being reviewed controls the reviews about itself,
  their pages that use LocalBusiness or any other type of Organization
  structured data are ineligible for star review feature."
- "Don't aggregate reviews or ratings from other websites."

So this markup cannot produce stars in Google, and it sits against the second
rule. `CLAUDE.md` task 10 asked for exactly this markup on the grounds that it
"enables Google to show star ratings" — that was not correct when written and
is not correct now.

**Recommendation:** remove `aggregateRating` (and the `review` array) from the
JSON-LD and keep the rating as visible text with a link to the Google
profile, which is allowed and is what visitors read. It was **not** changed in
this PR because it contradicts a written project instruction; it needs your
decision. Risk of leaving it: low (Google ignores it), but it is the one piece
of markup on the site that conflicts with a published Google guideline.

**Update, 17 December 2026.** The owner decided to remove it.
`aggregateRating` was taken out of the JSON-LD on the home, about and contact
pages in both languages (pull request 315, merged and deployed the same day;
the six pages were then submitted to IndexNow, see section 7). No `review` array was being published, so there was
nothing else to remove. The rating is still shown to visitors as text with a
link to the Google profile, and a new test
(`tests/seo-no-self-serving-rating.test.js`) fails if the markup returns.
Whether any search engine was showing stars for these pages could not be
checked without Search Console access; under Google's rules it was not.

### Three playbook items in `CLAUDE.md` that were out of date

| Task | Said | Current Google documentation |
|---|---|---|
| #1 | Keep `WebSite` "with SearchAction sitelinks search box" | Sitelinks search box removed November 2024 |
| #10 | AggregateRating "enables Google to show star ratings" | Self-serving LocalBusiness ratings are ineligible |
| #18 | Every post should "include FAQ schema" | FAQ rich result ended 7 May 2026 |

None of these is harmful to leave in the code. The playbook should be
updated so nobody builds on them.

**Update, 17 December 2026.** At the owner's request the three items were
corrected in `CLAUDE.md`. Task 10 now records that the rating markup cannot
produce stars in Google, has been removed (see the update above) and must not
be added back.

## 6. Sitemap, hreflang and lastmod

- Google: "Google uses the `<lastmod>` value if it's consistently and
  verifiably … accurate" and ignores `<priority>` and `<changefreq>`. The
  repo already ties `lastmod` to real content changes
  (`src/lib/page-dates.ts`); the two pages changed here were bumped, nothing
  else.
- hreflang: reciprocal on all 112 URLs, each version lists itself, x-default
  points to English. The two Russian legal stubs are `noindex` and excluded.

## 7. IndexNow

The repo has an IndexNow integration (`npm run indexnow`). It reaches Bing,
Yandex, Seznam, Naver, Yep and Amazonbot; Google does not take part.
Nothing was submitted during the audit itself.

**Submitted on 17 December 2026**, after pull request 312 was merged and
deployed and the owner approved it, with `node scripts/indexnow.mjs`:

- `/en/blog`
- `/ru/blog`
- `/en/schengen-cyprus-2026`
- `/ru/schengen-cyprus-2026`
- `/en/blog/cyprus-schengen-2026-business-travel`
- `/ru/blog/kipr-v-shengene-2026-delovye-poezdki`

IndexNow answered HTTP 200 OK. That confirms receipt; each search engine
decides when to crawl the pages again.

**Second submission, 17 December 2026**, after the rating markup was removed
(pull request 315 merged and deployed) and the owner approved it:

- `/en`
- `/ru`
- `/en/about`
- `/ru/about`
- `/en/contact`
- `/ru/contact`

IndexNow again answered HTTP 200 OK.

**Third submission, 18 December 2026**, after the first content-plan article
was published (pull request 325 merged and deployed) and the owner approved
it. The two new pages and the two blog index pages that now link to them:

- `/en/blog/uk-eta-cyprus-residents`
- `/ru/blog/eta-velikobritaniya-dlya-zhitelej-kipra`
- `/en/blog`
- `/ru/blog`

IndexNow answered HTTP 200 OK. Before the submission, `npm run verify:sitemap`
was run against the live site: all 114 sitemap pages passed, including the two
new ones.

## Could not verify

- An official Anthropic statement deprecating `anthropic-ai` / `Claude-Web`.
- An official statement from any AI vendor on llms.txt.
- Whether production serves verified AI crawlers normally (see section 1).
- Actual AI citations of the site: one visitor from perplexity.ai appears in
  the last 30 days of consented analytics; no other AI referrer data exists.
