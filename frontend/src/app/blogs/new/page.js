"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import BlogForm from "@/components/BlogForm";
import { useAuth } from "@/context/AuthContext";
import { blogsApi } from "@/lib/api";

export default function NewBlogPage() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  async function handleCreate(payload) {
    const created = await blogsApi.create(payload);
    router.push(`/blogs/${created.id}`);
  }

  if (loading || !isAuthenticated) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Checking authentication...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/"
        className="text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        ← Back to all blogs
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Write a New Post</h1>
        <p className="mt-1 text-sm text-slate-600">
          Your username will automatically be attached as the author.
        </p>

        <div className="mt-6">
          <BlogForm
            submitLabel="Publish Post"
            submittingLabel="Publishing..."
            onSubmit={handleCreate}
            onCancel={() => router.push("/")}
          />
        </div>
      </div>
    </div>
  );
}
