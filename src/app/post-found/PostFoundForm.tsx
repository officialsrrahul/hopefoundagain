"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

const CATEGORIES = [
  "WALLET", "PHONE", "BAG", "KEYS", "DOCUMENTS",
  "JEWELRY", "CLOTHING", "ELECTRONICS", "PET", "OTHER",
];
const today = new Date().toISOString().split("T")[0];

export default function PostFoundForm() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [questions, setQuestions] = useState<string[]>([""]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const inputCls =
    "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition";

  function handleImages(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []).slice(0, 6);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
  }

  function addQuestion() {
    if (questions.length < 5) setQuestions([...questions, ""]);
  }

  function removeQuestion(i: number) {
    setQuestions(questions.filter((_, idx) => idx !== i));
  }

  function updateQuestion(i: number, val: string) {
    setQuestions(questions.map((q, idx) => (idx === i ? val : q)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (status !== "authenticated") {
      router.push("/auth/login?callbackUrl=/post-found");
      return;
    }

    setSubmitting(true);
    setError("");

    const form = e.currentTarget;
    const data = new FormData(form);

    let imageUrls: string[] = [];
    if (files.length > 0) {
      const uploadData = new FormData();
      files.forEach((f) => uploadData.append("files", f));
      const uploadRes = await fetch("/api/upload", { method: "POST", body: uploadData });
      if (!uploadRes.ok) {
        setError("Image upload failed. Please try again.");
        setSubmitting(false);
        return;
      }
      const { urls } = await uploadRes.json();
      imageUrls = urls;
    }

    const filteredQuestions = questions.filter((q) => q.trim() !== "");

    const payload = {
      title: data.get("title"),
      category: data.get("category"),
      generalLocation: data.get("generalLocation"),
      exactLocationHidden: data.get("exactLocation") || undefined,
      dateFound: data.get("dateFound"),
      publicDescription: data.get("publicDescription"),
      privateDescription: data.get("privateDescription") || undefined,
      imageUrls,
      verificationQuestions: filteredQuestions, // ← must match Zod schema key
    };

    const res = await fetch("/api/found-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      // Handle Zod 422 validation errors (body.error is an object, not a string)
      if (typeof body.error === "object" && body.error !== null) {
        const fieldErrors = body.error.fieldErrors as Record<string, string[]>;
        const firstError = Object.values(fieldErrors).flat()[0];
        setError(firstError ?? "Validation failed. Please check your inputs.");
      } else {
        setError(body.error ?? "Something went wrong. Please try again.");
      }
      setSubmitting(false);
      return;
    }

    const item = await res.json();
    router.push(`/found/${item.id}?posted=true`);
  }

  const isNotLoggedIn = status === "unauthenticated";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Item Title *</label>
        <input name="title" type="text" required placeholder="e.g. Black backpack with laptop" className={inputCls} />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Category *</label>
        <select name="category" required className={inputCls}>
          <option value="">Select a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.charAt(0) + c.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Locations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">General Location (Public) *</label>
          <input name="generalLocation" type="text" required placeholder="e.g. Near Hauptbahnhof, Berlin" className={inputCls} />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Exact Location{" "}
            <span className="text-[var(--color-text-faint)] font-normal">(Hidden from public)</span>
          </label>
          <input name="exactLocation" type="text" placeholder="e.g. Bench 3, Platform 7" className={inputCls} />
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Date Found *</label>
        <input name="dateFound" type="date" required max={today} className={inputCls} />
      </div>

      {/* Public Description */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Public Description *</label>
        <textarea
          name="publicDescription"
          required
          rows={3}
          placeholder="Describe the item publicly — colour, general type, condition. Do NOT include identifying details here."
          className={`${inputCls} resize-none`}
        />
      </div>

      {/* Private Notes */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
          Private Notes{" "}
          <span className="text-[var(--color-text-faint)] font-normal">(Only visible to you)</span>
        </label>
        <textarea
          name="privateDescription"
          rows={2}
          placeholder="Any private details, serial numbers, or notes for your own reference."
          className={`${inputCls} resize-none`}
        />
      </div>

      {/* Photos */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
          Photos{" "}
          <span className="text-[var(--color-text-faint)] font-normal">(Up to 6, max 5MB each)</span>
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImages}
          className="block w-full text-sm text-[var(--color-text-muted)] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[var(--color-primary-highlight)] file:text-[var(--color-primary)] hover:file:bg-[var(--color-primary)] hover:file:text-white file:transition-colors cursor-pointer"
        />
        {previews.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {previews.map((src, i) => (
              <div
                key={i}
                className="relative aspect-square rounded-lg overflow-hidden border border-[var(--color-border)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setPreviews(previews.filter((_, idx) => idx !== i));
                    setFiles(files.filter((_, idx) => idx !== i));
                  }}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center hover:bg-black/80"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verification Questions */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
          Verification Questions *{" "}
          <span className="text-[var(--color-text-faint)] font-normal">(Only the real owner would know these answers)</span>
        </label>
        <div className="space-y-2">
          {questions.map((q, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                required={i === 0}
                value={q}
                onChange={(e) => updateQuestion(i, e.target.value)}
                placeholder={`Question ${i + 1}, e.g. What brand is it?`}
                className={`flex-1 ${inputCls}`}
              />
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(i)}
                  className="px-2 text-[var(--color-text-muted)] hover:text-[var(--color-error)] transition-colors text-lg leading-none"
                  aria-label="Remove question"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        {questions.length < 5 && (
          <button
            type="button"
            onClick={addQuestion}
            className="mt-2 text-sm text-[var(--color-primary)] hover:underline"
          >
            + Add another question
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-[var(--color-error)] bg-[var(--color-error-highlight)] rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Not logged in banner */}
      {isNotLoggedIn && (
        <p className="text-sm text-[var(--color-warning)] bg-[var(--color-warning-highlight)] rounded-lg px-3 py-2">
          You need to{" "}
          <a href="/auth/login?callbackUrl=/post-found" className="font-semibold underline">
            sign in
          </a>{" "}
          before posting. Your form data will be kept.
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting || status === "loading"}
        className="w-full py-3 rounded-xl bg-[var(--color-primary)] text-white font-semibold hover:bg-[var(--color-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {submitting ? "Posting…" : status === "loading" ? "Loading…" : "Post Found Item"}
      </button>
    </form>
  );
}
