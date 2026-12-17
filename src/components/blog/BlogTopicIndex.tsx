import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { groupPostsByCategory, type BlogCategory } from "@/lib/blog";

const CATEGORY_KEYS: Record<BlogCategory, string> = {
  all: "indexOther",
  "corporate-travel": "categoryCorporate",
  luxury: "categoryLuxury",
  "visas-guides": "categoryVisas",
  cyprus: "categoryCyprus",
  cruises: "categoryCruises",
};

interface IndexPost {
  frontmatter: { slug: string; title: string; category: string };
}

/**
 * Every published post as a plain link, grouped by topic.
 *
 * The card grid above shows twelve posts and pages the rest in the browser,
 * so on its own the server HTML links only the newest twelve. This list is a
 * server component: readers get a scannable index of all guides, and
 * crawlers reach every post from the blog index in one hop.
 */
export default async function BlogTopicIndex({
  locale,
  posts,
}: {
  locale: string;
  posts: readonly IndexPost[];
}) {
  const t = await getTranslations({ locale, namespace: "blogPage" });
  const groups = groupPostsByCategory(posts);
  if (groups.length === 0) return null;

  return (
    <section aria-labelledby="blog-topic-index" className="py-16 bg-white border-t border-brand-navy/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="blog-topic-index"
          className="font-display text-2xl md:text-3xl font-bold text-brand-navy text-center mb-10"
        >
          {t("indexTitle")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
          {groups.map((group) => (
            <div key={group.category}>
              <h3 className="font-display text-lg font-bold text-brand-navy mb-3">
                {t(CATEGORY_KEYS[group.category])}
              </h3>
              <ul className="space-y-1">
                {group.posts.map((post) => (
                  <li key={post.frontmatter.slug}>
                    <Link
                      href={`/${locale}/blog/${post.frontmatter.slug}`}
                      className="inline-block py-1.5 text-sm leading-snug text-brand-navy/80 underline decoration-brand-navy/20 underline-offset-4 hover:text-brand-gold-ink hover:decoration-brand-gold transition-colors"
                    >
                      {post.frontmatter.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
