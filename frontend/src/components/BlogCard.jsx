import Link from "next/link";
import { estimateReadTime, formatDate } from "@/lib/format";

export default function BlogCard({ blog, currentUserId }) {
  const isOwner = currentUserId && blog.author?.id === currentUserId;
  const excerpt =
    blog.content.length > 160
      ? `${blog.content.slice(0, 160).trim()}...`
      : blog.content;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">
              @{blog.author?.username}
            </span>
            <span>•</span>
            <time dateTime={blog.created_at}>
              {formatDate(blog.created_at)}
            </time>
          </div>
          {isOwner && (
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              Your post
            </span>
          )}
        </div>

        <Link href={`/blogs/${blog.id}`} className="group mt-3 block">
          <h2 className="text-lg font-bold leading-snug text-slate-900 group-hover:text-indigo-600 transition-colors">
            {blog.title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            {excerpt}
          </p>
        </Link>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span>{estimateReadTime(blog.content)}</span>
        <Link
          href={`/blogs/${blog.id}`}
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Read article →
        </Link>
      </div>
    </article>
  );
}
