import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ClaimStatus } from '@prisma/client';

const CLAIM_BADGE: Record<ClaimStatus, { label: string; cls: string }> = {
  PENDING:          { label: 'Pending Review',  cls: 'bg-yellow-100 text-yellow-700' },
  ACCEPTED:         { label: 'Accepted ✓',      cls: 'bg-green-100 text-green-700' },
  REJECTED:         { label: 'Rejected',        cls: 'bg-red-100 text-red-600' },
  MORE_INFO_NEEDED: { label: 'More Info Needed', cls: 'bg-blue-100 text-blue-700' },
};

export default async function MyClaimsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/auth/login?callbackUrl=/dashboard/my-claims');

  const claims = await prisma.claim.findMany({
    where: { claimantId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      foundItem: {
        select: {
          id: true,
          title: true,
          generalLocation: true,
          category: true,
          images: { take: 1, select: { url: true } },
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">My Claims</h1>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">Items you have submitted a claim for.</p>
      </div>

      {claims.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="text-5xl mb-4">🔍</span>
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">No claims submitted yet</h3>
          <p className="text-[var(--color-text-muted)] text-sm mb-6">Find a match on the browse page and submit a claim.</p>
          <Link
            href="/found"
            className="px-5 py-2.5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            Browse Found Items
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {claims.map((claim) => {
            const badge = CLAIM_BADGE[claim.status];
            const thumb = claim.foundItem.images[0]?.url;
            return (
              <div
                key={claim.id}
                className="flex items-center gap-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-[var(--color-surface-offset)] flex items-center justify-center">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt={claim.foundItem.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl">📦</span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/found/${claim.foundItem.id}`}
                      className="font-semibold text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors truncate"
                    >
                      {claim.foundItem.title}
                    </Link>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
                    {claim.foundItem.category.charAt(0) + claim.foundItem.category.slice(1).toLowerCase()}
                    {' '}&middot;{' '}{claim.foundItem.generalLocation}
                  </p>
                  <p className="text-xs text-[var(--color-text-faint)] mt-1">
                    Claimed on {new Date(claim.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                {claim.status === 'ACCEPTED' && (
                  <Link
                    href={`/messages?claimId=${claim.id}`}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors flex-shrink-0"
                  >
                    💬 Message
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
