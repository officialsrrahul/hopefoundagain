'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Question = { id: string; question: string };

type Props = {
  foundItemId: string;
  questions: Question[];
};

export default function ClaimForm({ foundItemId, questions }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    lostLocation: '',
    lostDate: '',
    description: '',
    proofImageUrl: '',
  });

  const [answers, setAnswers] = useState<Record<string, string>>(
    Object.fromEntries(questions.map((q) => [q.id, '']))
  );

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const unanswered = questions.filter((q) => !answers[q.id]?.trim());
    if (unanswered.length > 0) {
      setError('Please answer all verification questions.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/found-items/${foundItemId}/claims`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          lostDate: form.lostDate || undefined,
          proofImageUrl: form.proofImageUrl || undefined,
          answers: questions.map((q) => ({ questionId: q.id, answer: answers[q.id] })),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data?.error?.formErrors?.[0] ?? 'Submission failed. Please try again.');
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push('/dashboard/my-claims'), 2000);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="text-xl font-bold text-[var(--color-text)] mb-2">Claim Submitted!</h2>
        <p className="text-[var(--color-text-muted)]">
          The finder will review your claim. You'll be notified once they respond.
        </p>
        <p className="text-sm text-[var(--color-text-faint)] mt-2">Redirecting to your claims…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      )}

      {/* Where did you lose it */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Where did you lose it? *</label>
        <input
          type="text"
          required
          value={form.lostLocation}
          onChange={(e) => set('lostLocation', e.target.value)}
          placeholder="e.g. Near Hauptbahnhof, Berlin"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
        />
      </div>

      {/* When */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">When did you lose it?</label>
        <input
          type="date"
          value={form.lostDate}
          onChange={(e) => set('lostDate', e.target.value)}
          max={new Date().toISOString().split('T')[0]}
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Describe the item *</label>
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Describe your lost item in detail — colour, brand, size, any distinctive marks."
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition resize-none"
        />
      </div>

      {/* Verification questions */}
      {questions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Verification Questions</h3>
          <p className="text-xs text-[var(--color-text-muted)] -mt-2">
            Answer these to prove you are the owner. Your answers are only visible to the finder.
          </p>
          {questions.map((q, i) => (
            <div key={q.id}>
              <label className="block text-sm text-[var(--color-text)] mb-1">
                {i + 1}. {q.question}
              </label>
              <input
                type="text"
                required
                value={answers[q.id] ?? ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Your answer"
                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
              />
            </div>
          ))}
        </div>
      )}

      {/* Optional proof */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
          Proof Image URL <span className="text-[var(--color-text-faint)] font-normal">(Optional)</span>
        </label>
        <input
          type="url"
          value={form.proofImageUrl}
          onChange={(e) => set('proofImageUrl', e.target.value)}
          placeholder="https://… (link to a photo that proves ownership)"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-xl bg-[var(--color-primary)] text-white font-semibold hover:bg-[var(--color-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Submitting…' : 'Submit Claim'}
      </button>
    </form>
  );
}
