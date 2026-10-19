import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { articles } from "../../data/articles";
import Footer from "@/components/landing/Footer";

type ArticlePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;

  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    notFound();
  }

  const formattedDate = new Date(
    `${article.publishedAt}T00:00:00`,
  ).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#17233d]">
      <article className="mx-auto max-w-4xl px-6 py-12 sm:px-8 lg:py-20">
        <Link
          href="/blog"
          className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#17233d]/70 transition hover:text-[#b45309]"
        >
          <ArrowLeft size={18} />
          Back to articles
        </Link>

        <header className="mb-10">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[#b45309]">
            {article.category}
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            {article.title}
          </h1>

          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#17233d]/70">
            {article.excerpt}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-[#17233d]/10 py-5 text-sm text-[#17233d]/65">
            <span className="font-medium text-[#17233d]">{article.author}</span>

            <span className="inline-flex items-center gap-2">
              <CalendarDays size={16} />
              {formattedDate}
            </span>
          </div>
        </header>

        <div className="relative mb-12 aspect-[16/9] overflow-hidden rounded-2xl bg-[#17233d]/5">
          <Image
            src={article.thumbnail}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="whitespace-pre-line text-base leading-8 text-[#17233d]/85 sm:text-lg sm:leading-9">
            {article.content}
          </div>
        </div>
        {articles.filter(
          (item) =>
            item.slug !== article.slug && item.category === article.category,
        ).length > 0 && (
          <section className="mt-16 border-t border-[#17233d]/10 pt-10">
            <h2 className="mb-6 text-2xl font-bold sm:text-3xl">
              Related articles
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">
              {articles
                .filter(
                  (item) =>
                    item.slug !== article.slug &&
                    item.category === article.category,
                )
                .slice(0, 2)
                .map((item) => (
                  <Link
                    key={item.slug}
                    href={`/blog/${item.slug}`}
                    className="group rounded-xl border border-[#17233d]/10 bg-white p-6 transition hover:-translate-y-1 hover:border-[#b45309]/40 hover:shadow-md"
                  >
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#b45309]">
                      {item.category}
                    </p>

                    <h3 className="text-xl font-bold transition group-hover:text-[#b45309]">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-[#17233d]/70">
                      {item.excerpt}
                    </p>

                    <span className="mt-5 inline-block text-sm font-semibold">
                      Read article →
                    </span>
                  </Link>
                ))}
            </div>
          </section>
        )}

        {/* <footer className="mt-16 border-t border-[#17233d]/10 pt-8">
          <p className="mb-4 text-sm text-[#17233d]/65">
            Want to learn more about Islam?
          </p>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-full bg-[#17233d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b45309]"
          >
            Explore more articles
            <ArrowLeft className="rotate-180" size={16} />
          </Link>
        </footer> */}
      </article>
      <Footer />
    </main>
  );
}
