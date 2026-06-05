import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ItemStatus } from '@prisma/client';

const STATUS_BADGE: Record<ItemStatus, { label: string; cls: string }> = {
  OPEN:          { label: 'Open',           cls: 'bg-green-100 text-green-700' },
  CLAIM_PENDING: { label: 'Claim Pending',  cls: 'bg-yellow-100 text-yellow-700' },
  RETURNED:      { label: 'Returned',       cls: 'bg-blue-100 text-blue-700' },
  CLOSED:        { label: 'Closed',         cls: 'bg-gray-100 text-gray-500' },
};

export default async function FoundPostsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/auth/login?callbackUrl=/dashboard/found-posts');

  const posts = await prisma.foundItem.findMany({
    where: { finderId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      images:   { take: 1, select: { url: true } },
      _count:   { select: { claims: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">My Found Posts</h1>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">Items you have posted as found.</p>
        </div>
        <Link
          href="/post-found"
          className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
        >
          + Post New Item
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="text-5xl mb-4">📦</span>
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">No posts yet</h3>
          <p className="text-[var(--color-text-muted)] text-sm mb-6">Items you report as found will appear here.</p>
          <Link
            href="/post-found"
            className="px-5 py-2.5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            Post a Found Item
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => {
            const badge = STATUS_BADGE[post.status];
            const thumb = post.images[0]?.url;
            return (
              <div
                key={post.id}
                className="flex items-center gap-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-[var(--color-surface-offset)] flex items-center justify-center">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt={post.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">📦</span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-[var(--color-text)] truncate">{post.title}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
                    {post.category.charAt(0) + post.category.slice(1).toLowerCase()} &middot; {post.generalLocation} &middot;{' '}
                    {new Date(post.dateFound).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <p className="text-xs text-[var(--color-text-faint)] mt-1">
                    {post._count.claims === 0
                      ? 'No claims yet'
                      : `${post._count.claims} claim${post._count.claims > 1 ? 's' : ''} received`}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                  <Link
                    href={`/found/${post.id}`}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
                  >
                    View
                  </Link>
                  {post._count.claims > 0 && (
                    <Link
                      href={`/dashboard/claims-received?itemId=${post.id}`}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--color-primary-highlight)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white transition-colors"
                    >
                      View Claims
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
