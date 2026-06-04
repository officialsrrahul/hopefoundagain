'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useTransition } from 'react';
import { Category } from '@prisma/client';

const CATEGORIES: { value: Category; label: string; emoji: string }[] = [
  { value: 'WALLET', label: 'Wallet', emoji: '👛' },
  { value: 'PHONE', label: 'Phone', emoji: '📱' },
  { value: 'BAG', label: 'Bag', emoji: '🎒' },
  { value: 'KEYS', label: 'Keys', emoji: '🔑' },
  { value: 'DOCUMENTS', label: 'Documents', emoji: '📄' },
  { value: 'JEWELRY', label: 'Jewelry', emoji: '💍' },
  { value: 'CLOTHING', label: 'Clothing', emoji: '👕' },
  { value: 'ELECTRONICS', label: 'Electronics', emoji: '💻' },
  { value: 'PET', label: 'Pet', emoji: '🐾' },
  { value: 'OTHER', label: 'Other', emoji: '📦' },
];

export default function CategoryFilter({ selected }: { selected?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function select(value: Category | '') {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set('category', value);
    else params.delete('category');
    params.delete('page');
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => select('')}
        disabled={isPending}
        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
          !selected
            ? 'bg-[var(--color-primary)] text-white'
            : 'bg-[var(--color-surface)] text-[var(--color-text-muted)] border border-[var(--color-border)] hover:bg-[var(--color-surface-offset)]'
        }`}
      >
        All
      </button>
      {CATEGORIES.map(({ value, label, emoji }) => (
        <button
          key={value}
          onClick={() => select(value)}
          disabled={isPending}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            selected === value
              ? 'bg-[var(--color-primary)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-text-muted)] border border-[var(--color-border)] hover:bg-[var(--color-surface-offset)]'
          }`}
        >
          {emoji} {label}
        </button>
      ))}
    </div>
  );
}
