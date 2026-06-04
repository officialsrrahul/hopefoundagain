import Link from 'next/link';
import Image from 'next/image';
import { Category, ItemStatus } from '@prisma/client';

const CATEGORY_LABELS: Record<Category, string> = {
  WALLET: 'Wallet', PHONE: 'Phone', BAG: 'Bag', KEYS: 'Keys',
  DOCUMENTS: 'Documents', JEWELRY: 'Jewelry', CLOTHING: 'Clothing',
  ELECTRONICS: 'Electronics', PET: 'Pet', OTHER: 'Other',
};

const STATUS_BADGE: Record<ItemStatus, { label: string; classes: string }> = {
  OPEN: { label: 'Open', classes: 'bg-green-100 text-green-700' },
  CLAIM_PENDING: { label: 'Under Review', classes: 'bg-yellow-100 text-yellow-700' },
  RETURNED: { label: 'Returned', classes: 'bg-blue-100 text-blue-700' },
  CLOSED: { label: 'Closed', classes: 'bg-gray-100 text-gray-500' },
};

type FoundItemCardProps = {
  id: string;
  title: string;
  category: Category;
  generalLocation: string;
  dateFound: Date | string;
  status: ItemStatus;
  publicDescription: string;
  images?: { url: string }[];
  finder?: { name?: string | null };
};

export default function FoundItemCard({
  id, title, category, generalLocation, dateFound, status,
  publicDescription, images, finder,
}: FoundItemCardProps) {
  const badge = STATUS_BADGE[status];
  const image = images?.[0]?.url;

  return (
    <Link
      href={`/found/${id}`}
      className="group flex flex-col rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:shadow-md transition-shadow overflow-hidden"
    >
      {/* Image */}
      <div className="relative h-44 bg-[var(--color-surface-offset)] flex-shrink-0">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-4xl text-[var(--color-text-faint)]">
            {category === 'PHONE' ? '📱' : category === 'WALLET' ? '👛' : category === 'KEYS' ? '🔑' : '📦'}
          </div>
        )}
        <span className={`absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full ${badge.classes}`}>
          {badge.label}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-1.5 p-4 flex-1">
        <h3 className="font-semibold text-[var(--color-text)] text-sm leading-snug line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors">
          {title}
        </h3>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
          <span>{CATEGORY_LABELS[category]}</span>
          <span>📍 {generalLocation}</span>
          <span>📅 {new Date(dateFound).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
        <p className="text-xs text-[var(--color-text-muted)] line-clamp-2 mt-1 leading-relaxed">
          {publicDescription}
        </p>
        {finder?.name && (
          <p className="text-xs text-[var(--color-text-faint)] mt-auto pt-2">Posted by {finder.name}</p>
        )}
      </div>
    </Link>
  );
}
