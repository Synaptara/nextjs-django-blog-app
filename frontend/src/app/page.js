"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BlogCard from "@/components/BlogCard";
import ErrorAlert from "@/components/ErrorAlert";
import { useAuth } from "@/context/AuthContext";
import { blogsApi } from "@/lib/api";

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();

  const [blogs, setBlogs] = useState([]);
  const [count, setCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const effectiveOnlyMine = isAuthenticated && onlyMine;

  useEffect(() => {
    let active = true;

    async function loadBlogs() {
      try {
        const data = await blogsApi.list({
          page,
          search: activeSearch,
          mine: effectiveOnlyMine,
        });
        if (!active) return;
        setBlogs(data.results || []);
        setCount(data.count || 0);
        setHasNext(Boolean(data.next));
        setHasPrev(Boolean(data.previous));
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err.message || "Failed to load blog posts.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBlogs();
    return () => {
      active = false;
    };
  }, [page, activeSearch, effectiveOnlyMine]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setActiveSearch(searchInput.trim());
  }

  function handleClearSearch() {
    setLoading(true);
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  }

  function handleFilterChange(mine) {
    setLoading(true);
    setOnlyMine(mine);
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setLoading(true);
    setPage(nextPage);
  }

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Developer Stories &amp; Insights
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-slate-600 sm:text-base">
            Read articles from the community or sign in to publish and manage
            your own posts.
          </p>
        </div>
        {isAuthenticated ? (
          <Link
            href="/blogs/new"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            + Write New Post
          </Link>
        ) : (
          <Link
            href="/login"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
          >
            Log in to Write
          </Link>
        )}
      </section>

      {/* Search & Filter Controls */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-md items-center gap-2"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search blogs by title or content..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Search
          </button>
          {activeSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Clear
            </button>
          )}
        </form>

        <div className="flex items-center justify-between gap-3">
          {isAuthenticated && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => handleFilterChange(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  !effectiveOnlyMine
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Posts
              </button>
              <button
                type="button"
                onClick={() => handleFilterChange(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  effectiveOnlyMine
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                My Posts
              </button>
            </div>
          )}
          <span className="text-xs font-medium text-slate-500">
            {count} {count === 1 ? "post" : "posts"}
          </span>
        </div>
      </section>

      <ErrorAlert message={error} onDismiss={() => setError("")} />

      {/* Blog Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="h-3 w-32 rounded bg-slate-200" />
              <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
              <div className="mt-3 h-3 w-full rounded bg-slate-100" />
              <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            No blog posts found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {activeSearch
              ? `No posts matched "${activeSearch}".`
              : effectiveOnlyMine
                ? "You haven't published any blog posts yet."
                : "Be the first to publish a blog post!"}
          </p>
          {isAuthenticated && !activeSearch && (
            <Link
              href="/blogs/new"
              className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create Your First Post
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {blogs.map((blog) => (
            <BlogCard
              key={blog.id}
              blog={blog}
              currentUserId={user?.id}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {(hasPrev || hasNext) && (
        <div className="flex items-center justify-between border-t border-slate-200 pt-5">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => handlePageChange(Math.max(1, page - 1))}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            ← Previous
          </button>
          <span className="text-sm font-medium text-slate-600">
            Page {page}
          </span>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => handlePageChange(page + 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
