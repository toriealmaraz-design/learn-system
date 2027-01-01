import React, { useState } from 'react';
import PublicShell from '../../components/PublicShell';

const FAQS = [
  { q: 'Are the basic courses free?', a: 'Yes. All basic courses are free. You can enroll at no cost.' },
  { q: 'How do I enroll in a course?', a: 'Open a course and click Add or Enroll. It then appears in your student dashboard.' },
  { q: 'What is Nexa?', a: 'Nexa is the AI learning assistant inside NexusLearn. Ask it when you are stuck.' },
  { q: 'Can I learn on my phone?', a: 'Yes. The site works on phones, tablets, and desktops.' },
  { q: 'Do I get a certificate?', a: 'Some courses offer a certificate when you finish all lessons.' },
  { q: 'How do I contact support?', a: 'Use the Support link in the footer or email support@nexuslearn.app.' },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <PublicShell>
      <div className="max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">Frequently Asked Questions</h1>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div key={i} className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full text-left px-5 py-4 font-semibold flex items-center justify-between"
              >
                {f.q}
                <span className="text-[#7C3AED]">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <p className="px-5 pb-4 text-slate-600 dark:text-white/60">{f.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
