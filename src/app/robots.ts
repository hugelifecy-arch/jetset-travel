import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN } from "@/lib/seo";

// Common allow/disallow rules shared by every user-agent block.
const COMMON_ALLOW = ["/", "/_next/static/"];
const COMMON_DISALLOW = ["/api/", "/_next/data/"];

// AI search / LLM crawlers — kept as an explicit opt-in list (functionally
// covered by the `*` wildcard, but the explicit allow is a public signal
// that the site welcomes AI-assisted search and citation).
// Tokens checked against each vendor's own documentation on 17 Dec 2026.
// Search-index and user-initiated fetchers are separate tokens from the
// training crawlers, so each is named (tests/seo-robots.test.js).
const AI_CRAWLERS = [
  // OpenAI: training / ChatGPT search index / user-initiated fetch
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic: training / search index / user-initiated fetch
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  // Perplexity: search index / user-initiated fetch
  "PerplexityBot",
  "Perplexity-User",
  // Google Gemini and Apple Intelligence controls (not crawlers themselves)
  "Google-Extended",
  "Applebot-Extended",
  // Amazon, Meta AI search, DuckDuckGo answers, Mistral search
  "Amazonbot",
  "Amzn-SearchBot",
  "meta-webindexer",
  "DuckAssistBot",
  "MistralAI-Index",
  "MistralAI-User",
  // Common Crawl
  "CCBot",
  // Older tokens some tools still send; harmless to keep.
  "Claude-Web",
  "anthropic-ai",
  "cohere-ai",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Default rule — covers every bot not explicitly listed below.
      {
        userAgent: "*",
        allow: COMMON_ALLOW,
        disallow: COMMON_DISALLOW,
      },
      // AI search engine crawlers — explicitly welcomed.
      {
        userAgent: AI_CRAWLERS,
        allow: COMMON_ALLOW,
        disallow: COMMON_DISALLOW,
      },
      // Russian-market crawlers. No Crawl-delay and no Host: Yandex ignores
      // both (crawl rate is set in Yandex Webmaster; the main mirror comes
      // from the 301/308 redirects), and Webmaster flags them as obsolete.
      {
        userAgent: ["Yandex", "YandexBot", "Mail.RU_Bot"],
        allow: COMMON_ALLOW,
        disallow: COMMON_DISALLOW,
      },
    ],
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
  };
}
