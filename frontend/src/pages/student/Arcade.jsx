import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const OFFLINE_GAMES = [
  { slug: 'guess-the-number', title: 'Guess the Number', desc: 'Loops, if/else, binary search.' },
  { slug: 'rock-paper-scissors', title: 'Rock Paper Scissors', desc: 'Random, conditionals.' },
  { slug: 'memory-match', title: 'Memory Match', desc: 'Arrays, state, timing.' },
  { slug: 'tic-tac-toe', title: 'Tic-Tac-Toe', desc: 'Grids, win checks.' },
  { slug: 'mastermind', title: 'Mastermind', desc: 'Logic, feedback.' },
  { slug: 'snake', title: 'Snake', desc: 'Loops, coordinates.' },
  { slug: 'age-of-gaia', title: 'Age of Gaia', desc: 'Strategy, resources.' },
];

export default function Arcade() {
  const [active, setActive] = useState(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Practice & Games</h1>
        <p className="text-sm text-slate-500 dark:text-white/50 mt-1">
          Hands-on mini-games and interactive courses, branded for NexusLearn. Progress saves in your browser.
        </p>
      </div>

      {/* Offline game school games */}
      <section>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Logic Games</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {OFFLINE_GAMES.map((g) => (
            <div key={g.slug} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white">{g.title}</h3>
              <p className="text-xs text-slate-500 dark:text-white/50 mt-1">{g.desc}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setActive(`/games/offline-school/${g.slug}.html`)}
                  className="px-3 py-1.5 text-xs bg-[#7C3AED] text-white rounded-lg hover:bg-[#8B5CF6]"
                >
                  Play
                </button>
                <a
                  href={`/games/offline-school/${g.slug}.html`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 text-xs border border-slate-200 dark:border-white/10 rounded-lg text-slate-700 dark:text-white/70"
                >
                  Open
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Embedded player */}
      {active && (
        <section className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-white/10">
            <span className="text-sm font-medium text-slate-900 dark:text-white">Now playing</span>
            <button onClick={() => setActive(null)} className="text-xs text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white">Close</button>
          </div>
          <iframe src={active} className="w-full h-[480px] border-0" title="game" />
        </section>
      )}

      {/* Other imported apps */}
      <section>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Interactive Courses</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a href="/learn-code/index.html" target="_blank" rel="noopener noreferrer" className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 hover:border-[#7C3AED]">
            <h3 className="font-semibold text-slate-900 dark:text-white">Learn to Code</h3>
            <p className="text-xs text-slate-500 dark:text-white/50 mt-1">50+ programming languages, interactive lessons, in-browser practice.</p>
          </a>
          <a href="/js-games/index.html" target="_blank" rel="noopener noreferrer" className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 hover:border-[#7C3AED]">
            <h3 className="font-semibold text-slate-900 dark:text-white">JavaScript DOM Games</h3>
            <p className="text-xs text-slate-500 dark:text-white/50 mt-1">100+ mini-games and DOM exercises.</p>
          </a>
          <a href="/reading-course/course/level-0/start-here.md" target="_blank" rel="noopener noreferrer" className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 hover:border-[#7C3AED]">
            <h3 className="font-semibold text-slate-900 dark:text-white">English Reading Course</h3>
            <p className="text-xs text-slate-500 dark:text-white/50 mt-1">Research-backed English reading, levels 0-7.</p>
          </a>
        </div>
      </section>
    </div>
  );
}
