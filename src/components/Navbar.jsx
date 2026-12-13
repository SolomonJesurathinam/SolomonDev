import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/apps', label: 'Apps' },
  { path: '/tools', label: 'Tools' },
  { path: '/blog', label: 'Guides' },
  { path: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1520px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="inline-flex items-center gap-2.5 text-zinc-950 no-underline"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 font-heading text-xs font-bold tracking-tight text-white shadow-xs">
            SJ
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-heading text-sm font-bold tracking-tight text-zinc-950">
              Solomon J
            </span>
            <span className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
              Android Studio
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/privacy"
            className="px-2.5 py-1.5 font-mono text-xs text-zinc-500 transition-colors hover:text-zinc-950"
          >
            Privacy
          </Link>
          <Link
            to="/apps"
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-zinc-800"
          >
            <span>Explore Apps</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-900 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink
              to="/"
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:bg-zinc-100'
                }`
              }
            >
              Home
            </NavLink>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:bg-zinc-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/privacy"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:bg-zinc-100'
                }`
              }
            >
              Privacy Policies
            </NavLink>
            <Link
              to="/tools/ipynb-viewer"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <span>Try Free Web Tools</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
