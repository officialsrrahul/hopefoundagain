'use client'

import { Suspense, useState } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard'

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const inputCls =
    'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition'

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const form = e.currentTarget
    const email = (form.elements.namedItem('email') as HTMLInputElement).value
    const password = (form.elements.namedItem('password') as HTMLInputElement).value

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError('Invalid email or password. Please try again.')
      setLoading(false)
      return
    }

    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-6 shadow-sm flex flex-col gap-4"
    >
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Email</label>
        <input name="email" type="email" required placeholder="you@example.com" className={inputCls} />
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Password</label>
        <input name="password" type="password" required placeholder="••••••••" className={inputCls} />
      </div>

      {error && (
        <p className="text-sm text-[var(--color-error)] bg-[var(--color-error-highlight)] rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-xl bg-[var(--color-primary)] text-white font-semibold text-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-1"
      >
        {loading ? 'Signing in…' : 'Sign In'}
      </button>

      <p className="text-center text-sm text-[var(--color-text-muted)]">
        No account?{' '}
        <Link href="/auth/signup" className="text-[var(--color-primary)] font-medium hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Welcome back</h1>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">Sign in to your account</p>
        </div>
        <Suspense fallback={
          <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-6 shadow-sm flex items-center justify-center h-48">
            <span className="text-sm text-[var(--color-text-muted)]">Loading…</span>
          </div>
        }>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
