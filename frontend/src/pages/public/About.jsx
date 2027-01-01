import React from 'react';
import { Link } from 'react-router-dom';
import PublicShell from '../../components/PublicShell';
import { BookOpen, Users, Award, Sparkles } from 'lucide-react';

export default function About() {
  return (
    <PublicShell>
      <div className="max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">About NexusLearn</h1>
        <p className="text-slate-600 dark:text-white/60 mb-6 leading-relaxed">
          NexusLearn is an online learning platform built for learners. We bring together
          free basic courses, interactive programming courses, games, and hands-on lessons
          so anyone can build real skills at their own pace.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-8">
          <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5">
            <BookOpen className="w-6 h-6 text-[#7C3AED] mb-2" />
            <h3 className="font-bold mb-1">Learn by doing</h3>
            <p className="text-sm text-slate-500 dark:text-white/50">Courses mix reading, practice, and games so you learn by building.</p>
          </div>
          <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5">
            <Sparkles className="w-6 h-6 text-[#7C3AED] mb-2" />
            <h3 className="font-bold mb-1">Nexa AI helper</h3>
            <p className="text-sm text-slate-500 dark:text-white/50">Ask Nexa when you get stuck. It explains concepts in plain words.</p>
          </div>
          <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5">
            <Users className="w-6 h-6 text-[#7C3AED] mb-2" />
            <h3 className="font-bold mb-1">For everyone</h3>
            <p className="text-sm text-slate-500 dark:text-white/50">Basic courses are free. Extra courses are available in the marketplace.</p>
          </div>
          <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5">
            <Award className="w-6 h-6 text-[#7C3AED] mb-2" />
            <h3 className="font-bold mb-1">Track progress</h3>
            <p className="text-sm text-slate-500 dark:text-white/50">Your dashboard shows streaks, progress, and finished courses.</p>
          </div>
        </div>

        <Link to="/courses" className="inline-flex items-center gap-2 bg-[#7C3AED] text-white px-5 py-3 rounded-xl font-semibold hover:bg-[#6D28D9] transition-colors">
          Browse courses
        </Link>
      </div>
    </PublicShell>
  );
}
