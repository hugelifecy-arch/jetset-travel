# Security, privacy and GDPR review — 17 December 2026

Scope: a code and configuration review of the repository, the Vercel project
settings readable through the Vercel connector, and the repository's own
mocked form test. **No intrusive testing was run against production**, no
real enquiry was sent, and no secret values were read (the repository's
settings block reading `.env*` files; only the *names* of production
environment variables were listed).

Items marked **Legal** are wording or compliance decisions for the business
owner and, where noted, a lawyer or data-protection adviser. This document is
not legal advice.

## What is in good shape (verified in code)

| Area | What the site does |
|---|---|
| Transport | HSTS for two years with `includeSubDomains; preload`; `upgrade-insecure-requests` in the CSP. |
| Framing and sniffing | `X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`, `X-Content-Type-Options: nosniff`. |
| Permissions | Camera, microphone, geolocation and interest-cohort disabled. |
| Preview deployments | `X-Robots-Tag: noindex` on the `*.vercel.app` host, so previews are not indexed. |
| Form endpoints (4) | Input validated with zod schemas; rate limit per IP (Upstash Redis in production); honeypot field that returns a fake success; minimum time-to-submit check; reCAPTCHA v3 with an allowed-hostname list; gibberish filter. |
| Form test | `npm run test:forms` starts the production build with mocked email and CAPTCHA providers: **74 checks pass, no external email or CAPTCHA request sent.** |
| Consent | Analytics (GA4, Vercel Analytics) load only after the visitor accepts analytics cookies. "Accept All" and "Reject Non-Essential" sit side by side at the same size. A control in the footer and on the privacy page reopens the preferences. |
| Analytics payloads | Event helpers send form names, link positions and language codes only. No name, phone, email, passport or message text is sent to analytics (checked in `src/lib/analytics/gtag.ts` and its call sites). |
| Enquiry attribution | Landing page, referrer host and `utm_*` tags go only into the staff notification email, are re-validated on the server, and are stored in `sessionStorage` only with analytics consent. |
| Dependencies | `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities before and after. One moderate, development-only advisory (semver) was fixed with `npm audit fix` (lock file only). |
| External links | No `target="_blank"` link without `rel="noopener"` (crawl of all 112 pages). |

## Findings

| # | Finding | Risk | Recommendation | Status |
|---|---|---|---|---|
| S1 | **The GitHub repository is public** (checked through the GitHub API on 17 December 2026). It holds the site's code and also business documents: audits, keyword and content plans, competitor notes and the owner to-do list. | Competitors and anyone else can read all of it, including this folder. | Decide whether the repository should be private (first check that the Vercel plan deploys from private repositories for this account type). Until then, keep anything commercially sensitive out of committed files. | **Decided 17 December 2026: stays public** (the owner left the choice to this audit; setting not changed). Reasons below the table |
| S2 | **Russian privacy policy and terms are placeholders.** `/ru/privacy` and `/ru/terms` show a "translation pending" notice and are set to `noindex`. | Russian-speaking customers are asked for personal data without the policy in their language (GDPR transparency). | Commission a professional legal translation; then remove the `noindex` and add the `ru` hreflang. | **Legal**; awaiting owner |
| S3 | **Privacy policy does not name the processors.** The policy describes categories (payment processors, analytics) but does not name Google Analytics, Google reCAPTCHA, the email provider, the rate-limit store or the hosting provider. | Transparency gap; Google's reCAPTCHA terms require disclosure of its use. | Add a short "Who processes your data" table naming each service, its purpose and where data goes. | **Legal** wording; draft available on request |
| S4 | **reCAPTCHA terms changed on 2 April 2026.** Google now states the site owner is the sole data controller for reCAPTCHA data and recommends removing references to Google's own Privacy Policy and Terms from the site's reCAPTCHA notice, and describing the use as security, fraud and abuse prevention. The check sets a necessary cookie (`_GRECAPTCHA`). | Out-of-date notice wording. | Review the reCAPTCHA notice and the cookie section against Google's current FAQ. | **Legal** wording |
| S5 | **CSP allows `'unsafe-inline'` and `'unsafe-eval'` for scripts.** | Weakens protection against injected scripts. The site has no user-generated content, so exposure is limited. | Move to a nonce-based CSP. This changes how every page is rendered (static pages become dynamic unless handled carefully) and can break analytics and reCAPTCHA, so it must be built and tested on a preview deployment first. | Recommended; not changed |
| S6 | **CSP lists hosts that are not in use** (Yandex Metrica, Facebook, Clarity): the corresponding IDs are not set in production. | Unneeded allowances. | Remove them when the CSP is reworked, or keep them if those tools will be switched on (see the measurement plan). | Recommended |
| S7 | **Rate limiting depends on two environment variables.** Without the Upstash variables the limiter logs a warning and skips the check (the honeypot, timing, reCAPTCHA and gibberish checks still run). Both variables are set in production today. | A future configuration mistake would remove the per-IP limit with only a log line to show for it. | Add an uptime or deploy check that fails if the variables are missing in production. | Recommended |
| S8 | **Consent banner covers about 35% of a phone screen** on first visit together with the action bar. | UX, not security. Shortening it changes consent wording. | See `07-ux-cro-performance.md`. | **Legal** + owner |
| S9 | **Vercel Web Analytics is behind the consent gate.** It is cookieless, so counting it without consent may be lawful, which would give complete traffic figures. | Under-counting today (only consenting visitors are measured). | Ask the data-protection adviser whether cookieless, aggregate measurement can run without consent in Cyprus. Do not change without that answer. | **Legal** |
| S10 | **A founder's personal Telegram account is published** in the structured data (`sameAs`) and Russian pages link to it. | Personal account exposure; staff turnover. | Create a business Telegram account or channel and switch the links. | Owner decision |
| S11 | **Production returned 403 to this environment.** The site's firewall or Vercel's automatic protection refused requests from this cloud container. | Unknown whether any legitimate crawler or monitoring service is affected. Vercel documents that verified search and AI crawlers pass its bot protection. | After deployment, test with Search Console's URL Inspection, Bing's URL inspection and the robots testers. | **Google confirmed 17 December 2026:** live URL Inspection tests of `/en` and `/ru` fetched successfully (see 09-measurement-plan.md). **Bing confirmed the same day:** `/en` is indexed and fetched successfully, and Bing's crawl report lists no address under server errors, which is where it counts 403 |
| S12 | **Consent is remembered for 12 months.** The code keeps the choice for 365 days. `CLAUDE.md` task 4 asks for six months; the older master playbook in `docs/` says 365 days. | The two project documents disagree; how often to re-ask is a compliance choice. | Decide six or twelve months; it is a one-line change. | **Legal** + owner; not changed |
| S13 | **Privacy policy says analytics data is kept "up to 26 months".** A standard GA4 property keeps event data for 2 or 14 months. | Policy text does not match what the tool can do. | Set GA4 retention deliberately and align the policy sentence. | **Legal** wording; GA4 setting not verifiable from here |
| S14 | **GitHub Pages is switched on for the repository.** Its Markdown files are served as web pages under `hugelifecy-arch.github.io/jetset-travel/`. Three addresses were fetched on 17 December 2026 and all returned HTTP 200 with the rendered document: this audit's `README`, `01-technical-seo` and `CLAUDE.md`. The site root shows the repository's `README`. | Internal documents are a website that search engines can crawl, separate from the repository listing. Whether any of these pages is in a search index could not be determined. | Unpublish the Pages site in the repository's Settings → Pages. Nothing in the repository uses that address, and www.jetset-travel.com is served by Vercel, so the live site is not affected. | Owner action (GitHub setting; this session could not read or change it) |
| S15 | **The licence file is MIT.** `LICENSE` was added on 21 April 2026 with the repository owner as copyright holder. It lets anyone copy, change, publish and sell copies of everything in the repository, which includes the site's text. | Reuse of the site's code and copy is permitted, which is unusual for a business website. | Decide whether that is intended. If not, replace the file with an all-rights-reserved notice. Copies already taken keep the rights the licence gave (GitHub shows no forks). | **Fixed 17 December 2026** at the owner's request: `LICENSE` is now an all-rights-reserved notice in the name of JetSet K&K Travel Ltd, with third-party material left under its owners' terms. Standard short wording; not reviewed by a lawyer |

### S1: why the repository stays public

The owner asked for the safer option, on the condition that nothing breaks.
On the evidence below, switching to private would remove safeguards, so the
visibility was left as it is.

- **The gate on `main`.** GitHub's plans page lists "Protected branches"
  and "Code owners" among the features that private repositories only get
  on a paid plan for personal accounts
  (https://docs.github.com/en/get-started/learning-about-github/githubs-plans).
  The owner's GitHub plan could not be read from here. On a free plan, the
  rule that requires a pull request and a passing check before anything
  reaches production may stop being enforced once the repository is private.
- **Secret scanning.** GitHub's documentation says "Public repositories:
  Secret scanning runs automatically for free", and that for private
  repositories owned by a personal account it is not available on ordinary
  plans
  (https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning).
  Both secret scanning and push protection are switched on for this
  repository today.
- **Preview deployments.** Vercel's Git documentation says that, depending
  on the plan, a deployment from a private repository is prevented when the
  commit author is not the owner of the Vercel account
  (https://vercel.com/docs/git). Commits made by coding agents carry the
  agent's name as author, so their preview deployments could stop.
- **What staying public costs.** The code, the playbooks and these audit
  files stay readable by anyone. No secret is exposed (see the scan below),
  and commercially sensitive figures were kept out of committed files.

If the repository should become private later: first confirm that the
GitHub plan covers protected branches in private repositories, then test
one preview deployment from an agent's branch before relying on it.

### Secret scan of the full history

Run on 17 December 2026 against all 765 commits on `main` (86,531 added
lines): a pattern scan for 19 kinds of key and token (cloud, e-mail,
payment, chat and Git-hosting providers, private key blocks, and generic
`SECRET=` / `API_KEY=` style assignments), plus a search for sensitive file
names ever committed (`.env` files, key and certificate files, credential
files). Result: no matches. The scanner was first checked against two
planted fake keys and found both. A pattern scan cannot rule out a secret
written in an unusual format.

## Not found

- No secrets, API keys or tokens committed, in the current files or in the
  commit history (scan above).
- No form posts to a third-party domain; all four post to the site's own
  `/api/*` routes (`form-action 'self'`).
- No mixed content, no inline event handlers on external links.

## Data-handling summary for the owner

| Data | Where it goes | Notes |
|---|---|---|
| Enquiry form contents (name, email, phone, trip details) | Staff notification email through the email provider | Not stored in a database by the website. Not sent to analytics. |
| IP address | Rate-limit store, short-lived | Used only to limit repeated submissions. |
| reCAPTCHA signals | Google | Loaded when a visitor interacts with a form. |
| Analytics events | Google Analytics 4 and Vercel Web Analytics, only with consent | No personal data in event parameters. |
| Consent choice | A first-party cookie (`cookie_consent`) | Remembered for 365 days (see S12). |

## What was changed in this audit

- `package-lock.json`: development-only `semver` advisory fixed.
- Nothing else in this area. No security header, CSP rule, consent behaviour,
  legal text or environment variable was changed.
