"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ClaimActions({ claimId }: { claimId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function updateStatus(status: 'ACCEPTED' | 'REJECTED' | 'MORE_INFO_NEEDED') {
    setLoading(status);
    await fetch(`/api/claims/${claimId}/${status === 'ACCEPTED' ? 'accept' : status === 'REJECTED' ? 'reject' : 'request-more-info'}`, {
      method: 'PATCH',
    });
    setLoading(null);
    router.refresh();
  }

  return (
    <div className="flex gap-2 flex-wrap pt-1 border-t border-[var(--color-border)]">
      <button
        onClick={() => updateStatus('ACCEPTED')}
        disabled={!!loading}
        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
      >
        {loading === 'ACCEPTED' ? 'Accepting…' : '✓ Accept'}
      </button>
      <button
        onClick={() => updateStatus('REJECTED')}
        disabled={!!loading}
        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-100 text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50 transition-colors"
      >
        {loading === 'REJECTED' ? 'Rejecting…' : '✗ Reject'}
      </button>
      <button
        onClick={() => updateStatus('MORE_INFO_NEEDED')}
        disabled={!!loading}
        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50 transition-colors"
      >
        {loading === 'MORE_INFO_NEEDED' ? 'Updating…' : '? Need More Info'}
      </button>
    </div>
  );
}
