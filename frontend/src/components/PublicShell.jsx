import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { morphThemeToggle } from '../utils/themeMorph';
import { Menu, XCircle, Sun, Moon, ArrowRight, BookOpen } from 'lucide-react';

export default function PublicShell({ children }) {
  const { dark, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const morph = (e) => morphThemeToggle(e, toggle, 1000);
  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { to: '/about', label: 'About' },
    { to: '/courses', label: 'Courses' },
    { to: '/faq', label: 'FAQ' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-white antialiased">
      <header className="sticky top-0 z-40 bg-slate-50 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="flex items-center justify-between py-3 gap-3">
            <Link to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
              <div className="w-10 h-10 bg-[#7C3AED] rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-[#7C3AED]/20">
                N
              </div>
              <span className="text-lg font-bold tracking-tight">NexusLearn</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((l) => (
                <Link key={l.to} to={l.to} className="px-3 py-2 text-sm text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-colors">
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={morph}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                aria-label="Toggle theme"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <Link to="/login" className="text-sm text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors hidden sm:inline-flex">
                Sign In
              </Link>
              <Link
                to="/register"
                className="bg-[#7C3AED] text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-[#6D28D9] transition-colors whitespace-nowrap flex items-center gap-1.5"
              >
                <ArrowRight className="w-4 h-4" />
                Get Started
              </Link>

              <button
                className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                {menuOpen ? <XCircle className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-slate-50 dark:bg-[#0F172A] border-t border-slate-200 dark:border-white/5 px-4 py-4 space-y-1 max-w-7xl mx-auto">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} onClick={closeMenu} className="flex items-center gap-3 px-3 py-3 rounded-xl text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                {l.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-200 dark:border-white/5 flex gap-2">
              <Link to="/login" onClick={closeMenu} className="flex-1 text-center text-sm text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white py-2 rounded-lg transition-colors">Sign In</Link>
              <Link to="/register" onClick={closeMenu} className="flex-1 text-center text-sm bg-[#7C3AED] text-white py-2 rounded-lg hover:bg-[#6D28D9] transition-colors">Get Started</Link>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-6 py-10">{children}</main>

      <footer className="bg-slate-50 dark:bg-[#0F172A] border-t border-slate-200 dark:border-white/5 py-8 mt-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 dark:text-white/40">
          <p>&copy; 2026 NexusLearn. Built for learners.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-slate-700 dark:hover:text-white/70 transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-slate-700 dark:hover:text-white/70 transition-colors">Terms</Link>
            <Link to="/faq" className="hover:text-slate-700 dark:hover:text-white/70 transition-colors">FAQ</Link>
            <a href="https://github.com/toriealmaraz-design/learn-system" className="hover:text-slate-700 dark:hover:text-white/70 transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
