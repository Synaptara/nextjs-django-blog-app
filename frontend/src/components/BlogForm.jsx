"use client";

import { useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import { extractFieldErrors, validateBlog } from "@/lib/validation";

const MAX_TITLE_LENGTH = 200;

export default function BlogForm({
  initialValues = { title: "", content: "" },
  submitLabel = "Publish Post",
  submittingLabel = "Publishing...",
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialValues.title || "");
  const [content, setContent] = useState(initialValues.content || "");
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateBlog({ title, content });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setServerError("");
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
      });
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setServerError(err.message || "Could not save blog post.");
    } finally {
      setSubmitting(false);
    }
  }

  const titleLength = title.length;
  const titleNearLimit = titleLength > 170 && titleLength <= MAX_TITLE_LENGTH;
  const titleOverLimit = titleLength > MAX_TITLE_LENGTH;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <ErrorAlert
        message={serverError}
        onDismiss={() => setServerError("")}
      />

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="blog-title"
            className="block text-sm font-medium text-slate-700"
          >
            Title
          </label>
          <span
            className={`text-xs font-medium ${
              titleOverLimit
                ? "text-red-600"
                : titleNearLimit
                  ? "text-amber-600"
                  : "text-slate-400"
            }`}
          >
            {titleLength} / {MAX_TITLE_LENGTH}
          </span>
        </div>
        <input
          id="blog-title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setFieldErrors((prev) => ({ ...prev, title: "" }));
            setServerError("");
          }}
          placeholder="Write a clear, engaging title..."
          className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors ${
            fieldErrors.title || titleOverLimit
              ? "border-red-400 focus:border-red-500"
              : "border-slate-300 focus:border-indigo-500"
          }`}
        />
        {fieldErrors.title && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="blog-content"
          className="block text-sm font-medium text-slate-700"
        >
          Content
        </label>
        <textarea
          id="blog-content"
          name="content"
          rows={10}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setFieldErrors((prev) => ({ ...prev, content: "" }));
            setServerError("");
          }}
          placeholder="Share your thoughts, tutorial, or story (minimum 10 characters)..."
          className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed outline-none transition-colors ${
            fieldErrors.content
              ? "border-red-400 focus:border-red-500"
              : "border-slate-300 focus:border-indigo-500"
          }`}
        />
        {fieldErrors.content && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.content}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
