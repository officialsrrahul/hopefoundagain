'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Category } from '@prisma/client';

const CATEGORIES: Category[] = [
  'WALLET', 'PHONE', 'BAG', 'KEYS', 'DOCUMENTS',
  'JEWELRY', 'CLOTHING', 'ELECTRONICS', 'PET', 'OTHER',
];

const CATEGORY_LABELS: Record<Category, string> = {
  WALLET: 'Wallet', PHONE: 'Phone', BAG: 'Bag', KEYS: 'Keys',
  DOCUMENTS: 'Documents', JEWELRY: 'Jewelry', CLOTHING: 'Clothing',
  ELECTRONICS: 'Electronics', PET: 'Pet', OTHER: 'Other',
};

export default function FoundItemForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [questions, setQuestions] = useState<string[]>(['']);

  const [form, setForm] = useState({
    title: '',
    category: '' as Category | '',
    generalLocation: '',
    exactLocationHidden: '',
    dateFound: '',
    publicDescription: '',
    privateDescription: '',
  });

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    if (imageUrls.length + files.length > 6) {
      setError('Maximum 6 images allowed');
      return;
    }
    setUploadingImages(true);
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const fd = new FormData();
          fd.append('file', file);
          const res = await fetch('/api/upload', { method: 'POST', body: fd });
          if (!res.ok) throw new Error('Upload failed');
          const data = await res.json();
          return data.url as string;
        })
      );
      setImageUrls((prev) => [...prev, ...uploaded]);
    } catch {
      setError('Image upload failed. Please try again.');
    } finally {
      setUploadingImages(false);
    }
  }

  function addQuestion() {
    if (questions.length < 5) setQuestions((q) => [...q, '']);
  }

  function updateQuestion(i: number, val: string) {
    setQuestions((q) => q.map((x, idx) => (idx === i ? val : x)));
  }

  function removeQuestion(i: number) {
    if (questions.length > 1) setQuestions((q) => q.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.category) { setError('Please select a category'); return; }
    if (questions.some((q) => !q.trim())) { setError('All verification questions must be filled'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/found-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          imageUrls,
          verificationQuestions: questions.filter((q) => q.trim()),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data?.error?.formErrors?.[0] ?? 'Something went wrong');
        return;
      }

      const item = await res.json();
      router.push(`/found/${item.id}`);
    } catch {
      setError('Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      )}

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Item Title *</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Black backpack with laptop"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Category *</label>
        <select
          required
          value={form.category}
          onChange={(e) => set('category', e.target.value)}
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
        >
          <option value="">Select a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
      </div>

      {/* Location row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">General Location (Public) *</label>
          <input
            type="text"
            required
            value={form.generalLocation}
            onChange={(e) => set('generalLocation', e.target.value)}
            placeholder="e.g. Near Hauptbahnhof, Berlin"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition text-[var(--color-text)]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Exact Location <span className="text-[var(--color-text-faint)] font-normal">(Hidden from public)</span>
          </label>
          <input
            type="text"
            value={form.exactLocationHidden}
            onChange={(e) => set('exactLocationHidden', e.target.value)}
            placeholder="e.g. Bench 3, Platform 7"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition text-[var(--color-text)]"
          />
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Date Found *</label>
        <input
          type="date"
          required
          value={form.dateFound}
          onChange={(e) => set('dateFound', e.target.value)}
          max={new Date().toISOString().split('T')[0]}
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition text-[var(--color-text)]"
        />
      </div>

      {/* Public description */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Public Description *</label>
        <textarea
          required
          rows={3}
          value={form.publicDescription}
          onChange={(e) => set('publicDescription', e.target.value)}
          placeholder="Describe the item publicly — colour, general type, condition. Do NOT include identifying details here."
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition text-[var(--color-text)] resize-none"
        />
      </div>

      {/* Private description */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
          Private Notes <span className="text-[var(--color-text-faint)] font-normal">(Only visible to you)</span>
        </label>
        <textarea
          rows={2}
          value={form.privateDescription}
          onChange={(e) => set('privateDescription', e.target.value)}
          placeholder="Any private details, serial numbers, or notes for your own reference."
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition text-[var(--color-text)] resize-none"
        />
      </div>

      {/* Images */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
          Photos <span className="text-[var(--color-text-faint)] font-normal">(Up to 6, max 5MB each)</span>
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageUpload}
          disabled={uploadingImages || imageUrls.length >= 6}
          className="block w-full text-sm text-[var(--color-text-muted)] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[var(--color-primary-highlight)] file:text-[var(--color-primary)] hover:file:bg-[var(--color-primary)] hover:file:text-white file:transition-colors cursor-pointer"
        />
        {uploadingImages && <p className="text-xs text-[var(--color-text-muted)] mt-1">Uploading images…</p>}
        {imageUrls.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {imageUrls.map((url, i) => (
              <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-[var(--color-border)] group">
                <img src={url} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrls((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 text-white text-xs transition-opacity"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verification questions */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
          Verification Questions *
          <span className="text-[var(--color-text-faint)] font-normal ml-1">(Only the real owner would know these answers)</span>
        </label>
        <div className="space-y-2">
          {questions.map((q, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                required
                value={q}
                onChange={(e) => updateQuestion(i, e.target.value)}
                placeholder={`Question ${i + 1}, e.g. What brand is it?`}
                className="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition text-[var(--color-text)]"
              />
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(i)}
                  className="px-3 text-[var(--color-error)] hover:bg-red-50 rounded-lg transition-colors text-sm"
                >
                  ✕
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

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || uploadingImages}
        className="w-full py-3 rounded-xl bg-[var(--color-primary)] text-white font-semibold hover:bg-[var(--color-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Posting…' : 'Post Found Item'}
      </button>
    </form>
  );
}
