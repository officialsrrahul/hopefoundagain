import { prisma } from '@/lib/prisma';
import FoundItemCard from './FoundItemCard';
import { Category, ItemStatus } from '@prisma/client';

type SearchParams = {
  category?: string;
  city?: string;
  keyword?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: string;
};

export default async function FoundItemsList({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, parseInt(searchParams.page ?? '1', 10));
  const limit = 12;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {
    status: { not: ItemStatus.CLOSED },
  };

  if (searchParams.category && Object.values(Category).includes(searchParams.category as Category)) {
    where.category = searchParams.category as Category;
  }
  if (searchParams.city) {
    where.generalLocation = { contains: searchParams.city, mode: 'insensitive' };
  }
  if (searchParams.keyword) {
    where.OR = [
      { title: { contains: searchParams.keyword, mode: 'insensitive' } },
      { publicDescription: { contains: searchParams.keyword, mode: 'insensitive' } },
    ];
  }
  if (searchParams.dateFrom || searchParams.dateTo) {
    where.dateFound = {};
    if (searchParams.dateFrom) (where.dateFound as Record<string, Date>).gte = new Date(searchParams.dateFrom);
    if (searchParams.dateTo) (where.dateFound as Record<string, Date>).lte = new Date(searchParams.dateTo);
  }

  const [items, total] = await Promise.all([
    prisma.foundItem.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        category: true,
        generalLocation: true,
        dateFound: true,
        status: true,
        publicDescription: true,
        createdAt: true,
        images: { take: 1, select: { url: true } },
        finder: { select: { name: true } },
      },
    }),
    prisma.foundItem.count({ where }),
  ]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center text-center py-20">
        <div className="text-5xl mb-4">🔍</div>
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">No items found</h3>
        <p className="text-[var(--color-text-muted)] max-w-sm">
          No found items match your search. Try different keywords or browse all categories.
        </p>
      </div>
    );
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <p className="text-sm text-[var(--color-text-muted)] mb-4">
        {total} item{total !== 1 ? 's' : ''} found
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <FoundItemCard key={item.id} {...item} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`?${new URLSearchParams({ ...searchParams, page: String(p) })}`}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-offset)]'
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
