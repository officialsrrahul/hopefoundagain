import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-8">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--color-text-muted)]">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          <span className="font-semibold text-[var(--color-text)]">HopeFoundAgain</span>.
          Reuniting people with their belongings.
        </p>
        <div className="flex items-center gap-5">
          <Link href="/found" className="hover:text-[var(--color-text)] transition-colors">Browse</Link>
          <Link href="/post-found" className="hover:text-[var(--color-text)] transition-colors">Post Item</Link>
          <Link href="/dashboard" className="hover:text-[var(--color-text)] transition-colors">Dashboard</Link>
        </div>
      </div>
    </footer>
  );
}
