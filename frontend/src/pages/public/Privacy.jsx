import React from 'react';
import PublicShell from '../../components/PublicShell';

export default function Privacy() {
  return (
    <PublicShell>
      <div className="max-w-3xl prose prose-slate dark:prose-invert">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Privacy Policy</h1>
        <p className="text-slate-600 dark:text-white/60 mb-4">Last updated: January 2027</p>
        <h2 className="text-xl font-bold mt-6 mb-2">What we collect</h2>
        <p className="text-slate-600 dark:text-white/60 mb-4">We collect your name, email, and learning progress to run your account and show your dashboard.</p>
        <h2 className="text-xl font-bold mt-6 mb-2">How we use it</h2>
        <p className="text-slate-600 dark:text-white/60 mb-4">We use your data to provide courses, track progress, and improve the platform. We do not sell your personal data.</p>
        <h2 className="text-xl font-bold mt-6 mb-2">Cookies</h2>
        <p className="text-slate-600 dark:text-white/60 mb-4">We use local storage to keep you signed in and remember your theme choice.</p>
        <h2 className="text-xl font-bold mt-6 mb-2">Contact</h2>
        <p className="text-slate-600 dark:text-white/60">Questions about privacy? Email privacy@nexuslearn.app.</p>
      </div>
    </PublicShell>
  );
}
