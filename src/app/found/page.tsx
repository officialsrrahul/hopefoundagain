import { Suspense } from 'react';
import { Metadata } from 'next';
import FoundItemsList from '@/components/FoundItemsList';
import SearchBar from '@/components/SearchBar';
import CategoryFilter from '@/components/CategoryFilter';

export const metadata: Metadata = {
  title: 'Browse Found Items | HopeFoundAgain',
  description: 'Browse all found items reported in your city. Search by category, location, and date.',
};

export default function FoundItemsPage({
  searchParams,
}: {
  searchParams: {
    category?: string;
    city?: string;
    keyword?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: string;
  };
}) {
  return (
    <main className="min-h-screen bg-[var(--color-bg)] py-10">
      <div className="max-w-6xl mx-auto px-4">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">Found Items</h1>
          <p className="text-[var(--color-text-muted)]">
            Someone may have found what you lost. Search by category, city, or keywords.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 mb-8">
          <SearchBar defaultValue={searchParams.keyword} />
          <div className="flex flex-wrap gap-3 items-center">
            <CategoryFilter selected={searchParams.category} />
            {searchParams.city && (
              <span className="text-sm text-[var(--color-text-muted)]">
                City: <strong>{searchParams.city}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Results */}
        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl bg-[var(--color-surface)] p-4 animate-pulse h-64" />
              ))}
            </div>
          }
        >
          <FoundItemsList searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
