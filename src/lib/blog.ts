import fs from "fs";
import path from "path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export const BLOG_CATEGORIES = [
  "all",
  "corporate-travel",
  "luxury",
  "visas-guides",
  "cyprus",
  "cruises",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

/**
 * Pixel size of every blog cover file. Declared in og:image and BlogPosting,
 * so tests/blog-cover-images.test.js checks each file against it.
 */
export const BLOG_COVER_WIDTH = 1600;
export const BLOG_COVER_HEIGHT = 900;

export interface BlogPostFrontmatter {
  /** Article headline: the H1, BlogPosting headline and breadcrumb label. */
  title: string;
  /**
   * Optional complete <title> when the search title should differ from the
   * H1 (e.g. the H1 is too long for search results). Used as written, with
   * no suffix added; must be at most 65 characters (tests/seo-titles.test.js).
   * og:title and twitter:title keep `title`.
   */
  seoTitle?: string;
  description: string;
  date: string;
  /** Optional — when the article was last materially updated. Falls back to `date`. */
  dateModified?: string;
  author: string;
  slug: string;
  /** Cover photo in public/. Must be BLOG_COVER_WIDTH x BLOG_COVER_HEIGHT. */
  image: string;
  /**
   * Optional description of what the cover photo shows, in the post's own
   * language. Used on the article page and in the social image tags; falls
   * back to `title`. Name a place only when the photo's location is verified
   * (docs/image-sources.md).
   */
  imageAlt?: string;
  category: BlogCategory;
  tags: string[];
  locale: string;
  status: "draft" | "published";
  translationSlug?: string; // slug of the equivalent post in the other language
}

export interface BlogPost {
  frontmatter: BlogPostFrontmatter;
  content: string;
}

function estimateReadTime(content: string): number {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

/* Parse-once cache. Post files are immutable at runtime (new content ships
   via redeploy), and every page/sitemap call re-walked the directory —
   noticeable at build time where dozens of pages each call getAllPosts.
   Disabled in development so content edits show up without a restart. */
let postsCache: (BlogPost & { readTime: number })[] | null = null;

function readAllPosts(): (BlogPost & { readTime: number })[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md"));

  return files.map((filename) => {
    const filePath = path.join(BLOG_DIR, filename);
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);
    const frontmatter = data as BlogPostFrontmatter;
    // YAML reads an unquoted `- 2026` tag as a number. The blog search calls
    // tag.toLowerCase(), so one numeric tag crashed /blog the moment a visitor
    // typed in the search box or arrived with ?q= (audit F-19).
    frontmatter.tags = Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [];
    return {
      frontmatter,
      content,
      readTime: estimateReadTime(content),
    };
  });
}

export function getAllPosts(locale?: string): (BlogPost & { readTime: number })[] {
  const useCache = process.env.NODE_ENV === "production";
  const posts = useCache
    ? (postsCache ??= readAllPosts())
    : readAllPosts();

  const filtered = locale
    ? posts.filter((p) => p.frontmatter.locale === locale)
    : posts;

  return [...filtered].sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() -
      new Date(a.frontmatter.date).getTime(),
  );
}

export function getPublishedPosts(locale?: string) {
  return getAllPosts(locale).filter((p) => p.frontmatter.status === "published");
}

export function getPostBySlug(slug: string): (BlogPost & { readTime: number }) | null {
  const posts = getAllPosts();
  return posts.find((p) => p.frontmatter.slug === slug) ?? null;
}

export function getPostsByCategory(category: BlogCategory, locale?: string) {
  const posts = getPublishedPosts(locale);
  if (category === "all") return posts;
  return posts.filter((p) => p.frontmatter.category === category);
}

export function getAllCategories(): BlogCategory[] {
  return [...BLOG_CATEGORIES];
}

/**
 * Posts grouped by category, in the order of the blog filter chips, keeping
 * the incoming order inside each group. Every post is returned exactly once:
 * one whose category is not a known topic lands in a final "all" group rather
 * than being dropped, because the blog index relies on this list to link
 * every post in server-rendered HTML (tests/blog-index-links.test.js).
 */
export function groupPostsByCategory<
  T extends { frontmatter: { category: string } },
>(posts: readonly T[]): { category: BlogCategory; posts: T[] }[] {
  const topics = BLOG_CATEGORIES.filter((c) => c !== "all");
  const groups = topics.map((category) => ({
    category: category as BlogCategory,
    posts: posts.filter((p) => p.frontmatter.category === category),
  }));
  const known = new Set<string>(topics);
  groups.push({
    category: "all",
    posts: posts.filter((p) => !known.has(p.frontmatter.category)),
  });
  return groups.filter((g) => g.posts.length > 0);
}

export function getPostTranslationSlug(slug: string): { en?: string; ru?: string } {
  const post = getPostBySlug(slug);
  if (!post) return {};

  const locale = post.frontmatter.locale;
  const translationSlug = post.frontmatter.translationSlug;
  // hreflang may only point at a live page: a draft translation 404s
  // (generateStaticParams skips drafts), so treat it as untranslated.
  const translation = translationSlug ? getPostBySlug(translationSlug) : null;
  const translated =
    translation?.frontmatter.status === "published" &&
    translation.frontmatter.locale !== locale;

  if (translationSlug && translated) {
    // Paired post exists in the other language
    if (locale === "en") {
      return { en: slug, ru: translationSlug };
    }
    return { en: translationSlug, ru: slug };
  }

  // Single-language post
  if (locale === "en") {
    return { en: slug };
  }
  return { ru: slug };
}
