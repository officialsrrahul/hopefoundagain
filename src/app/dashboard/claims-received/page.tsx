import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ClaimStatus } from '@prisma/client';

const CLAIM_BADGE: Record<ClaimStatus, { label: string; cls: string }> = {
  PENDING:        { label: 'Pending',          cls: 'bg-yellow-100 text-yellow-700' },
  ACCEPTED:       { label: 'Accepted',         cls: 'bg-green-100 text-green-700' },
  REJECTED:       { label: 'Rejected',         cls: 'bg-red-100 text-red-600' },
  MORE_INFO_NEEDED: { label: 'More Info Needed', cls: 'bg-blue-100 text-blue-700' },
};

export default async function ClaimsReceivedPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/auth/login?callbackUrl=/dashboard/claims-received');

  const claims = await prisma.claim.findMany({
    where: { foundItem: { finderId: session.user.id } },
    orderBy: { createdAt: 'desc' },
    include: {
      foundItem: { select: { id: true, title: true, generalLocation: true } },
      claimant:  { select: { name: true, email: true } },
      answers:   { include: { question: { select: { question: true } } } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Claims Received</h1>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">People who have claimed your found items.</p>
      </div>

      {claims.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="text-5xl mb-4">📬</span>
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">No claims yet</h3>
          <p className="text-[var(--color-text-muted)] text-sm">When someone claims one of your found items, it will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => {
            const badge = CLAIM_BADGE[claim.status];
            return (
              <div key={claim.id} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                  <div>
                    <p className="text-xs text-[var(--color-text-faint)] mb-1">Claim on</p>
                    <Link
                      href={`/found/${claim.foundItem.id}`}
                      className="font-semibold text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors"
                    >
                      {claim.foundItem.title}
                    </Link>
                    <p className="text-sm text-[var(--color-text-muted)] mt-0.5">📍 {claim.foundItem.generalLocation}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                {/* Claimant */}
                <div className="text-sm text-[var(--color-text-muted)] mb-3">
                  <span className="font-medium text-[var(--color-text)]">{claim.claimant.name ?? 'Anonymous'}</span>
                  {' '}submitted on{' '}
                  {new Date(claim.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>

                {/* Description */}
                <p className="text-sm text-[var(--color-text)] mb-3 leading-relaxed">{claim.description}</p>

                {/* Q&A */}
                {claim.answers.length > 0 && (
                  <div className="bg-[var(--color-surface-offset)] rounded-lg p-3 mb-4 space-y-2">
                    {claim.answers.map((a) => (
                      <div key={a.id}>
                        <p className="text-xs font-medium text-[var(--color-text-muted)]">{a.question.question}</p>
                        <p className="text-sm text-[var(--color-text)]">{a.answer}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                {claim.status === 'PENDING' && (
                  <ClaimActions claimId={claim.id} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Client component for claim action buttons
import ClaimActions from './ClaimActions';
