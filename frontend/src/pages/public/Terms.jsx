import React from 'react';
import PublicShell from '../../components/PublicShell';

export default function Terms() {
  return (
    <PublicShell>
      <div className="max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Terms and Conditions</h1>
        <p className="text-slate-600 dark:text-white/60 mb-4">Last updated: January 2027</p>
        <h2 className="text-xl font-bold mt-6 mb-2">Use of the platform</h2>
        <p className="text-slate-600 dark:text-white/60 mb-4">NexusLearn gives you access to courses and learning tools. Use them for personal learning. Do not misuse or share accounts.</p>
        <h2 className="text-xl font-bold mt-6 mb-2">Content</h2>
        <p className="text-slate-600 dark:text-white/60 mb-4">Course content is provided as-is. We work to keep it accurate and up to date.</p>
        <h2 className="text-xl font-bold mt-6 mb-2">Accounts</h2>
        <p className="text-slate-600 dark:text-white/60 mb-4">You are responsible for your account and password. Tell us if you suspect unauthorized use.</p>
        <h2 className="text-xl font-bold mt-6 mb-2">Changes</h2>
        <p className="text-slate-600 dark:text-white/60">We may update these terms. Continued use means you accept the new terms.</p>
      </div>
    </PublicShell>
  );
}
