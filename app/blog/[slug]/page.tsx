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
    <main className="relative min-h-screen overflow-hidden bg-[#080f2b] text-white">
      {/* Background */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: "url('/assets/bluebg.png')" }}
      />

      {/* Page Content */}
      <div className="relative z-10">
        <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
          <Link
            href="/blog"
            className="mb-10 inline-flex items-center gap-2 border-2 border-cyan-400 px-4 py-2 font-plex text-sm font-bold text-cyan-300 transition-colors hover:border-orange-400 hover:text-orange-400"
          >
            <ArrowLeft size={18} />
            Back to articles
          </Link>

          <header className="mb-10">
            <div className="mb-6 w-fit border-2 border-cyan-400 px-3 py-1">
              <span className="font-plex font-bold text-orange-400">
                {article.category}
              </span>
            </div>

            <h1 className="font-plex font-extrabold leading-tight text-cyan-300 text-[1.8rem] sm:text-[3rem]">
              {article.title}
            </h1>

            <p className="mt-6 max-w-3xl font-plex text-md leading-8 text-white/80">
              {article.excerpt}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-cyan-300/30 py-5 font-plex text-sm text-white/70">
              <span className="font-bold text-orange-400">
                {article.author}
              </span>

              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} className="text-cyan-300" />
                {formattedDate}
              </span>
            </div>
          </header>

          {/* Featured Article Image */}
          <div className="relative mb-12 aspect-[16/9] overflow-hidden border-2 border-orange-500 bg-[#080f2b]">
            <Image
              src={article.thumbnail}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#080f2b]/80 via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-7">
              <div className="w-fit border border-cyan-300 bg-[#080f2b]/60 px-3 py-1 backdrop-blur-md">
                <span className="font-plex text-sm font-bold text-orange-400">
                  {article.category}
                </span>
              </div>

              <h2 className="mt-3 font-plex text-xl font-bold text-white sm:text-2xl">
                {article.title}
              </h2>
            </div>
          </div>

          {/* Article Content */}
          <div className="mx-auto max-w-3xl">
            <div className="mb-8 h-1 w-20 bg-orange-400" />

            <div className="whitespace-pre-line font-plex text-md leading-8 text-white/85 sm:text-lg sm:leading-9">
              {article.content}
            </div>
          </div>

          {/* Related Articles */}
          {articles.filter(
            (item) =>
              item.slug !== article.slug && item.category === article.category,
          ).length > 0 && (
            <section className="mt-16 border-t border-cyan-300/30 pt-10">
              <div className="mb-8 w-fit border-2 border-cyan-400 px-3 py-1">
                <span className="font-plex font-bold text-orange-400">
                  CONTINUE READING
                </span>
              </div>

              <h2 className="mb-6 font-plex font-extrabold text-cyan-300 text-[1.8rem] sm:text-[3rem]">
                Related Articles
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
                      className="group border-2 border-cyan-300/60 bg-[#080f2b]/60 p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-orange-400 hover:shadow-lg hover:shadow-orange-500/10"
                    >
                      <p className="mb-3 font-plex text-sm font-bold text-orange-400">
                        {item.category}
                      </p>

                      <h3 className="font-plex text-xl font-bold text-white transition-colors group-hover:text-cyan-300">
                        {item.title}
                      </h3>

                      <p className="mt-3 font-plex text-md leading-6 text-white/70">
                        {item.excerpt}
                      </p>

                      <span className="mt-5 inline-block font-plex text-sm font-bold text-cyan-300 transition-colors group-hover:text-orange-400">
                        Read article →
                      </span>
                    </Link>
                  ))}
              </div>
            </section>
          )}
        </article>

        <Footer />
      </div>
    </main>
  );
}
