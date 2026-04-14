'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="flex items-center justify-between px-6 md:px-10 py-5">
      <Link href="/" className="text-white font-bold text-lg tracking-tight">
        Kafe khiaboon!
      </Link>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-8">
        <Link href="/about" className="text-zinc-400 hover:text-white text-sm transition-colors">
          About
        </Link>
      </div>

      {/* Mobile hamburger */}
      <button
        className="md:hidden text-white p-1"
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle menu"
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="7" x2="21" y2="7" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="17" x2="21" y2="17" />
          </svg>
        )}
      </button>

      {/* Mobile dropdown */}
      {open && (
        <div className="absolute top-16 left-0 right-0 z-50 bg-zinc-950 border-b border-zinc-800 flex flex-col px-6 py-4 gap-4 md:hidden">
          <Link href="/about" onClick={() => setOpen(false)} className="text-zinc-300 hover:text-white text-sm">
            About
          </Link>
          <Link href="/submit" onClick={() => setOpen(false)} className="text-zinc-300 hover:text-white text-sm">
            Submit a photo
          </Link>
        </div>
      )}
    </nav>
  )
}
