"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ConfirmModal from "@/components/ConfirmModal";
import ErrorAlert from "@/components/ErrorAlert";
import { useAuth } from "@/context/AuthContext";
import { blogsApi } from "@/lib/api";
import { estimateReadTime, formatDate } from "@/lib/format";

export default function BlogDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadBlog() {
      setLoading(true);
      setError("");
      setNotFound(false);
      try {
        const data = await blogsApi.get(id);
        if (active) setBlog(data);
      } catch (err) {
        if (!active) return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(err.message || "Failed to load this blog post.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) loadBlog();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    setDeleting(true);
    setError("");
    try {
      await blogsApi.remove(id);
      setDeleteModalOpen(false);
      router.push("/");
    } catch (err) {
      setDeleteModalOpen(false);
      setError(err.message || "Unable to delete this blog post.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-8">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          Blog post not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This post may have been deleted or does not exist.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Back to all blogs
        </Link>
      </div>
    );
  }

  const isAuthor = Boolean(user && blog?.author?.id === user.id);
  const wasEdited =
    blog &&
    blog.updated_at &&
    blog.created_at &&
    Math.abs(new Date(blog.updated_at) - new Date(blog.created_at)) > 2000;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/"
        className="inline-block text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        ← Back to all blogs
      </Link>

      <ErrorAlert message={error} onDismiss={() => setError("")} />

      {blog && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <header className="border-b border-slate-100 pb-6">
            <h1 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
              {blog.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-800">
                  @{blog.author?.username}
                </span>
                <span>•</span>
                <time dateTime={blog.created_at}>
                  Published {formatDate(blog.created_at)}
                </time>
                {wasEdited && (
                  <>
                    <span>•</span>
                    <span className="text-slate-500">
                      Updated {formatDate(blog.updated_at)}
                    </span>
                  </>
                )}
                <span>•</span>
                <span className="text-slate-500">
                  {estimateReadTime(blog.content)}
                </span>
              </div>

              {isAuthor && (
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/blogs/${blog.id}/edit`}
                    className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteModalOpen(true)}
                    className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </header>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-700 whitespace-pre-line">
            {blog.content}
          </div>
        </article>
      )}

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete blog post?"
        message="This action cannot be undone. Your post will be permanently removed."
        confirmLabel="Yes, Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
