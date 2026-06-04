import Link from 'next/link'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <nav className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700 text-lg">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-label="HopeFoundAgain logo"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="2" />
            <path
              d="M9 14 C9 10.5 14 7 14 7 C14 7 19 10.5 19 14 C19 17.5 16.5 20 14 21.5 C11.5 20 9 17.5 9 14Z"
              fill="currentColor"
              opacity="0.15"
            />
            <path
              d="M14 10 C14 10 11 12.5 11 15 C11 16.66 12.34 18 14 18 C15.66 18 17 16.66 17 15 C17 12.5 14 10 14 10Z"
              fill="currentColor"
            />
          </svg>
          HopeFoundAgain
        </Link>

        {/* Nav links */}
        <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link href="/found" className="hover:text-brand-700 transition-colors">Browse</Link>
          <Link href="/post-found" className="hover:text-brand-700 transition-colors">Post Found Item</Link>
          <Link href="/dashboard" className="hover:text-brand-700 transition-colors">Dashboard</Link>
        </div>

        {/* Auth buttons */}
        <div className="flex items-center gap-2">
          <Link href="/auth/login" className="btn-secondary text-sm px-4 py-2">
            Sign In
          </Link>
          <Link href="/auth/signup" className="btn-primary text-sm px-4 py-2">
            Sign Up
          </Link>
        </div>
      </nav>
    </header>
  )
}
