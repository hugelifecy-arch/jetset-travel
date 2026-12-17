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
| S1 | **The GitHub repository is public** (checked through the GitHub API on 17 December 2026). It holds the site's code and also business documents: audits, keyword and content plans, competitor notes and the owner to-do list. | Competitors and anyone else can read all of it, including this folder. | Decide whether the repository should be private (first check that the Vercel plan deploys from private repositories for this account type). Until then, keep anything commercially sensitive out of committed files. | Owner decision (GitHub setting; not changed) |
| S2 | **Russian privacy policy and terms are placeholders.** `/ru/privacy` and `/ru/terms` show a "translation pending" notice and are set to `noindex`. | Russian-speaking customers are asked for personal data without the policy in their language (GDPR transparency). | Commission a professional legal translation; then remove the `noindex` and add the `ru` hreflang. | **Legal**; awaiting owner |
| S3 | **Privacy policy does not name the processors.** The policy describes categories (payment processors, analytics) but does not name Google Analytics, Google reCAPTCHA, the email provider, the rate-limit store or the hosting provider. | Transparency gap; Google's reCAPTCHA terms require disclosure of its use. | Add a short "Who processes your data" table naming each service, its purpose and where data goes. | **Legal** wording; draft available on request |
| S4 | **reCAPTCHA terms changed on 2 April 2026.** Google now states the site owner is the sole data controller for reCAPTCHA data and recommends removing references to Google's own Privacy Policy and Terms from the site's reCAPTCHA notice, and describing the use as security, fraud and abuse prevention. The check sets a necessary cookie (`_GRECAPTCHA`). | Out-of-date notice wording. | Review the reCAPTCHA notice and the cookie section against Google's current FAQ. | **Legal** wording |
| S5 | **CSP allows `'unsafe-inline'` and `'unsafe-eval'` for scripts.** | Weakens protection against injected scripts. The site has no user-generated content, so exposure is limited. | Move to a nonce-based CSP. This changes how every page is rendered (static pages become dynamic unless handled carefully) and can break analytics and reCAPTCHA, so it must be built and tested on a preview deployment first. | Recommended; not changed |
| S6 | **CSP lists hosts that are not in use** (Yandex Metrica, Facebook, Clarity): the corresponding IDs are not set in production. | Unneeded allowances. | Remove them when the CSP is reworked, or keep them if those tools will be switched on (see the measurement plan). | Recommended |
| S7 | **Rate limiting depends on two environment variables.** Without the Upstash variables the limiter logs a warning and skips the check (the honeypot, timing, reCAPTCHA and gibberish checks still run). Both variables are set in production today. | A future configuration mistake would remove the per-IP limit with only a log line to show for it. | Add an uptime or deploy check that fails if the variables are missing in production. | Recommended |
| S8 | **Consent banner covers about 35% of a phone screen** on first visit together with the action bar. | UX, not security. Shortening it changes consent wording. | See `07-ux-cro-performance.md`. | **Legal** + owner |
| S9 | **Vercel Web Analytics is behind the consent gate.** It is cookieless, so counting it without consent may be lawful, which would give complete traffic figures. | Under-counting today (only consenting visitors are measured). | Ask the data-protection adviser whether cookieless, aggregate measurement can run without consent in Cyprus. Do not change without that answer. | **Legal** |
| S10 | **A founder's personal Telegram account is published** in the structured data (`sameAs`) and Russian pages link to it. | Personal account exposure; staff turnover. | Create a business Telegram account or channel and switch the links. | Owner decision |
| S11 | **Production returned 403 to this environment.** The site's firewall or Vercel's automatic protection refused requests from this cloud container. | Unknown whether any legitimate crawler or monitoring service is affected. Vercel documents that verified search and AI crawlers pass its bot protection. | After deployment, test with Search Console's URL Inspection, Bing's URL inspection and the robots testers. | Unable to verify |
| S12 | **Consent is remembered for 12 months.** The code keeps the choice for 365 days. `CLAUDE.md` task 4 asks for six months; the older master playbook in `docs/` says 365 days. | The two project documents disagree; how often to re-ask is a compliance choice. | Decide six or twelve months; it is a one-line change. | **Legal** + owner; not changed |
| S13 | **Privacy policy says analytics data is kept "up to 26 months".** A standard GA4 property keeps event data for 2 or 14 months. | Policy text does not match what the tool can do. | Set GA4 retention deliberately and align the policy sentence. | **Legal** wording; GA4 setting not verifiable from here |

## Not found

- No secrets, API keys or tokens committed in the files reviewed.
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
