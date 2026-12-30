import Link from 'next/link';
import { Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-600 sm:flex-row sm:px-6 dark:text-slate-400">
        <div className="flex items-center gap-2 font-display font-bold text-slate-800 dark:text-slate-200">
          <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Cyber Foundations Lab</span>
          <span className="text-slate-400">·</span>
          <span className="font-sans text-xs font-medium text-slate-500 dark:text-slate-400">
            Learn Cybersecurity by Doing.
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
          <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">
            Labs
          </Link>
          <Link href="/assessment" className="hover:text-blue-600 dark:hover:text-blue-400">
            Final Assessment
          </Link>
          <Link href="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400">
            Progress Dashboard
          </Link>
          <Link href="/docs" className="hover:text-blue-600 dark:hover:text-blue-400">
            Student Docs
          </Link>
          <span className="text-slate-400">100% browser sandbox · MIT License</span>
        </div>
      </div>
    </footer>
  );
}
