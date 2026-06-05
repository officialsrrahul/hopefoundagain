'use client'

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";

function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const stored = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const sys = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const resolved = stored ?? sys;
    setTheme(resolved);
    document.documentElement.setAttribute('data-theme', resolved);
  }, []);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  }

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="w-9 h-9 flex items-center justify-center rounded-lg transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-surface-offset)',
        color: 'var(--color-text-muted)',
        border: '1px solid var(--color-border)',
      }}
    >
      {theme === 'dark' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"/>
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      )}
    </button>
  );
}

export default function Navbar() {
  const { data: session, status } = useSession();
  const loading = status === 'loading';

  return (
    <header className="sticky top-0 z-50" style={{ backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
      <nav className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold"
          style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-display)' }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-label="HopeFoundAgain logo" xmlns="http://www.w3.org/2000/svg">
            <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="2" />
            <path d="M9 14 C9 10.5 14 7 14 7 C14 7 19 10.5 19 14 C19 17.5 16.5 20 14 21.5 C11.5 20 9 17.5 9 14Z" fill="currentColor" opacity="0.15" />
            <path d="M14 10 C14 10 11 12.5 11 15 C11 16.66 12.34 18 14 18 C15.66 18 17 16.66 17 15 C17 12.5 14 10 14 10Z" fill="currentColor" />
          </svg>
          HopeFoundAgain
        </Link>

        {/* Nav links */}
        <div className="hidden sm:flex items-center gap-6 text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>
          <Link href="/found" className="hover:text-[var(--color-primary)] transition-colors">Browse</Link>
          {session && (
            <>
              <Link href="/post-found" className="hover:text-[var(--color-primary)] transition-colors">Post Found Item</Link>
              <Link href="/dashboard" className="hover:text-[var(--color-primary)] transition-colors">Dashboard</Link>
            </>
          )}
        </div>

        {/* Right-side actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {loading ? (
            /* Skeleton while session resolves */
            <div className="h-8 w-28 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--color-surface-offset)' }} />
          ) : session ? (
            /* ── Signed-in state ── */
            <>
              <span
                className="hidden sm:block text-sm font-medium px-3 py-1.5 rounded-lg"
                style={{ color: 'var(--color-text-muted)', backgroundColor: 'var(--color-surface-offset)' }}
              >
                Hi, {session.user?.name?.split(' ')[0] ?? 'there'} 👋
              </span>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="btn-secondary text-sm px-4 py-2"
              >
                Sign Out
              </button>
            </>
          ) : (
            /* ── Guest state ── */
            <>
              <Link href="/auth/login" className="btn-secondary text-sm px-4 py-2">Sign In</Link>
              <Link href="/auth/signup" className="btn-primary text-sm px-4 py-2">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
