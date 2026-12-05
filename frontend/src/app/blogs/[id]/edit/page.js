"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BlogForm from "@/components/BlogForm";
import ErrorAlert from "@/components/ErrorAlert";
import { useAuth } from "@/context/AuthContext";
import { blogsApi } from "@/lib/api";

export default function EditBlogPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    let active = true;

    async function loadBlog() {
      setLoading(true);
      setError("");
      try {
        const data = await blogsApi.get(id);
        if (active) setBlog(data);
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load blog post for editing.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id && isAuthenticated) {
      loadBlog();
    }
    return () => {
      active = false;
    };
  }, [id, isAuthenticated]);

  async function handleUpdate(payload) {
    await blogsApi.update(id, payload);
    router.push(`/blogs/${id}`);
  }

  if (authLoading || !isAuthenticated || loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading editor...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Link
          href="/"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← Back to all blogs
        </Link>
        <ErrorAlert message={error} />
      </div>
    );
  }

  const isOwner = user && blog?.author?.id === user.id;

  if (blog && !isOwner) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <h1 className="text-lg font-bold text-amber-900">
          Permission Denied (403)
        </h1>
        <p className="mt-2 text-sm text-amber-800">
          You can only edit blog posts that you created.
        </p>
        <Link
          href={`/blogs/${id}`}
          className="mt-5 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Return to Post
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/blogs/${id}`}
        className="text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        ← Back to post
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Edit Post</h1>
        <p className="mt-1 text-sm text-slate-600">
          Updating this post will refresh its updated timestamp on the server.
        </p>

        <div className="mt-6">
          <BlogForm
            initialValues={{ title: blog.title, content: blog.content }}
            submitLabel="Save Changes"
            submittingLabel="Saving..."
            onSubmit={handleUpdate}
            onCancel={() => router.push(`/blogs/${id}`)}
          />
        </div>
      </div>
    </div>
  );
}
