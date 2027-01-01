import React, { useState } from 'react';

const GAMES_3D = [
  { slug: 'phet', title: 'PhET Simulations', desc: 'Interactive maths and science sims (CC BY 4.0, embedded).', path: '/games/phet/index.html' },
  { slug: 'abyssal-garden', title: 'Abyssal Garden', desc: 'WebGPU underwater world (MIT).', path: '/games/abyssal-garden/index.html' },
  { slug: 'sky-isles', title: 'Sky Isles', desc: 'Floating-islands 3D adventure (MIT).', path: '/games/sky-isles/index.html' },
  { slug: 'tinyworld', title: 'TinyWorld', desc: 'Three-island exploration, React + Three.js (MIT).', path: '/games/tinyworld/index.html' },
  { slug: 'ex-baron', title: 'Baron Flight', desc: 'Biplane flying game (BSD-2).', path: '/games/ex-baron/index.html' },
  { slug: 'cayley', title: 'Cayley Flight', desc: 'Browser flight simulator (MIT).', path: '/games/cayley/index.html' },
  { slug: 'blockly-games', title: 'Blockly Games', desc: 'Block-based logic puzzles (Apache 2.0, hosted).', path: 'https://blockly.games' },
];

const COURSES = [
  { title: 'Learn to Code', desc: '50+ languages, interactive lessons (MIT).', path: '/learn-code/index.html' },
  { title: 'PyQuest', desc: 'Python in 14 days, 215 exercises (MIT).', path: '/courses/pyquest/index.html' },
  { title: 'Platform Zero', desc: 'Multi-language code school (MIT).', path: '/courses/platform-zero/index.html' },
  { title: 'English Reading Course', desc: 'Research-backed English reading, levels 0-7 (CC BY 4.0).', path: '/reading-course/course/level-0/start-here.md' },
  { title: 'Web-Dev-For-Beginners', desc: 'HTML, CSS, JavaScript lessons for JHS/SHS (MIT).', path: 'https://microsoft.github.io/Web-Dev-For-Beginners/' },
];

export default function Arcade() {
  const [active, setActive] = useState(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Practice & Games</h1>
        <p className="text-sm text-slate-500 dark:text-white/50 mt-1">
          3D games and interactive courses, branded for NexusLearn. Progress saves in your browser.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">3D Games</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES_3D.map((g) => (
            <div key={g.slug} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white">{g.title}</h3>
              <p className="text-xs text-slate-500 dark:text-white/50 mt-1">{g.desc}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setActive(g.path)}
                  className="px-3 py-1.5 text-xs bg-[#7C3AED] text-white rounded-lg hover:bg-[#8B5CF6]"
                >
                  Play
                </button>
                <a
                  href={g.path}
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

      {active && (
        <section className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-white/10">
            <span className="text-sm font-medium text-slate-900 dark:text-white">Now playing</span>
            <button onClick={() => setActive(null)} className="text-xs text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white">Close</button>
          </div>
          <iframe src={active} className="w-full h-[480px] border-0" title="game" />
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Interactive Courses</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {COURSES.map((c) => (
            <a key={c.title} href={c.path} target="_blank" rel="noopener noreferrer" className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 hover:border-[#7C3AED]">
              <h3 className="font-semibold text-slate-900 dark:text-white">{c.title}</h3>
              <p className="text-xs text-slate-500 dark:text-white/50 mt-1">{c.desc}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
