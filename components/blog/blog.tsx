"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, ArrowUpRight, ArrowRight } from "lucide-react";
import { articles } from "../../app/data/articles";
import Footer from "../landing/Footer";

const ARTICLES_PER_PAGE = 6;

export default function Blog() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(ARTICLES_PER_PAGE);

  const featuredArticle = articles.find((article) => article.featured);

  const categories = [
    "All",
    ...new Set(articles.map((article) => article.category)),
  ];

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase();

    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === "All" || article.category === activeCategory;

      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const nonFeaturedArticles = filteredArticles.filter(
    (article) => article.slug !== featuredArticle?.slug,
  );

  const displayedArticles = nonFeaturedArticles.slice(0, visibleCount);

  function handleCategoryChange(category: string) {
    setActiveCategory(category);
    setVisibleCount(ARTICLES_PER_PAGE);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setVisibleCount(ARTICLES_PER_PAGE);
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#07172e] font-plex text-white">
      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/assets/bluebg.png')] bg-top bg-no-repeat opacity-25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07172e]/50 via-[#07172e]/85 to-[#07172e]"
      />

      <div className="relative z-20">
        {/* Heading */}
        <section className="mx-auto w-[90vw] pb-12 pt-12 sm:pt-20 lg:pb-16">
          <div className="mb-6 w-fit border-2 border-cyan-400 px-3 py-2">
            <span className="font-bold tracking-wider text-orange-400">
              ISLAMIC INFORMATION CENTRE KENYA
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-end">
            <div>
              <h1 className="font-extrabold uppercase leading-[1.05] tracking-tight">
                <span className="block text-4xl text-cyan-300 [-webkit-text-stroke:0.5px_cyan] sm:text-6xl lg:text-7xl">
                  SEEK THE TRUTH
                </span>
                <span className="mt-2 block text-4xl text-orange-400 sm:text-6xl lg:text-7xl">
                  AND REFLECT.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                Explore Islam, seek authentic knowledge, and find thoughtful
                answers to questions about faith and life.
              </p>
            </div>

            <p className="border-l-2 border-orange-400 py-2 pl-5 text-sm leading-7 text-slate-300">
              Articles, insights, and resources to help you learn about Islam
              with clarity and understanding.
            </p>
          </div>
        </section>

        {/* Featured article */}
        {featuredArticle && (
          <section className="mx-auto w-[90vw] pb-16">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-orange-400" />
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-orange-400">
                Featured article
              </span>
            </div>

            <Link
              href={`/blog/${featuredArticle.slug}`}
              className="group grid overflow-hidden border-2 border-cyan-400/70 bg-[#0c2341]/90 shadow-xl shadow-black/20 md:grid-cols-2"
            >
              <div className="relative min-h-72 overflow-hidden sm:min-h-96">
                <Image
                  src={featuredArticle.thumbnail}
                  alt={featuredArticle.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 90vw, 45vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07172e]/80 via-transparent to-transparent" />

                <span className="absolute bottom-5 left-5 border border-orange-400 bg-[#07172e]/75 px-3 py-2 text-xs font-bold uppercase tracking-wider text-orange-300 backdrop-blur-sm">
                  {featuredArticle.category}
                </span>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
                <span className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                  A little read about Islam
                </span>

                <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                  {featuredArticle.title}
                </h2>

                <p className="mt-5 leading-7 text-slate-300">
                  {featuredArticle.excerpt}
                </p>

                <span className="mt-8 inline-flex items-center gap-3 font-bold text-orange-400 transition-colors group-hover:text-cyan-300">
                  READ ARTICLE
                  <ArrowUpRight
                    size={20}
                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </span>
              </div>
            </Link>
          </section>
        )}

        {/* Article explorer */}
        <section className="mx-auto w-[90vw] pb-20">
          <div className="border-b border-cyan-400/30 pb-7">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-400">
                  THE LIBRARY
                </p>

                <h2 className="mt-3 text-3xl font-extrabold uppercase sm:text-4xl">
                  <span className="text-cyan-300">EXPLORE</span>{" "}
                  <span className="text-orange-400">OUR ARTICLES</span>
                </h2>
              </div>

              <label className="flex w-full items-center gap-3 border border-cyan-400/40 bg-[#0c2341]/90 px-4 py-3 transition focus-within:border-orange-400 md:max-w-sm">
                <Search size={19} className="shrink-0 text-cyan-300" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => handleSearchChange(event.target.value)}
                  placeholder="Search articles..."
                  aria-label="Search articles"
                  className="w-full border-0 bg-transparent text-sm text-white outline-none ring-0 placeholder:text-slate-400 focus:ring-0"
                />
              </label>
            </div>

            {/* Category filters */}
            <div className="mt-7 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  aria-pressed={activeCategory === category}
                  className={`border px-4 py-2 text-sm font-semibold transition-colors ${
                    activeCategory === category
                      ? "border-orange-400 bg-orange-400 text-[#07172e]"
                      : "border-cyan-400/40 bg-[#0c2341]/80 text-slate-200 hover:border-cyan-300 hover:text-cyan-300"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          <div className="mb-7 mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-400" aria-live="polite">
              {filteredArticles.length}{" "}
              {filteredArticles.length === 1 ? "article" : "articles"} found
            </p>
          </div>

          {/* Article grid */}
          {displayedArticles.length > 0 ? (
            <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {displayedArticles.map((article) => (
                <article
                  key={article.slug}
                  className="group border border-cyan-400/25 bg-[#0c2341]/70 transition-colors hover:border-orange-400/70"
                >
                  <Link href={`/blog/${article.slug}`} className="block">
                    <div className="relative aspect-[5/3] overflow-hidden bg-[#0c2341]">
                      <Image
                        src={article.thumbnail}
                        alt={article.title}
                        fill
                        sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#07172e]/70 via-transparent to-transparent" />

                      <span className="absolute bottom-3 left-3 border border-cyan-300/70 bg-[#07172e]/80 px-3 py-1.5 text-xs font-bold text-cyan-200 backdrop-blur-sm">
                        {article.category}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <time
                        dateTime={article.publishedAt}
                        className="text-xs font-medium text-slate-400"
                      >
                        {new Date(
                          `${article.publishedAt}T12:00:00`,
                        ).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </time>

                      <h3 className="mt-3 text-xl font-extrabold leading-snug transition-colors group-hover:text-cyan-300 sm:text-2xl">
                        {article.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-300">
                        {article.excerpt}
                      </p>

                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-orange-400 transition-colors group-hover:text-cyan-300">
                        READ MORE
                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-cyan-400/25 bg-[#0c2341]/60 py-20 text-center">
              <h3 className="text-2xl font-extrabold text-cyan-300">
                NO ARTICLES FOUND
              </h3>

              <p className="mt-3 text-sm text-slate-300">
                Try another search term or category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                  setVisibleCount(ARTICLES_PER_PAGE);
                }}
                className="mt-5 font-bold text-orange-400 underline underline-offset-4 hover:text-cyan-300"
              >
                CLEAR FILTERS
              </button>
            </div>
          )}

          {/* Load more */}
          {displayedArticles.length > 0 &&
            displayedArticles.length < nonFeaturedArticles.length && (
              <div className="mt-14 text-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) => count + ARTICLES_PER_PAGE)
                  }
                  className="border-2 border-orange-400 bg-orange-400 px-7 py-3 font-bold text-[#07172e] transition-colors hover:border-cyan-300 hover:bg-cyan-300"
                >
                  LOAD MORE ARTICLES
                </button>
              </div>
            )}
        </section>
      </div>

      <Footer />
    </main>
  );
}
