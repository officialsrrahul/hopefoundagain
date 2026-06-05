import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ItemStatus, Category } from '@prisma/client';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = await prisma.foundItem.findUnique({
    where: { id },
    select: { title: true, generalLocation: true },
  });
  if (!item) return { title: 'Not Found' };
  return {
    title: `${item.title} — Found in ${item.generalLocation} | HopeFoundAgain`,
    description: `A found item was reported in ${item.generalLocation}. Is it yours? Submit a claim.`,
  };
}

const CATEGORY_LABELS: Record<Category, string> = {
  WALLET: '👛 Wallet',
  PHONE: '📱 Phone',
  BAG: '🎒 Bag',
  KEYS: '🔑 Keys',
  DOCUMENTS: '📄 Documents',
  JEWELRY: '💍 Jewelry',
  CLOTHING: '👕 Clothing',
  ELECTRONICS: '💻 Electronics',
  PET: '🐾 Pet',
  OTHER: '📦 Other',
};

const STATUS_LABELS: Record<ItemStatus, { label: string; color: string }> = {
  OPEN: { label: 'Open — awaiting claims', color: 'text-green-600 bg-green-50' },
  CLAIM_PENDING: { label: 'Claim under review', color: 'text-yellow-600 bg-yellow-50' },
  RETURNED: { label: 'Returned to owner', color: 'text-blue-600 bg-blue-50' },
  CLOSED: { label: 'Closed', color: 'text-gray-500 bg-gray-100' },
};

export default async function FoundItemDetailPage({ params }: Props) {
  const { id } = await params;

  const item = await prisma.foundItem.findUnique({
    where: { id },
    include: {
      images: true,
      questions: { select: { id: true, question: true } },
      finder: { select: { name: true, image: true } },
    },
  });

  if (!item || item.status === ItemStatus.CLOSED) notFound();

  const statusInfo = STATUS_LABELS[item.status];
  const canClaim = item.status === ItemStatus.OPEN || item.status === ItemStatus.CLAIM_PENDING;

  return (
    <main className="min-h-screen bg-[var(--color-bg)] py-10">
      <div className="max-w-3xl mx-auto px-4">
        {/* Back */}
        <Link
          href="/found"
          className="inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)] mb-6 transition-colors"
        >
          ← Back to found items
        </Link>

        {/* Images */}
        {item.images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            {item.images.map((img, i) => (
              <div key={img.id} className={`relative rounded-xl overflow-hidden ${i === 0 ? 'col-span-2 h-64' : 'h-40'}`}>
                <Image
                  src={img.url}
                  alt={`${item.title} — image ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 640px"
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              </div>
            ))}
          </div>
        )}

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
            <h1 className="text-2xl font-bold text-[var(--color-text)]">{item.title}</h1>
            <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-[var(--color-text-muted)]">
            <span>{CATEGORY_LABELS[item.category]}</span>
            <span>📍 {item.generalLocation}</span>
            <span>📅 Found {new Date(item.dateFound).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>

        {/* Description */}
        <section className="bg-[var(--color-surface)] rounded-xl p-5 mb-5">
          <h2 className="text-base font-semibold text-[var(--color-text)] mb-2">Description</h2>
          <p className="text-[var(--color-text-muted)] leading-relaxed">{item.publicDescription}</p>
        </section>

        {/* Privacy notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 text-sm text-amber-800">
          🔒 <strong>Exact location and full details are hidden</strong> to protect privacy. Only the verified owner can access them.
        </div>

        {/* Verification questions preview */}
        {item.questions.length > 0 && (
          <section className="bg-[var(--color-surface)] rounded-xl p-5 mb-6">
            <h2 className="text-base font-semibold text-[var(--color-text)] mb-3">Verification Questions</h2>
            <p className="text-sm text-[var(--color-text-muted)] mb-4">
              You&apos;ll need to answer {item.questions.length} question{item.questions.length > 1 ? 's' : ''} to prove ownership.
            </p>
            <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--color-text)]">
              {item.questions.map((q) => (
                <li key={q.id}>{q.question}</li>
              ))}
            </ol>
          </section>
        )}

        {/* CTA */}
        {canClaim ? (
          <Link
            href={`/found/${item.id}/claim`}
            className="block w-full text-center py-3.5 rounded-xl bg-[var(--color-primary)] text-white font-semibold hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            This is mine — Submit a Claim
          </Link>
        ) : (
          <div className="text-center text-sm text-[var(--color-text-muted)] py-4">
            This item has already been returned to its owner.
          </div>
        )}
      </div>
    </main>
  );
}
